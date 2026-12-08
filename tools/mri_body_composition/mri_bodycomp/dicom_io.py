"""Read MRI DICOM series, work out what each image is, and resample onto one grid.

Whole-body MRI usually arrives as several "stations" (table positions), often as
separate series, sometimes coronal, sometimes axial, and for Dixon scans as
separate fat / water / in-phase / opposed-phase images (or all four mixed in one
Philips series). This module:

1. scans a folder for DICOM files (headers only),
2. classifies every frame by its role (fat, water, fat fraction, in-phase,
   opposed-phase or other) from ImageType and SeriesDescription,
3. groups frames into geometrically consistent stacks,
4. chooses which stacks to use, and
5. resamples them onto a single axis-aligned patient (LPS) grid, blending the
   overlap between stations.

Coordinates follow DICOM LPS: +x = patient left, +y = posterior, +z = superior.
Volumes are indexed ``[z, y, x]`` with z increasing towards the head.
"""
from __future__ import annotations

import logging
import os
import re
from collections import defaultdict
from dataclasses import dataclass, field

import numpy as np
import pydicom
from scipy import ndimage

log = logging.getLogger(__name__)

FAT = "fat"
WATER = "water"
FATFRACTION = "fatfraction"
INPHASE = "inphase"
OPPPHASE = "oppphase"
OTHER = "other"

_FATSAT = re.compile(r"FAT[\s_\-]?SAT|FATSAT|(^|[^A-Z])FS([^A-Z]|$)|SPAIR|STIR|SPIR|FAT[\s_\-]?SUP", re.I)
_LOCALIZER = re.compile(r"LOCALI[SZ]ER|SCOUT|SURVEY|(^|[^A-Z])LOC([^A-Z]|$)|AAHSCOUT|3[\s\-]?PLANE", re.I)


# --------------------------------------------------------------------------- roles

def classify_role(image_type, description: str) -> str:
    """Return the role of an image from its ImageType tokens and SeriesDescription."""
    tokens = [str(t).strip().upper() for t in (image_type or []) if str(t).strip()]
    tail = set(tokens[2:])  # first two values are ORIGINAL/DERIVED and PRIMARY/SECONDARY
    alltok = set(tokens)

    if alltok & {"FF", "FAT_FRACTION", "FATFRACTION", "PDFF", "FATFRAC"}:
        return FATFRACTION
    if "WATER" in alltok or "W" in tail:
        return WATER
    if "FAT" in alltok or "F" in tail:
        return FAT
    if alltok & {"IN_PHASE", "INPHASE"} or "IP" in tail:
        return INPHASE
    if alltok & {"OUT_PHASE", "OPP_PHASE", "OPPOSED_PHASE", "OUTPHASE", "OPPPHASE"} or "OP" in tail:
        return OPPPHASE

    d = (description or "").upper()
    compact = re.sub(r"[^A-Z0-9]", "", d)
    words = [w for w in re.split(r"[^A-Z0-9]+", d) if w]
    wset = set(words)
    if "FF" in wset or "PDFF" in compact or "FATFRAC" in compact:
        return FATFRACTION
    if _FATSAT.search(d):
        return OTHER
    if wset & {"W", "WATER"}:
        return WATER
    if wset & {"F", "FAT"}:
        return FAT
    if wset & {"IN", "INPHASE", "IP"} or "INPHASE" in compact:
        return INPHASE
    if wset & {"OPP", "OUT", "OP", "OPPPHASE", "OUTPHASE"} or "OPPPHASE" in compact or "OUTPHASE" in compact:
        return OPPPHASE
    return OTHER


def is_localizer(image_type, description: str) -> bool:
    tokens = {str(t).strip().upper() for t in (image_type or [])}
    return "LOCALIZER" in tokens or bool(_LOCALIZER.search(description or ""))


# --------------------------------------------------------------------------- headers

@dataclass
class FrameRef:
    path: str
    frame_index: int | None  # None for single-frame files
    role: str
    series_uid: str
    series_number: int
    series_desc: str
    position: np.ndarray
    row_dir: np.ndarray
    col_dir: np.ndarray
    spacing: tuple[float, float]  # (between rows, between columns) in mm
    rows: int
    cols: int
    thickness: float | None
    slope: float = 1.0
    intercept: float = 0.0


def _seq_item(ds, name):
    seq = getattr(ds, name, None)
    return seq[0] if seq else None


def _get_fg(frame_fg, shared_fg, seq_name, attr):
    for fg in (frame_fg, shared_fg):
        if fg is None:
            continue
        item = _seq_item(fg, seq_name)
        if item is not None and hasattr(item, attr):
            return getattr(item, attr)
    return None


