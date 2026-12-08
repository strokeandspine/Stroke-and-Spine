"""End-to-end analysis: DICOM folder in, body composition numbers out."""
from __future__ import annotations

import logging
from dataclasses import dataclass, field

import numpy as np
from scipy import ndimage

from . import dicom_io as dio
from . import segmentation as seg

log = logging.getLogger(__name__)


@dataclass
class Options:
    voxel_mm: tuple[float, float, float] = (2.0, 2.0, 4.0)
    mode: str = "auto"  # auto | dixon | t1
    include: str | None = None
    exclude: str | None = None
    fat_threshold: float = 0.5  # fat fraction at or above which a voxel is adipose tissue
    body_threshold: float | None = None
    weight_kg: float | None = None
    vat_top_mm: float | None = None
    vat_bottom_mm: float | None = None
    skin_mm: float = 3.0
    barrier_mm: float = 3.0
    t1_adipose_ff: float = 0.9  # lipid fraction assigned to pure adipose tissue in T1 mode
    lipid_density: float = 0.9007  # kg/L, triglyceride at body temperature
    ffm_density: float = 1.100  # kg/L, fat-free mass
    lung_density: float = 0.25  # kg/L, aerated lung


@dataclass
class Result:
    metrics: dict
    slices: list[dict]
    notes: list[str]
    grid: dio.Grid
    signal: np.ndarray
    ff: np.ndarray
    body: np.ndarray
    adipose: np.ndarray
    lungs: np.ndarray
    sat: np.ndarray
    vat: np.ndarray
    abdomen: seg.AbdomenRange
    series_used: list[str] = field(default_factory=list)


def load_volumes(folder: str, opts: Options):
    frames = dio.scan_folder(folder)
    if not frames:
        raise SystemExit(f"No MR DICOM images found in {folder}")
    stacks = dio.filter_stacks(dio.build_stacks(frames), opts.include, opts.exclude)
    if not stacks:
        raise SystemExit("No image stacks left after --include/--exclude filtering.")
    sel = dio.select_stacks(stacks, opts.mode)
    used = [s for group in sel.stacks.values() for s in group]
    grid = dio.make_grid(used, opts.voxel_mm)
    log.info("Grid %s voxels at %s mm", grid.shape, tuple(grid.spacing))
    vols = {role: dio.resample(group, grid) for role, group in sel.stacks.items()}
    series = sorted({f"{s.series_number}: {s.series_desc} [{s.role}]" for s in used})
    return sel, grid, vols, series


