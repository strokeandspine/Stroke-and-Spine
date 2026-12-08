"""Finding DICOM stations on disk, grouping them by protocol and loading them as volumes."""

from __future__ import annotations

import logging
import os
import re
from dataclasses import dataclass, field

import numpy as np
import pydicom
from pydicom.errors import InvalidDicomError

log = logging.getLogger(__name__)


# --------------------------------------------------------------------------- data types


@dataclass
class SliceRef:
    """One 2D image: a single-frame file, or one frame of an enhanced multi-frame file."""

    path: str
    frame: int | None
    position: np.ndarray
    slope: float = 1.0
    intercept: float = 0.0


@dataclass
class VolumeInfo:
    """Header-only description of one stack of parallel slices (one station)."""

    series_uid: str
    series_number: int
    description: str
    image_type: tuple
    echo: str
    row_dir: np.ndarray  # direction of increasing column index
    col_dir: np.ndarray  # direction of increasing row index
    row_spacing: float  # mm between rows (along col_dir)
    col_spacing: float  # mm between columns (along row_dir)
    rows: int
    cols: int
    slice_thickness: float | None
    params: dict
    header_path: str
    slices: list[SliceRef] = field(default_factory=list)

    @property
    def normal(self) -> np.ndarray:
        return np.cross(self.row_dir, self.col_dir)

    @property
    def orientation_label(self) -> str:
        return orientation_label(self.normal)

    def center(self) -> np.ndarray:
        pos = np.array([s.position for s in self.slices])
        c = pos.mean(axis=0)
        c = c + self.row_dir * self.col_spacing * (self.cols - 1) / 2
        c = c + self.col_dir * self.row_spacing * (self.rows - 1) / 2
        return c

    def label(self) -> str:
        return f"#{self.series_number} {self.description!r} [{'/'.join(self.image_type)}]"


class Volume:
    """A station loaded into memory with its voxel-to-patient (LPS, mm) geometry.

    ``data`` is indexed [k, j, i] = [slice, row, column]. ``affine`` maps (i, j, k, 1) to
    patient coordinates. ``offset`` is an extra translation found by registration and
    ``scale`` an intensity factor found by intensity matching; both start neutral.
    """

    def __init__(self, info: VolumeInfo, data: np.ndarray, affine: np.ndarray):
        self.info = info
        self.data = data
        self._affine = affine
        self.offset = np.zeros(3)
        self.scale = 1.0
        self._spline = None
        positive = data[data > 0]
        self.foreground_threshold = float(np.percentile(positive, 99) * 0.1) if positive.size else 0.0

    @property
    def shape(self):
        return self.data.shape

    @property
    def affine(self) -> np.ndarray:
        a = self._affine.copy()
        a[:3, 3] += self.offset
        return a

    @property
    def spacing(self) -> np.ndarray:
        return np.linalg.norm(self._affine[:3, :3], axis=0)

    @property
    def axes(self) -> np.ndarray:
        """Unit direction vectors of the i, j, k axes as columns."""
        return self._affine[:3, :3] / self.spacing

    def corners(self) -> np.ndarray:
        nk, nj, ni = self.shape
        pts = []
        for i in (-0.5, ni - 0.5):
            for j in (-0.5, nj - 0.5):
                for k in (-0.5, nk - 0.5):
                    pts.append(self.affine @ np.array([i, j, k, 1.0]))
        return np.array(pts)[:, :3]

    def center(self) -> np.ndarray:
        nk, nj, ni = self.shape
        return (self.affine @ np.array([(ni - 1) / 2, (nj - 1) / 2, (nk - 1) / 2, 1.0]))[:3]

    def spline_coefficients(self):
        if self._spline is None:
            from scipy.ndimage import spline_filter

            self._spline = spline_filter(self.data, order=3, output=np.float32)
        return self._spline


# --------------------------------------------------------------------------- helpers


def orientation_label(normal: np.ndarray) -> str:
    axis = int(np.argmax(np.abs(normal)))
    return ("SAG", "COR", "AX")[axis]


def _floats(value, n=None):
    vals = [float(v) for v in value]
    if n is not None and len(vals) != n:
        raise ValueError(f"expected {n} values, got {len(vals)}")
    return vals


def _get(ds, name, default=None):
    v = getattr(ds, name, None)
    return default if v is None or v == "" else v


def _fg_get(per_frame, shared, sequence, attr):
    for group in (per_frame, shared):
        if group is None:
            continue
        seq = getattr(group, sequence, None)
        if seq:
            v = getattr(seq[0], attr, None)
            if v is not None and v != "":
                return v
    return None


def _round(v, nd=1):
    try:
        return round(float(v), nd)
    except (TypeError, ValueError):
        return None


def _info_key(info: VolumeInfo) -> tuple:
    return (
        info.series_uid,
        info.image_type,
        info.echo,
        tuple(np.round(info.row_dir, 3)),
        tuple(np.round(info.col_dir, 3)),
        info.rows,
        info.cols,
    )