def _frames_from_header(path: str, ds) -> list[FrameRef]:
    desc = str(getattr(ds, "SeriesDescription", "") or "")
    image_type = list(getattr(ds, "ImageType", []) or [])
    if is_localizer(image_type, desc):
        return []
    series_uid = str(getattr(ds, "SeriesInstanceUID", "unknown"))
    series_number = int(getattr(ds, "SeriesNumber", 0) or 0)
    rows, cols = int(ds.Rows), int(ds.Columns)
    nframes = int(getattr(ds, "NumberOfFrames", 1) or 1)
    out: list[FrameRef] = []

    if nframes > 1 and hasattr(ds, "PerFrameFunctionalGroupsSequence"):
        shared = _seq_item(ds, "SharedFunctionalGroupsSequence")
        for idx, pf in enumerate(ds.PerFrameFunctionalGroupsSequence):
            ipp = _get_fg(pf, shared, "PlanePositionSequence", "ImagePositionPatient")
            iop = _get_fg(pf, shared, "PlaneOrientationSequence", "ImageOrientationPatient")
            ps = _get_fg(pf, shared, "PixelMeasuresSequence", "PixelSpacing")
            if ipp is None or iop is None or ps is None:
                continue
            th = _get_fg(pf, shared, "PixelMeasuresSequence", "SliceThickness")
            ftype = _get_fg(pf, shared, "MRImageFrameTypeSequence", "FrameType") or image_type
            slope = _get_fg(pf, shared, "PixelValueTransformationSequence", "RescaleSlope")
            icpt = _get_fg(pf, shared, "PixelValueTransformationSequence", "RescaleIntercept")
            out.append(FrameRef(
                path, idx, classify_role(list(ftype), desc), series_uid, series_number, desc,
                np.asarray(ipp, float), np.asarray(iop[:3], float), np.asarray(iop[3:], float),
                (float(ps[0]), float(ps[1])), rows, cols, float(th) if th else None,
                float(slope) if slope is not None else 1.0, float(icpt) if icpt is not None else 0.0))
        return out

    if not (hasattr(ds, "ImagePositionPatient") and hasattr(ds, "ImageOrientationPatient")
            and hasattr(ds, "PixelSpacing")):
        return []
    iop = [float(v) for v in ds.ImageOrientationPatient]
    th = getattr(ds, "SliceThickness", None)
    out.append(FrameRef(
        path, None, classify_role(image_type, desc), series_uid, series_number, desc,
        np.asarray([float(v) for v in ds.ImagePositionPatient]), np.asarray(iop[:3]), np.asarray(iop[3:]),
        (float(ds.PixelSpacing[0]), float(ds.PixelSpacing[1])), rows, cols,
        float(th) if th else None,
        float(getattr(ds, "RescaleSlope", 1) or 1), float(getattr(ds, "RescaleIntercept", 0) or 0)))
    return out


def scan_folder(folder: str) -> list[FrameRef]:
    """Read DICOM headers under ``folder`` (recursively) and return image frames."""
    frames: list[FrameRef] = []
    n_files = 0
    for root, _dirs, files in os.walk(folder):
        for name in sorted(files):
            path = os.path.join(root, name)
            try:
                ds = pydicom.dcmread(path, stop_before_pixels=True, force=True)
            except Exception:
                continue
            if not hasattr(ds, "Rows") or str(getattr(ds, "Modality", "MR")).upper() not in ("MR", ""):
                continue
            n_files += 1
            try:
                frames.extend(_frames_from_header(path, ds))
            except Exception as exc:  # malformed header: skip, but say so
                log.warning("Skipping %s: %s", path, exc)
    log.info("Read %d DICOM image files, %d usable frames", n_files, len(frames))
    return frames


# --------------------------------------------------------------------------- stacks

