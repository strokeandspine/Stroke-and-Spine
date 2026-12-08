"""Resampling stations onto one grid, aligning them, matching intensities and blending overlaps."""

from __future__ import annotations

import itertools
import logging
from dataclasses import dataclass, field

import numpy as np
from scipy.ndimage import map_coordinates

from .dicom_io import Volume

log = logging.getLogger(__name__)


@dataclass
class StitchOptions:
    spacing: tuple[float, float, float] | None = None  # output (column, row, slice) spacing in mm
    interpolation: str = "linear"  # "linear" or "cubic"
    blend: str = "linear"  # "linear" crossfade across overlaps, or "none" for a hard seam mid-overlap
    trim_mm: float = 0.0  # discard this much at both ends of each station along the stitch axis
    edge_feather_mm: float = 10.0  # soft edge on the other two axes where fields of view differ
    register: bool = False  # search for a translation between neighbouring stations
    max_shift_mm: float = 10.0
    min_ncc_gain: float = 0.02  # a shift is accepted only if it raises correlation by this much
    intensity_match: bool = True
    reference: int | None = None  # index of the reference station in head-to-foot order


@dataclass
class Junction:
    upper: int
    lower: int
    overlap_mm: float
    ncc_before: float | None = None
    ncc_after: float | None = None
    shift_mm: list[float] = field(default_factory=lambda: [0.0, 0.0, 0.0])
    intensity_ratio: float | None = None
    note: str = ""


@dataclass
class StitchResult:
    data: np.ndarray  # [k, j, i]
    affine: np.ndarray  # voxel (i, j, k, 1) -> patient LPS mm
    stations: list[Volume]
    reference: int
    stitch_axis: np.ndarray
    junctions: list[Junction]


# --------------------------------------------------------------------------- grid


class Grid:
    """A regular grid in patient space: origin + i*axes[:,0]*sp[0] + j*axes[:,1]*sp[1] + k*axes[:,2]*sp[2]."""

    def __init__(self, axes: np.ndarray, spacing: np.ndarray, origin: np.ndarray, shape_ijk):
        self.axes = axes
        self.spacing = np.asarray(spacing, float)
        self.origin = np.asarray(origin, float)
        self.shape_ijk = tuple(int(n) for n in shape_ijk)

    @property
    def affine(self) -> np.ndarray:
        a = np.eye(4)
        a[:3, :3] = self.axes * self.spacing
        a[:3, 3] = self.origin
        return a

    @property
    def shape(self):  # numpy order [k, j, i]
        ni, nj, nk = self.shape_ijk
        return (nk, nj, ni)

    def sub_grid(self, lo_frame: np.ndarray, hi_frame: np.ndarray, spacing: np.ndarray) -> "Grid":
        """Grid with the same axes covering the box [lo, hi] given in this grid's frame coordinates (mm)."""
        n = np.maximum(np.floor((hi_frame - lo_frame) / spacing + 1e-6).astype(int) + 1, 1)
        return Grid(self.axes, spacing, self.axes @ lo_frame, n)


def frame_coords(axes: np.ndarray, points: np.ndarray) -> np.ndarray:
    return points @ axes


def _sample(vol: Volume, grid: Grid, order: int, k_range=None):
    """Sample ``vol`` on ``grid``. Returns (values, station index coords) with NaN outside the station."""
    a = np.linalg.inv(vol.affine) @ grid.affine
    ni, nj, nk = grid.shape_ijk
    ks = np.arange(nk) if k_range is None else np.asarray(k_range)
    kk, jj, ii = np.meshgrid(ks, np.arange(nj), np.arange(ni), indexing="ij")
    idx = [a[r, 0] * ii + a[r, 1] * jj + a[r, 2] * kk + a[r, 3] for r in range(3)]  # station i, j, k
    vi, vj, vk = idx
    sk, sj, si = vol.shape
    inside = (
        (vi >= -0.5) & (vi <= si - 0.5) & (vj >= -0.5) & (vj <= sj - 0.5) & (vk >= -0.5) & (vk <= sk - 0.5)
    )
    values = np.full(inside.shape, np.nan, dtype=np.float32)
    if inside.any():
        coords = np.array([np.clip(vk[inside], 0, sk - 1), np.clip(vj[inside], 0, sj - 1), np.clip(vi[inside], 0, si - 1)])
        if order == 3:
            values[inside] = map_coordinates(vol.spline_coefficients(), coords, order=3, mode="nearest", prefilter=False)
        else:
            values[inside] = map_coordinates(vol.data, coords, order=order, mode="nearest")
    return values, (vi, vj, vk), inside