def analyse(folder: str, opts: Options | None = None) -> Result:
    opts = opts or Options()
    sel, grid, vols, series = load_volumes(folder, opts)
    notes = list(sel.notes)
    vox_l = grid.voxel_ml / 1000.0
    sp = grid.spacing
    px_cm2 = sp[0] * sp[1] / 100.0

    # Signal used for the body outline, and fat fraction per voxel.
    if sel.mode == "dixon":
        ff_raw, signal = seg.fat_fraction_dixon(vols[dio.FAT], vols[dio.WATER])
        valid = np.isfinite(vols[dio.FAT]) & np.isfinite(vols[dio.WATER])
    elif sel.mode == "fatfraction":
        ff_raw = seg.normalise_ff_map(vols[dio.FATFRACTION])
        signal = vols.get("signal")
        if signal is None:
            signal = ff_raw
        valid = np.isfinite(vols[dio.FATFRACTION])
        signal = np.nan_to_num(signal, nan=0.0)
    else:
        signal = np.nan_to_num(vols["t1"], nan=0.0)
        valid = np.isfinite(vols["t1"])
        ff_raw = None

    body, tissue, thr = seg.body_mask(signal, grid.voxel_ml, opts.body_threshold)
    if ff_raw is None:
        ff = seg.pseudo_fat_fraction_t1(signal, tissue, sp, adipose_ff=opts.t1_adipose_ff)
    else:
        ff = (ff_raw * tissue).astype(np.float32)
    adipose = tissue & (ff >= opts.fat_threshold)
    air, lungs = seg.internal_air_and_lungs(body, tissue, grid.voxel_ml)

    # Visceral / subcutaneous split over the abdominopelvic range.
    z_axis = grid.axis(2)
    abd = seg.find_abdomen(body, lungs, sp, opts.vat_top_mm, opts.vat_bottom_mm, z_axis)
    notes += abd.notes
    sat3d = np.zeros_like(body)
    vat3d = np.zeros_like(body)
    for z, trunk in abd.trunk.items():
        s2, v2, _ = seg.split_sat_vat(trunk, adipose[z] & trunk, tissue[z] & trunk, float(sp[0]),
                                      opts.skin_mm, opts.barrier_mm)
        sat3d[z], vat3d[z] = s2, v2

    # Whole-body numbers.
    body_l = body.sum() * vox_l
    lung_l = lungs.sum() * vox_l
    adipose_l = adipose.sum() * vox_l
    lipid_l = float(ff.sum()) * vox_l
    fat_mass = lipid_l * opts.lipid_density
    est_mass = fat_mass + opts.ffm_density * (body_l - lung_l - lipid_l) + opts.lung_density * lung_l
    mass = opts.weight_kg if opts.weight_kg else est_mass

    vat_l = vat3d.sum() * vox_l
    sat_l = sat3d.sum() * vox_l
    vat_lipid_l = float(ff[vat3d].sum()) * vox_l
    top_mm = float(z_axis[abd.top] + sp[2] / 2)
    bottom_mm = float(z_axis[abd.bottom] - sp[2] / 2)

    metrics = {
        "input_mode": sel.mode,
        "body_volume_L": round(body_l, 3),
        "lung_volume_L": round(lung_l, 3),
        "adipose_tissue_volume_L": round(adipose_l, 3),
        "fat_volume_L": round(lipid_l, 3),
        "fat_mass_kg": round(fat_mass, 2),
        "estimated_body_mass_kg": round(est_mass, 2),
        "body_mass_used_kg": round(mass, 2),
        "body_mass_source": "measured weight (--weight-kg)" if opts.weight_kg else "estimated from MRI volumes",
        "body_fat_percent": round(100.0 * fat_mass / mass, 1),
        "adipose_tissue_percent_of_body_volume": round(100.0 * adipose_l / max(body_l - lung_l, 1e-9), 1),
        "visceral_fat_volume_L": round(vat_l, 3),
        "visceral_fat_mass_kg": round(vat_lipid_l * opts.lipid_density, 2),
        "abdominal_subcutaneous_fat_volume_L": round(sat_l, 3),
        "vat_to_sat_ratio": round(vat_l / sat_l, 3) if sat_l > 0 else None,
        "vat_range_top_mm": round(top_mm, 1),
        "vat_range_bottom_mm": round(bottom_mm, 1),
        "vat_range_length_mm": round(top_mm - bottom_mm, 1),
        "vat_range_top_from": ("--vat-top-mm" if opts.vat_top_mm is not None
                               else "lung bases" if abd.lungs_found else "top of scan"),
        "vat_range_bottom_from": ("--vat-bottom-mm" if opts.vat_bottom_mm is not None
                                  else "where the legs separate" if abd.crotch_found else "bottom of scan"),
        "fat_fraction_threshold": opts.fat_threshold,
        "signal_threshold": round(thr, 3),
        "voxel_mm": [float(v) for v in sp],
    }

    # Coverage checks.
    end_area = body[[0, -1]].sum((1, 2)) * px_cm2
    if end_area[0] > 10:
        notes.append("The body runs off the BOTTOM of the scan: whole-body volumes and body fat % "
                     "cover only the scanned part.")
    if end_area[1] > 10:
        notes.append("The body runs off the TOP of the scan: whole-body volumes and body fat % "
                     "cover only the scanned part.")
    edge = ndimage.binary_dilation(~valid, structure=np.ones((1, 3, 3), bool)) & body
    if edge.sum() > 0.005 * max(body.sum(), 1):
        notes.append("Part of the body touches the edge of the field of view (often the arms): "
                     "those parts are cut off and not counted.")
    if not opts.weight_kg:
        notes.append("Body fat % uses a body mass estimated from MRI volumes and standard tissue densities. "
                     "Pass --weight-kg with the measured weight for a better figure.")

    # Per-slice table.
    rows = []
    in_range = set(abd.trunk)
    for z in range(body.shape[0]):
        if not body[z].any():
            continue
        rows.append({
            "z_mm": round(float(z_axis[z]), 1),
            "in_vat_range": int(z in in_range),
            "body_area_cm2": round(body[z].sum() * px_cm2, 1),
            "adipose_area_cm2": round(adipose[z].sum() * px_cm2, 1),
            "lung_area_cm2": round(lungs[z].sum() * px_cm2, 1),
            "sat_area_cm2": round(sat3d[z].sum() * px_cm2, 1) if z in in_range else "",
            "vat_area_cm2": round(vat3d[z].sum() * px_cm2, 1) if z in in_range else "",
        })

    return Result(metrics, rows, notes, grid, signal, ff, body, adipose, lungs, sat3d, vat3d, abd, series)