@dataclass
class Stack:
    """A set of parallel slices that share geometry, from one series and role."""
    role: str
    series_uid: str
    series_number: int
    series_desc: str
    row_dir: np.ndarray
    col_dir: np.ndarray
    normal: np.ndarray
    spacing: tuple[float, float]
    rows: int
    cols: int
    frames: list[FrameRef] = field(default_factory=list)
    volume: np.ndarray | None = None  # (k, rows, cols) float32, loaded lazily
    offsets: np.ndarray | None = None  # slice positions along the normal (mm), ascending
    origin: np.ndarray | None = None  # IPP of first slice
    half_gap: float = 0.0

    @property
    def n(self):
        return len(self.frames)

    def finalize(self):
        d = np.array([f.position @ self.normal for f in self.frames])
        order = np.argsort(d)
        frames, d = [self.frames[i] for i in order], d[order]
        keep = [0]
        for i in range(1, len(d)):  # drop duplicate positions (repeats, extra echoes)
            if d[i] - d[keep[-1]] > 1e-3:
                keep.append(i)
        self.frames = [frames[i] for i in keep]
        self.offsets = d[keep]
        self.origin = self.frames[0].position
        gaps = np.diff(self.offsets)
        th = self.frames[0].thickness
        self.half_gap = 0.5 * (float(np.median(gaps)) if len(gaps) else (th or 1.0))

    def corners(self) -> np.ndarray:
        pts = []
        h = self.half_gap
        for k_off in (self.offsets[0] - h, self.offsets[-1] + h):
            base = self.origin + (k_off - self.offsets[0]) * self.normal
            for i in (-0.5, self.rows - 0.5):
                for j in (-0.5, self.cols - 0.5):
                    pts.append(base + i * self.spacing[0] * self.col_dir + j * self.spacing[1] * self.row_dir)
        return np.array(pts)

    def z_range(self):
        c = self.corners()
        return float(c[:, 2].min()), float(c[:, 2].max())

    def load(self):
        if self.volume is not None:
            return
        vol = np.zeros((self.n, self.rows, self.cols), np.float32)
        cache: dict[str, object] = {}
        for k, f in enumerate(self.frames):
            if f.frame_index is None:
                ds = pydicom.dcmread(f.path, force=True)
                arr = ds.pixel_array
            else:
                if f.path not in cache:
                    cache.clear()
                    cache[f.path] = pydicom.dcmread(f.path, force=True).pixel_array
                arr = cache[f.path][f.frame_index]
            vol[k] = arr.astype(np.float32) * f.slope + f.intercept
        self.volume = vol


def build_stacks(frames: list[FrameRef], min_slices: int = 3) -> list[Stack]:
    groups: dict[tuple, Stack] = {}
    for f in frames:
        normal = np.cross(f.row_dir, f.col_dir)
        normal /= np.linalg.norm(normal)
        inplane = (round(float(f.position @ f.row_dir)), round(float(f.position @ f.col_dir)))
        key = (f.series_uid, f.role, tuple(np.round(np.r_[f.row_dir, f.col_dir], 3)),
               f.rows, f.cols, round(f.spacing[0], 3), round(f.spacing[1], 3), inplane)
        if key not in groups:
            groups[key] = Stack(f.role, f.series_uid, f.series_number, f.series_desc,
                                f.row_dir, f.col_dir, normal, f.spacing, f.rows, f.cols)
        groups[key].frames.append(f)
    stacks = []
    for st in groups.values():
        st.finalize()
        if st.n >= min_slices:
            stacks.append(st)
    stacks.sort(key=lambda s: (s.series_number, s.role, s.z_range()[0]))
    return stacks


def inventory_table(stacks: list[Stack]) -> str:
    lines = [f"{'Series':>6}  {'Role':<11} {'Slices':>6}  {'Orient':<8} {'z range (mm)':>19}  Description"]
    for s in stacks:
        ax = int(np.argmax(np.abs(s.normal)))
        orient = ("sagittal", "coronal", "axial")[ax]
        z0, z1 = s.z_range()
        lines.append(f"{s.series_number:>6}  {s.role:<11} {s.n:>6}  {orient:<8} {z0:>8.1f} to {z1:>7.1f}  {s.series_desc}")
    return "\n".join(lines)


def filter_stacks(stacks, include: str | None = None, exclude: str | None = None):
    def label(s):
        return f"{s.series_number} {s.series_desc}"
    out = stacks
    if include:
        rx = re.compile(include, re.I)
        out = [s for s in out if rx.search(label(s))]
    if exclude:
        rx = re.compile(exclude, re.I)
        out = [s for s in out if not rx.search(label(s))]
    return out


@dataclass
class Selection:
    mode: str  # "dixon", "fatfraction" or "t1"
    stacks: dict[str, list[Stack]]
    notes: list[str] = field(default_factory=list)


def _coverage(stacks):
    if not stacks:
        return 0.0
    ivs = sorted(s.z_range() for s in stacks)
    total, cur0, cur1 = 0.0, *ivs[0]
    for a, b in ivs[1:]:
        if a > cur1:
            total += cur1 - cur0
            cur0, cur1 = a, b
        else:
            cur1 = max(cur1, b)
    return total + cur1 - cur0


def _base_desc(desc):
    drop = {"F", "W", "FAT", "WATER", "IN", "OPP", "OUT", "IP", "OP", "PHASE", "FF"}
    words = [w for w in re.split(r"[^A-Z0-9]+", desc.upper()) if w and w not in drop]
    return "_".join(words)