# --------------------------------------------------------------------------- main entry


def stitch(stations: list[Volume], opts: StitchOptions | None = None) -> StitchResult:
    opts = opts or StitchOptions()
    if len(stations) < 2:
        raise ValueError("need at least two stations to stitch")

    stitch_axis = _stitch_axis(stations)
    order = np.argsort([np.dot(v.center(), stitch_axis) for v in stations])
    stations = [stations[i] for i in order]
    ref = opts.reference if opts.reference is not None else (len(stations) - 1) // 2
    if not 0 <= ref < len(stations):
        raise ValueError(f"reference station must be between 0 and {len(stations) - 1}")
    for n, v in enumerate(stations):
        log.info("station %d: %s, %s voxels, spacing %s mm%s", n, v.info.label(), v.shape[::-1],
                 np.round(v.spacing, 2).tolist(), " (reference)" if n == ref else "")

    grid = _output_grid(stations, ref, opts)
    junctions = [_junction(stations, n, n + 1, grid, stitch_axis) for n in range(len(stations) - 1)]

    if opts.register:
        _register(stations, junctions, ref, grid, opts)
        grid = _output_grid(stations, ref, opts)  # extent may change slightly after shifts
    else:
        for jn in junctions:
            if jn.overlap_mm > 0:
                jn.ncc_before = jn.ncc_after = _overlap_ncc(stations[jn.upper], stations[jn.lower], grid, np.zeros(3))

    if opts.intensity_match:
        _match_intensity(stations, junctions, ref, grid)

    log.info("output grid %s voxels at %s mm", grid.shape_ijk, np.round(grid.spacing, 2).tolist())
    data = _composite(stations, grid, stitch_axis, opts)
    return StitchResult(data, grid.affine, stations, ref, stitch_axis, junctions)


def _stitch_axis(stations: list[Volume]) -> np.ndarray:
    centers = np.array([v.center() for v in stations])
    centered = centers - centers.mean(axis=0)
    _u, s, vt = np.linalg.svd(centered)
    if s[0] < 1.0:
        raise ValueError("the selected series are all at the same position; nothing to stitch")
    axis = vt[0]
    # Point head-to-foot (LPS: +S is +z, so foot direction is -z) when the axis is mostly head-foot.
    if abs(axis[2]) >= max(abs(axis[0]), abs(axis[1])):
        axis = axis if axis[2] < 0 else -axis
    elif axis[np.argmax(np.abs(axis))] < 0:
        axis = -axis
    return axis


def _output_grid(stations: list[Volume], ref: int, opts: StitchOptions) -> Grid:
    rv = stations[ref]
    axes = rv.axes.copy()
    spacing = np.array(opts.spacing, float) if opts.spacing else rv.spacing.copy()
    corners = np.vstack([frame_coords(axes, v.corners()) for v in stations])
    lo, hi = corners.min(axis=0), corners.max(axis=0)
    # Snap the grid to the reference station's voxel centres so it is not resampled needlessly.
    anchor = frame_coords(axes, rv.affine[:3, 3][None, :])[0]
    start = anchor - np.floor((anchor - lo) / spacing + 1e-6) * spacing
    n = np.floor((hi - start) / spacing + 1e-6).astype(int) + 1
    n = np.maximum(n, 1)
    return Grid(axes, spacing, axes @ start, n)


def _box(vol: Volume, axes) -> tuple[np.ndarray, np.ndarray]:
    c = frame_coords(axes, vol.corners())
    return c.min(axis=0), c.max(axis=0)