# --------------------------------------------------------------------------- scanning


def _iter_files(inputs):
    for item in inputs:
        if os.path.isfile(item):
            yield item
        else:
            for root, _dirs, files in os.walk(item):
                for name in sorted(files):
                    yield os.path.join(root, name)


def scan(inputs: list[str]) -> list[VolumeInfo]:
    """Read DICOM headers below ``inputs`` and return one VolumeInfo per stack of slices."""
    volumes: dict[tuple, VolumeInfo] = {}
    n_files = 0
    for path in _iter_files(inputs):
        if os.path.basename(path).upper() == "DICOMDIR":
            continue
        try:
            ds = pydicom.dcmread(path, stop_before_pixels=True)
        except (InvalidDicomError, OSError, ValueError, EOFError):
            continue
        except Exception as exc:  # malformed files should not stop the scan
            log.debug("skipping %s: %s", path, exc)
            continue
        n_files += 1
        try:
            if "PerFrameFunctionalGroupsSequence" in ds:
                entries = _entries_multiframe(ds, path)
            else:
                entries = _entries_single(ds, path)
        except Exception as exc:
            log.debug("skipping %s: %s", path, exc)
            continue
        for info, sref in entries:
            key = _info_key(info)
            if key not in volumes:
                volumes[key] = info
            volumes[key].slices.append(sref)
    log.info("read %d DICOM files, found %d image stacks", n_files, len(volumes))
    return sorted(volumes.values(), key=lambda v: (v.series_number, v.image_type, v.echo))


def _base_info(ds, path, iop, spacing, image_type, echo) -> VolumeInfo:
    return VolumeInfo(
        series_uid=str(_get(ds, "SeriesInstanceUID", "")),
        series_number=int(_get(ds, "SeriesNumber", 0) or 0),
        description=str(_get(ds, "SeriesDescription", "") or _get(ds, "ProtocolName", "")),
        image_type=tuple(str(x).upper() for x in image_type) if image_type else (),
        echo=str(echo) if echo is not None else "",
        row_dir=np.array(iop[:3]) / np.linalg.norm(iop[:3]),
        col_dir=np.array(iop[3:]) / np.linalg.norm(iop[3:]),
        row_spacing=spacing[0],
        col_spacing=spacing[1],
        rows=int(ds.Rows),
        cols=int(ds.Columns),
        slice_thickness=_round(_get(ds, "SliceThickness"), 3),
        params={
            "TE": _round(_get(ds, "EchoTime")),
            "TR": _round(_get(ds, "RepetitionTime"), 0),
            "TI": _round(_get(ds, "InversionTime"), 0),
            "sequence": str(_get(ds, "ScanningSequence", "")),
        },
        header_path=path,
    )


def _entries_single(ds, path):
    if "ImagePositionPatient" not in ds or "ImageOrientationPatient" not in ds or "PixelSpacing" not in ds:
        return []
    iop = _floats(ds.ImageOrientationPatient, 6)
    spacing = _floats(ds.PixelSpacing, 2)
    image_type = list(_get(ds, "ImageType", []) or [])
    echo = _get(ds, "EchoNumbers") or _round(_get(ds, "EchoTime"))
    info = _base_info(ds, path, iop, spacing, image_type, echo)
    sref = SliceRef(
        path=path,
        frame=None,
        position=np.array(_floats(ds.ImagePositionPatient, 3)),
        slope=float(_get(ds, "RescaleSlope", 1.0)),
        intercept=float(_get(ds, "RescaleIntercept", 0.0)),
    )
    return [(info, sref)]


def _entries_multiframe(ds, path):
    shared = ds.SharedFunctionalGroupsSequence[0] if "SharedFunctionalGroupsSequence" in ds else None
    out = []
    for idx, fg in enumerate(ds.PerFrameFunctionalGroupsSequence):
        ipp = _fg_get(fg, shared, "PlanePositionSequence", "ImagePositionPatient")
        iop = _fg_get(fg, shared, "PlaneOrientationSequence", "ImageOrientationPatient")
        ps = _fg_get(fg, shared, "PixelMeasuresSequence", "PixelSpacing")
        if ipp is None or iop is None or ps is None:
            continue
        frame_type = _fg_get(fg, shared, "MRImageFrameTypeSequence", "FrameType") or _get(ds, "ImageType", [])
        echo = _round(_fg_get(fg, shared, "MREchoSequence", "EffectiveEchoTime"))
        info = _base_info(ds, path, _floats(iop, 6), _floats(ps, 2), list(frame_type), echo)
        slope = _fg_get(fg, shared, "PixelValueTransformationSequence", "RescaleSlope")
        intercept = _fg_get(fg, shared, "PixelValueTransformationSequence", "RescaleIntercept")
        sref = SliceRef(
            path=path,
            frame=idx,
            position=np.array(_floats(ipp, 3)),
            slope=float(slope) if slope is not None else 1.0,
            intercept=float(intercept) if intercept is not None else 0.0,
        )
        out.append((info, sref))
    return out