def select_stacks(stacks: list[Stack], mode: str = "auto") -> Selection:
    by_role = defaultdict(list)
    for s in stacks:
        by_role[s.role].append(s)

    if mode in ("auto", "dixon") and by_role[FAT] and by_role[WATER]:
        return Selection("dixon", {FAT: by_role[FAT], WATER: by_role[WATER]})
    if mode in ("auto", "dixon") and by_role[FATFRACTION]:
        sig = by_role[WATER] or by_role[INPHASE] or by_role[FAT]
        return Selection("fatfraction", {FATFRACTION: by_role[FATFRACTION], "signal": sig},
                         ["Using scanner fat-fraction maps (no separate fat and water images found)."])
    if mode == "dixon":
        raise SystemExit("No Dixon fat + water (or fat-fraction) images found. Run with --list to see the series.")

    notes = []
    if by_role[INPHASE]:
        cands = by_role[INPHASE]
        notes.append("No usable Dixon fat/water images: using in-phase images as T1-weighted input.")
    else:
        cands = by_role[OTHER] + by_role[FAT]
        if not cands:
            raise SystemExit("No usable MR image series found. Run with --list to see the series.")
        groups = defaultdict(list)
        for s in cands:
            groups[_base_desc(s.series_desc)].append(s)
        def score(item):
            name, sts = item
            return ("T1" in name, _coverage(sts))
        name, cands = max(groups.items(), key=score)
        notes.append(f"No Dixon fat/water images: treating series '{cands[0].series_desc}' as T1-weighted "
                     "(fat bright). Results are less accurate than Dixon.")
        if len(groups) > 1:
            notes.append("Several candidate series were found; use --include to choose a different one.")
    return Selection("t1", {"t1": cands}, notes)


# --------------------------------------------------------------------------- grid

@dataclass
class Grid:
    origin: np.ndarray  # LPS (x, y, z) of voxel [0, 0, 0]
    spacing: np.ndarray  # (dx, dy, dz) mm
    shape: tuple[int, int, int]  # (nz, ny, nx)

    def axis(self, a):  # a: 0=x, 1=y, 2=z
        n = self.shape[2 - a]
        return self.origin[a] + self.spacing[a] * np.arange(n)

    @property
    def voxel_ml(self):
        return float(np.prod(self.spacing)) / 1000.0


def make_grid(stacks: list[Stack], voxel_mm=(2.0, 2.0, 4.0)) -> Grid:
    pts = np.vstack([s.corners() for s in stacks])
    lo, hi = pts.min(0), pts.max(0)
    sp = np.asarray(voxel_mm, float)
    shape_xyz = np.maximum(1, np.floor((hi - lo) / sp).astype(int))
    origin = lo + 0.5 * ((hi - lo) - (shape_xyz - 1) * sp)
    return Grid(origin, sp, (int(shape_xyz[2]), int(shape_xyz[1]), int(shape_xyz[0])))


def resample(stacks: list[Stack], grid: Grid, feather_mm: float = 20.0, block: int = 8) -> np.ndarray:
    """Resample and blend stacks onto ``grid``. Voxels no stack covers are NaN."""
    nz, ny, nx = grid.shape
    out = np.full(grid.shape, np.nan, np.float32)
    xs, ys, zs = grid.axis(0), grid.axis(1), grid.axis(2)
    yy, xx = np.meshgrid(ys, xs, indexing="ij")
    for s in stacks:
        s.load()
    for z0 in range(0, nz, block):
        zsl = zs[z0:z0 + block]
        P = np.stack(np.broadcast_arrays(xx[None], yy[None], zsl[:, None, None]), -1)
        P = P.reshape(-1, 3)
        acc = np.zeros(len(P), np.float64)
        wsum = np.zeros(len(P), np.float64)
        for s in stacks:
            rel = P - s.origin
            i = rel @ s.col_dir / s.spacing[0]
            j = rel @ s.row_dir / s.spacing[1]
            d = P @ s.normal
            lo, hi = s.offsets[0] - s.half_gap, s.offsets[-1] + s.half_gap
            ok = (d >= lo) & (d <= hi) & (i >= -0.5) & (i <= s.rows - 0.5) & (j >= -0.5) & (j <= s.cols - 0.5)
            if not ok.any():
                continue
            k = np.interp(d[ok], s.offsets, np.arange(s.n, dtype=float))
            vals = ndimage.map_coordinates(
                s.volume, [k, np.clip(i[ok], 0, s.rows - 1), np.clip(j[ok], 0, s.cols - 1)],
                order=1, mode="nearest")
            w = np.clip(np.minimum(d[ok] - lo, hi - d[ok]), 0.5, feather_mm)
            acc[ok] += w * vals
            wsum[ok] += w
        blk = np.where(wsum > 0, acc / np.maximum(wsum, 1e-12), np.nan)
        out[z0:z0 + len(zsl)] = blk.reshape(len(zsl), ny, nx)
    return out
