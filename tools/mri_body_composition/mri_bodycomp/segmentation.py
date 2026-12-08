"""Segment body, adipose tissue, lungs and subcutaneous / visceral fat.

All functions work on volumes indexed ``[z, y, x]`` (z towards the head, y
towards the back, x towards the patient's left) on an isotropic-in-plane grid.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass, field

import numpy as np
from scipy import ndimage
from skimage.filters import threshold_otsu
from skimage.morphology import disk

log = logging.getLogger(__name__)

_STRUCT6 = ndimage.generate_binary_structure(3, 1)


def _largest_component(mask2d: np.ndarray) -> np.ndarray:
    lab, n = ndimage.label(mask2d)
    if n == 0:
        return mask2d.copy()
    sizes = ndimage.sum(mask2d, lab, range(1, n + 1))
    return lab == (int(np.argmax(sizes)) + 1)


def _subsample(values: np.ndarray, n: int = 200_000, seed: int = 0) -> np.ndarray:
    if values.size <= n:
        return values
    return np.random.default_rng(seed).choice(values, n, replace=False)


# --------------------------------------------------------------------------- body

def signal_threshold(signal: np.ndarray) -> float:
    """Otsu threshold on log intensity, separating background noise from tissue."""
    vals = signal[np.isfinite(signal) & (signal > 0)]
    if vals.size == 0:
        raise ValueError("Image contains no signal")
    return float(np.expm1(threshold_otsu(np.log1p(_subsample(vals)))))


def body_mask(signal: np.ndarray, voxel_ml: float, threshold: float | None = None,
              min_component_ml: float = 100.0):
    """Return (body, tissue, threshold).

    ``tissue`` is voxels with signal above the threshold that belong to the body.
    ``body`` additionally fills enclosed low-signal regions (lungs, bowel gas,
    cortical bone) slice by slice, so it is the whole body volume.
    """
    sig = np.nan_to_num(signal, nan=0.0)
    thr = signal_threshold(sig) if threshold is None else float(threshold)
    raw = sig > thr
    clean = ndimage.binary_opening(raw, structure=_STRUCT6)
    lab, n = ndimage.label(clean, structure=_STRUCT6)
    if n == 0:
        raise ValueError("No body found above the signal threshold")
    sizes = ndimage.sum(clean, lab, range(1, n + 1)) * voxel_ml
    keep_ids = np.flatnonzero(sizes >= min(min_component_ml, sizes.max())) + 1
    kept = np.isin(lab, keep_ids)
    body = np.zeros_like(kept)
    for z in range(kept.shape[0]):
        if kept[z].any():
            body[z] = ndimage.binary_fill_holes(kept[z])
    tissue = body & raw
    return body, tissue, thr


def internal_air_and_lungs(body, tissue, voxel_ml, min_lung_ml=300.0):
    """Low-signal regions inside the body; the large ones are taken to be lungs."""
    air = body & ~tissue
    lab, n = ndimage.label(air, structure=_STRUCT6)
    lungs = np.zeros_like(air)
    if n:
        sizes = ndimage.sum(air, lab, range(1, n + 1)) * voxel_ml
        big = sizes.max()
        ids = np.flatnonzero((sizes >= min_lung_ml) & (sizes >= 0.25 * big)) + 1
        lungs = np.isin(lab, ids)
    return air, lungs


# --------------------------------------------------------------------------- fat fraction

def fat_fraction_dixon(fat, water):
    f = np.nan_to_num(fat, nan=0.0).clip(min=0)
    w = np.nan_to_num(water, nan=0.0).clip(min=0)
    s = f + w
    ff = np.divide(f, s, out=np.zeros_like(s), where=s > 0)
    return ff.clip(0, 1).astype(np.float32), s.astype(np.float32)


def normalise_ff_map(ff):
    ff = np.nan_to_num(ff, nan=0.0)
    hi = np.percentile(ff[ff > 0], 99.5) if (ff > 0).any() else 1
    scale = 1.0 if hi <= 1.5 else (100.0 if hi <= 150 else 1000.0)
    return (ff / scale).clip(0, 1).astype(np.float32)


def _mode(values, bins=64):
    """Peak of a lightly smoothed histogram: the typical intensity of the main tissue in a class."""
    hist, edges = np.histogram(values, bins=bins)
    hist = ndimage.gaussian_filter1d(hist.astype(float), 1.5)
    i = int(np.argmax(hist))
    return 0.5 * (edges[i] + edges[i + 1])


def pseudo_fat_fraction_t1(t1, tissue, spacing, window_mm=60.0, adipose_ff=0.9, step=4, min_contrast=1.5):
    """Estimate a fat fraction from a T1-weighted image.

    In each axial slab the tissue intensities are split into two classes with
    Otsu's method, and the histogram peak of each class is taken as the typical
    lean (muscle) and fat intensity. Intensity is mapped linearly from the lean
    level (0) to the fat level (``adipose_ff``). Doing this per slab copes with
    signal differences between stations and coil elements. A slab whose bright
    class is not at least ``min_contrast`` times the lean level has no real fat
    in it (for example the head), so it borrows the levels of its neighbours;
    so does a slab whose fat level is far below the whole-body fat level.
    """
    img = np.nan_to_num(t1, nan=0.0).astype(np.float32)
    nz = img.shape[0]
    half = max(1, int(round(window_mm / spacing[2] / 2)))
    zs = list(range(0, nz, step))
    if zs[-1] != nz - 1:
        zs.append(nz - 1)
    allvals = _subsample(img[tissue], 200_000)
    t_all = threshold_otsu(allvals)
    global_fat = _mode(allvals[allvals > t_all])
    mu_l = np.full(len(zs), np.nan)
    mu_f = np.full(len(zs), np.nan)
    for n, z in enumerate(zs):
        sl = slice(max(0, z - half), min(nz, z + half + 1))
        vals = img[sl][tissue[sl]]
        if vals.size < 2000:
            continue
        vals = _subsample(vals, 30_000, seed=z)
        t = threshold_otsu(vals)
        lean, fat = vals[vals <= t], vals[vals > t]
        if lean.size > 200 and fat.size > 200:
            ml, mf = _mode(lean), _mode(fat)
            if mf >= min_contrast * ml and mf >= 0.6 * global_fat:
                mu_l[n], mu_f[n] = ml, mf
    good = np.isfinite(mu_l)
    if not good.any():
        raise ValueError("Could not separate fat from lean tissue in the T1 image")
    zs_arr = np.asarray(zs, float)
    mu_l = ndimage.median_filter(np.interp(zs_arr, zs_arr[good], mu_l[good]), 5, mode="nearest")
    mu_f = ndimage.median_filter(np.interp(zs_arr, zs_arr[good], mu_f[good]), 5, mode="nearest")
    allz = np.arange(nz)
    ml = np.interp(allz, zs_arr, mu_l)[:, None, None]
    mf = np.interp(allz, zs_arr, mu_f)[:, None, None]
    ff = ((img - ml) / np.maximum(mf - ml, 1e-6)).clip(0, 1) * adipose_ff
    return (ff * tissue).astype(np.float32)


# --------------------------------------------------------------------------- abdomen

@dataclass
class AbdomenRange:
    top: int  # highest slice index included (just below the lungs)
    bottom: int  # lowest slice index included (just above where the legs split)
    trunk: dict[int, np.ndarray] = field(default_factory=dict)
    lungs_found: bool = True
    crotch_found: bool = True
    notes: list[str] = field(default_factory=list)


def find_abdomen(body, lungs, spacing, top_mm=None, bottom_mm=None, z_axis=None,
                 split_fraction=0.2) -> AbdomenRange:
    """Find the abdominopelvic range (below the lungs, above the legs) and the trunk in each slice."""
    nz = body.shape[0]
    px_cm2 = spacing[0] * spacing[1] / 100.0
    notes = []

    lung_area = lungs.sum((1, 2)) * px_cm2
    lung_slices = np.flatnonzero(lung_area >= 5.0)
    body_slices = np.flatnonzero(body.any((1, 2)))
    if top_mm is not None:
        z_top = int(np.clip(np.searchsorted(z_axis, top_mm, side="right") - 1, 0, nz - 1))
        lungs_found = bool(len(lung_slices))
    elif len(lung_slices):
        z_top = int(lung_slices.min()) - 1
        lungs_found = True
    else:
        z_top = int(body_slices.max())
        lungs_found = False
        notes.append("Lungs not found: the visceral fat range starts at the top of the scan. "
                     "Set --vat-top-mm if this is wrong.")
    z_floor = 0
    if bottom_mm is not None:
        z_floor = int(np.clip(np.searchsorted(z_axis, bottom_mm, side="left"), 0, nz - 1))

    trunk: dict[int, np.ndarray] = {}
    prev = None
    crotch_found = False
    for z in range(z_top, z_floor - 1, -1):
        sl = body[z]
        lab, n = ndimage.label(sl)
        if n == 0:
            break
        if prev is None:
            cur = _largest_component(sl)
        else:
            ids = np.unique(lab[ndimage.binary_dilation(prev, iterations=2) & (lab > 0)])
            if ids.size == 0:
                break
            areas = np.sort(ndimage.sum(sl, lab, ids))[::-1]
            if bottom_mm is None and ids.size >= 2 and areas[1] >= split_fraction * areas.sum():
                crotch_found = True
                break
            cur = np.isin(lab, ids)
        trunk[z] = cur
        prev = cur
    if not trunk:
        raise ValueError("Could not find the trunk below the lungs")
    if bottom_mm is None and not crotch_found:
        notes.append("Legs were not seen to separate: the visceral fat range runs to the bottom of the scan. "
                     "Set --vat-bottom-mm if this is wrong.")
    return AbdomenRange(z_top, min(trunk), trunk, lungs_found, crotch_found or bottom_mm is not None, notes)


def split_sat_vat(body2d, adipose2d, tissue2d, pixel_mm, skin_mm=3.0, barrier_mm=3.0):
    """Split the adipose tissue in one axial trunk slice into subcutaneous and visceral.

    Subcutaneous fat is the fat reachable from the skin without crossing lean
    tissue (the abdominal and back muscle wall). Lean tissue is grown by
    ``barrier_mm`` first so small gaps in the muscle wall do not leak.
    Everything enclosed by the muscle wall (the largest inner region) is the
    visceral compartment.
    """
    skin_r = max(1, int(round(skin_mm / pixel_mm)))
    bar_r = max(0, int(round(barrier_mm / pixel_mm)))
    padded = np.pad(body2d, skin_r + 1)
    eroded = ndimage.binary_erosion(padded, disk(skin_r))[skin_r + 1:-(skin_r + 1), skin_r + 1:-(skin_r + 1)]
    skin = body2d & ~eroded
    lean = tissue2d & ~adipose2d & eroded
    barrier = ndimage.binary_dilation(lean, disk(bar_r)) if bar_r else lean
    allowed = (adipose2d & ~barrier) | skin
    sat_core = ndimage.binary_propagation(skin, mask=allowed)
    outer = (ndimage.binary_dilation(sat_core, disk(bar_r)) if bar_r else sat_core) & ~lean
    outer = (outer | skin) & body2d
    inner = _largest_component(body2d & ~outer)
    vat = adipose2d & inner
    sat = adipose2d & ~inner
    return sat, vat, inner