# --------------------------------------------------------------------------- grouping

_STATION_TOKENS = re.compile(
    r"(?<![a-z])(station|stat|sta|stn|st|bed|step|level|lvl|pos|position|table|tbl|part|seg|block|blk)"
    r"[\s_\-#.]*\d+",
)


def normalize_description(desc: str) -> str:
    """Strip station numbering so that e.g. 'WB_T1_COR_st2' and 'WB_T1_COR_st3' match."""
    s = desc.lower()
    s = re.sub(r"\d+\s*(/|of)\s*\d+", " ", s)  # "2/5", "2 of 5"
    s = _STATION_TOKENS.sub(" ", s)
    s = re.sub(r"[\s_\-#.]+\d+\s*$", " ", s)  # trailing "_2"
    s = re.sub(r"^\s*\d+[\s_\-#.]+", " ", s)  # leading "2_"
    s = re.sub(r"[\s_\-#.]+", " ", s).strip()
    return s


def protocol_key(info: VolumeInfo) -> tuple:
    p = info.params
    return (
        normalize_description(info.description),
        info.orientation_label,
        info.image_type,
        info.echo,
        p.get("TE"),
        p.get("TR"),
        p.get("TI"),
    )


@dataclass
class Group:
    key: tuple
    members: list[VolumeInfo]

    @property
    def name(self) -> str:
        desc, orient, image_type = self.key[0], self.key[1], self.key[2]
        parts = [desc or "series", orient]
        extra = [t for t in image_type if t not in ("ORIGINAL", "DERIVED", "PRIMARY", "SECONDARY", "M", "NONE", "OTHER")]
        if extra:
            parts.append("-".join(extra))
        if self.key[3]:
            parts.append(f"e{self.key[3]}")
        name = "_".join(parts)
        return re.sub(r"[^A-Za-z0-9_.+-]+", "_", name).strip("_")[:80]


def group_stations(infos: list[VolumeInfo], min_stations: int = 2) -> list[Group]:
    """Group stacks acquired with the same protocol at different table positions."""
    groups: dict[tuple, list[VolumeInfo]] = {}
    for info in infos:
        if "COMPOSED" in info.image_type:
            continue  # scanner-composed series are already stitched
        groups.setdefault(protocol_key(info), []).append(info)
    out = []
    for key, members in groups.items():
        members = _drop_duplicate_positions(members)
        if len(members) >= min_stations:
            out.append(Group(key, members))
    out.sort(key=lambda g: min(m.series_number for m in g.members))
    return out


def _drop_duplicate_positions(members: list[VolumeInfo]) -> list[VolumeInfo]:
    kept: list[VolumeInfo] = []
    for m in sorted(members, key=lambda v: v.series_number, reverse=True):
        if any(np.linalg.norm(m.center() - k.center()) < 1.0 for k in kept):
            log.warning("%s has the same position as a later series; using the later one", m.label())
            continue
        kept.append(m)
    return sorted(kept, key=lambda v: v.series_number)


# --------------------------------------------------------------------------- loading


def load_volume(info: VolumeInfo) -> Volume:
    normal = info.normal
    slices = sorted(info.slices, key=lambda s: float(np.dot(s.position, normal)))

    # Repeated positions (e.g. multiple time points or averages saved separately): keep the first.
    unique: list[SliceRef] = []
    for s in slices:
        if unique and abs(np.dot(s.position - unique[-1].position, normal)) < 1e-3:
            continue
        unique.append(s)
    if len(unique) != len(slices):
        log.warning("%s: %d slices share a position with another slice and were ignored",
                    info.label(), len(slices) - len(unique))
    slices = unique

    proj = np.array([np.dot(s.position, normal) for s in slices])
    if len(slices) > 1:
        steps = np.diff(proj)
        step = float(np.median(steps))
        if np.max(np.abs(steps - step)) > 0.1 * step:
            log.warning("%s: slice spacing is not uniform (%.2f-%.2f mm); using %.2f mm",
                        info.label(), steps.min(), steps.max(), step)
    else:
        step = info.slice_thickness or 1.0

    data = np.empty((len(slices), info.rows, info.cols), dtype=np.float32)
    cache: dict[str, np.ndarray] = {}
    for k, s in enumerate(slices):
        if s.frame is None:
            arr = pydicom.dcmread(s.path).pixel_array
        else:
            if s.path not in cache:
                cache = {s.path: pydicom.dcmread(s.path).pixel_array}
            arr = cache[s.path][s.frame]
        if arr.shape != (info.rows, info.cols):
            raise ValueError(f"{s.path}: unexpected image size {arr.shape}")
        data[k] = arr.astype(np.float32) * s.slope + s.intercept

    affine = np.eye(4)
    affine[:3, 0] = info.row_dir * info.col_spacing
    affine[:3, 1] = info.col_dir * info.row_spacing
    affine[:3, 2] = normal * step
    affine[:3, 3] = slices[0].position
    return Volume(info, data, affine)