def _overlap_box(a: Volume, b: Volume, axes, shift=np.zeros(3)):
    lo_a, hi_a = _box(a, axes)
    lo_b, hi_b = _box(b, axes)
    lo_b, hi_b = lo_b + shift, hi_b + shift
    return np.maximum(lo_a, lo_b), np.minimum(hi_a, hi_b)


def _junction(stations, u, l, grid: Grid, stitch_axis) -> Junction:
    lo, hi = _overlap_box(stations[u], stations[l], grid.axes)
    along = np.abs(grid.axes.T @ stitch_axis)
    a = int(np.argmax(along))
    overlap = float(hi[a] - lo[a]) if np.all(hi > lo) else min(0.0, float(hi[a] - lo[a]))
    jn = Junction(upper=u, lower=l, overlap_mm=overlap)
    if overlap <= 0:
        jn.note = f"no overlap (gap of {-overlap:.1f} mm)"
        log.warning("stations %d and %d do not overlap (gap %.1f mm); seam cannot be blended or checked", u, l, -overlap)
    return jn


# --------------------------------------------------------------------------- similarity


def _ncc(x: np.ndarray, y: np.ndarray) -> float | None:
    if x.size < 50:
        return None
    x = x - x.mean()
    y = y - y.mean()
    d = np.sqrt((x * x).sum() * (y * y).sum())
    return float((x * y).sum() / d) if d > 0 else None


def _overlap_samples(a: Volume, b: Volume, grid: Grid, spacing: np.ndarray, pad_vox: np.ndarray):
    """Sample a on the overlap box and b on the same box padded by pad_vox voxels per axis."""
    lo, hi = _overlap_box(a, b, grid.axes)
    if np.any(hi <= lo):
        return None
    ga = grid.sub_grid(lo, hi, spacing)
    gb = grid.sub_grid(lo - pad_vox * spacing, hi + pad_vox * spacing, spacing)
    va, _, _ = _sample(a, ga, order=1)
    vb, _, _ = _sample(b, gb, order=1)
    return va, vb


def _shift_scores(va, vb, pad, shifts, thr_a, thr_b):
    nk, nj, ni = va.shape
    scores = {}
    for s in shifts:  # s in voxels (i, j, k): b is moved by +s
        di, dj, dk = s
        sub = vb[pad[2] - dk: pad[2] - dk + nk, pad[1] - dj: pad[1] - dj + nj, pad[0] - di: pad[0] - di + ni]
        if sub.shape != va.shape:
            continue
        m = np.isfinite(va) & np.isfinite(sub) & ((va > thr_a) | (sub > thr_b))
        scores[tuple(s)] = _ncc(va[m], sub[m])
    return scores


def _overlap_ncc(a: Volume, b: Volume, grid: Grid, shift_mm) -> float | None:
    spacing = np.maximum(grid.spacing, 2.0)
    res = _overlap_samples(a, b, grid, spacing, np.zeros(3, int))
    if res is None:
        return None
    va, vb = res
    return _shift_scores(va, vb, np.zeros(3, int), [(0, 0, 0)], a.foreground_threshold, b.foreground_threshold).get((0, 0, 0))


def _best_shift(a: Volume, b: Volume, grid: Grid, opts: StitchOptions):
    """Translation of b (mm, grid frame) maximising correlation with a over their overlap. Coarse to fine."""
    centre = np.zeros(3)
    zero_score = best_score = None
    coarse = np.maximum(grid.spacing, 4.0)
    for level, spacing in enumerate((coarse, grid.spacing)):
        reach = opts.max_shift_mm if level == 0 else float(np.max(coarse))
        pad = np.ceil((reach + np.abs(centre)) / spacing).astype(int) + 1
        res = _overlap_samples(a, b, grid, spacing, pad)
        if res is None:
            return None, None, None
        va, vb = res
        c = np.round(centre / spacing).astype(int)
        r = np.ceil(reach / spacing).astype(int)
        shifts = set(itertools.product(*[range(c[d] - r[d], c[d] + r[d] + 1) for d in range(3)]))
        shifts.add((0, 0, 0))
        scores = _shift_scores(va, vb, pad, sorted(shifts), a.foreground_threshold, b.foreground_threshold)
        scores = {k: v for k, v in scores.items() if v is not None}
        if not scores:
            return None, None, None
        zero_score = scores.get((0, 0, 0))
        best = max(scores, key=scores.get)
        best_score = scores[best]
        refined = np.array(best, float)
        if level == 1:  # sub-voxel: fit a parabola through the peak and its neighbours on each axis
            for d in range(3):
                lo_key, hi_key = list(best), list(best)
                lo_key[d] -= 1
                hi_key[d] += 1
                s_lo, s_hi = scores.get(tuple(lo_key)), scores.get(tuple(hi_key))
                if s_lo is not None and s_hi is not None:
                    denom = s_lo - 2 * best_score + s_hi
                    if denom < 0:
                        refined[d] += float(np.clip(0.5 * (s_lo - s_hi) / denom, -0.5, 0.5))
        centre = refined * spacing
    return centre, zero_score, best_score


def _register(stations, junctions, ref, grid: Grid, opts: StitchOptions):
    # Walk outwards from the reference so each station is aligned to an already-placed neighbour.
    order = [j for j in reversed(junctions[:ref])] + junctions[ref:]
    for jn in order:
        fixed, moving = (jn.upper, jn.lower) if jn.upper >= ref else (jn.lower, jn.upper)
        if jn.overlap_mm <= 0:
            continue
        a, b = stations[fixed], stations[moving]
        shift, before, after = _best_shift(a, b, grid, opts)
        jn.ncc_before = before
        if shift is None:
            jn.note = "too little signal in the overlap to register"
            continue
        if before is not None and after - before < opts.min_ncc_gain:
            if after - before > 0:
                log.info("stations %d/%d: best shift %s mm gains only %.3f in NCC; ignored",
                         jn.upper, jn.lower, np.round(grid.axes @ shift, 1).tolist(), after - before)
            jn.ncc_after = before
            jn.note = "kept scanner position (shift did not improve the match)"
            log.info("stations %d/%d: kept scanner position (NCC %.3f)", jn.upper, jn.lower, before)
            continue
        if np.any(np.abs(shift) >= opts.max_shift_mm - 1e-6):
            log.warning("stations %d/%d: best shift %s mm is at the search limit; check the result",
                        jn.upper, jn.lower, np.round(shift, 1).tolist())
            jn.note = "shift reached the search limit"
        world = grid.axes @ shift
        # Stations further from the reference move with their neighbour.
        direction = 1 if moving > fixed else -1
        m = moving
        while 0 <= m < len(stations):
            stations[m].offset = stations[m].offset + world
            m += direction
        jn.shift_mm = [round(float(x), 2) for x in world]
        jn.ncc_after = after
        log.info("stations %d/%d: shifted station %d by %s mm (NCC %.3f -> %.3f)", jn.upper, jn.lower, moving,
                 np.round(world, 1).tolist(), before if before is not None else float("nan"), after)


def _match_intensity(stations, junctions, ref, grid: Grid):
    spacing = np.maximum(grid.spacing, 2.0)
    ratios = {}
    for jn in junctions:
        a, b = stations[jn.upper], stations[jn.lower]
        res = _overlap_samples(a, b, grid, spacing, np.zeros(3, int))
        if res is None:
            continue
        va, vb = res
        m = np.isfinite(va) & np.isfinite(vb) & (va > a.foreground_threshold) & (vb > b.foreground_threshold)
        if m.sum() < 100:
            jn.note = (jn.note + "; " if jn.note else "") + "too little tissue in the overlap to match intensity"
            continue
        r = float(np.median(va[m]) / np.median(vb[m]))
        if not 0.2 <= r <= 5.0:
            log.warning("stations %d/%d: intensity ratio %.2f looks wrong; not applied", jn.upper, jn.lower, r)
            jn.note = (jn.note + "; " if jn.note else "") + f"intensity ratio {r:.2f} rejected"
            continue
        ratios[jn.upper] = r
        jn.intensity_ratio = round(r, 4)

    stations[ref].scale = 1.0
    for n in range(ref + 1, len(stations)):
        stations[n].scale = stations[n - 1].scale * ratios.get(n - 1, 1.0)
    for n in range(ref - 1, -1, -1):
        stations[n].scale = stations[n + 1].scale / ratios.get(n, 1.0)
    for n, v in enumerate(stations):
        log.info("station %d intensity scale %.3f", n, v.scale)


# --------------------------------------------------------------------------- compositing


def _composite(stations, grid: Grid, stitch_axis, opts: StitchOptions) -> np.ndarray:
    order = 3 if opts.interpolation == "cubic" else 1
    ni, nj, nk = grid.shape_ijk
    out = np.zeros(grid.shape, dtype=np.float32)

    # Per station: which of its own axes runs along the stitch direction, and how much to trim
    # at its low-index and high-index ends (only ends that face a neighbouring station).
    stitch_ax, trims = [], []
    for n, v in enumerate(stations):
        ax = int(np.argmax(np.abs(v.axes.T @ stitch_axis)))
        toward_next = float(v.axes[:, ax] @ stitch_axis) > 0
        has_prev, has_next = n > 0, n < len(stations) - 1
        t_low = opts.trim_mm if (has_prev if toward_next else has_next) else 0.0
        t_high = opts.trim_mm if (has_next if toward_next else has_prev) else 0.0
        stitch_ax.append(ax)
        trims.append((t_low, t_high))

    for k in range(nk):
        acc = np.zeros((1, nj, ni), np.float64)
        wsum = np.zeros((1, nj, ni), np.float64)
        best_w = np.zeros((1, nj, ni), np.float64)
        for v, sax, (t_low, t_high) in zip(stations, stitch_ax, trims):
            if not _plane_hits(v, grid, k):
                continue
            vals, idx, inside = _sample(v, grid, order, k_range=[k])
            if not inside.any():
                continue
            sk, sj, si = v.shape
            n_ax = (si, sj, sk)
            w = np.ones(inside.shape)
            for ax in range(3):
                if ax == sax:
                    d = np.minimum((idx[ax] + 0.5) * v.spacing[ax] - t_low,
                                   (n_ax[ax] - 0.5 - idx[ax]) * v.spacing[ax] - t_high)
                    w *= np.clip(d, 0, None) + 1e-3 * (d > 0)
                    continue
                d = np.minimum(idx[ax] + 0.5, n_ax[ax] - 0.5 - idx[ax]) * v.spacing[ax]
                if n_ax[ax] > 1 and opts.edge_feather_mm > 0:
                    w *= np.clip(d / opts.edge_feather_mm, 0.05, 1.0)
            w = np.where(inside, w, 0.0)
            vals = np.where(inside, vals, 0.0) * v.scale
            if opts.blend == "none":
                take = w > best_w
                acc = np.where(take, vals, acc)
                best_w = np.where(take, w, best_w)
                wsum = np.maximum(wsum, (w > 0).astype(float))
            else:
                acc += w * vals
                wsum += w
        if opts.blend == "none":
            out[k] = acc[0]
        else:
            out[k] = np.divide(acc, wsum, out=np.zeros_like(acc), where=wsum > 0)[0]
    return out


def _plane_hits(vol: Volume, grid: Grid, k: int) -> bool:
    a = np.linalg.inv(vol.affine) @ grid.affine
    ni, nj, _ = grid.shape_ijk
    pts = np.array([[i, j, k, 1.0] for i in (0, ni - 1) for j in (0, nj - 1)]).T
    idx = (a @ pts)[:3]
    sk, sj, si = vol.shape
    n = np.array([si, sj, sk])
    return bool(np.all(idx.max(axis=1) >= -0.5) and np.all(idx.min(axis=1) <= n - 0.5))
