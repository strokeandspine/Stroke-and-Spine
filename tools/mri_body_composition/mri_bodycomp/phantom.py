"""Synthetic whole-body MRI phantom written as DICOM, with known true volumes.

Used by the tests and for trying the program without patient data:

    python -m mri_bodycomp.phantom /tmp/phantom_dicom
    python -m mri_bodycomp /tmp/phantom_dicom -o /tmp/phantom_out

The phantom has legs, a trunk with skin, subcutaneous fat, a muscle wall and an
abdominal cavity containing visceral fat, lungs with some mediastinal fat, a
neck and head, and arms held away from the trunk. It is scanned in three
overlapping stations, as axial or coronal slices, as Dixon fat + water images
or as a single T1-weighted image.
"""
from __future__ import annotations

import argparse
import json
import os

import numpy as np

BG, LEAN, ADIPOSE, LUNG = 0, 1, 2, 3

LUNG_BOTTOM = 1180.0
CROTCH = 800.0
FF = {LEAN: 0.033, ADIPOSE: 0.9}


def _e(x, y, a, b, cx=0.0, cy=0.0):
    return ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2


def labels(x, y, z):
    """Tissue label and visceral-compartment flag at LPS points (mm)."""
    x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float))
    lab = np.zeros(x.shape, np.uint8)
    cavity = np.zeros(x.shape, bool)

    # Legs
    legs = (z >= 50) & (z < CROTCH)
    for s in (-1, 1):
        r = np.hypot(x - s * 90, y)
        lab[legs & (r < 75)] = LEAN
        lab[legs & (r < 73)] = ADIPOSE
        lab[legs & (r < 60)] = LEAN

    # Trunk
    tr = (z >= CROTCH) & (z < 1450)
    lab[tr & (_e(x, y, 170, 125) <= 1)] = LEAN
    lab[tr & (_e(x, y, 168, 123) <= 1)] = ADIPOSE
    lab[tr & (_e(x, y, 148, 103) <= 1)] = LEAN
    cav = tr & (_e(x, y, 133, 88) <= 1)
    cavity |= cav
    vat = cav & (z >= 830) & (z < 1120) & (
        (np.hypot(x, y + 35) < 55) | (np.hypot(np.abs(x) - 85, y - 30) < 30))
    lab[vat] = ADIPOSE
    lab[cav & (z >= 1200) & (z < 1350) & (np.hypot(x, y + 50) < 15)] = ADIPOSE  # mediastinal fat
    lab[cav & (z >= LUNG_BOTTOM) & (z < 1420) & (_e(np.abs(x), y, 50, 70, 65, 5) <= 1)] = LUNG

    # Neck and head
    nk = (z >= 1450) & (z < 1520)
    r = np.hypot(x, y)
    lab[nk & (r < 55)] = LEAN
    lab[nk & (r < 53)] = ADIPOSE
    lab[nk & (r < 48)] = LEAN
    head = ((x / 75) ** 2 + (y / 95) ** 2 + ((z - 1620) / 100) ** 2) <= 1
    lab[head] = LEAN

    # Shoulders join the arms to the trunk; arms hang beside it with a gap.
    sh = (z >= 1400) & (z < 1450) & (np.abs(y) < 40) & (np.abs(x) < 225) & (lab == BG)
    lab[sh] = LEAN
    arms = (z >= 820) & (z < 1450)
    for s in (-1, 1):
        r = np.hypot(x - s * 225, y)
        lab[arms & (r < 40)] = LEAN
        lab[arms & (r < 38)] = ADIPOSE
        lab[arms & (r < 30)] = LEAN
    return lab, cavity


def truth(step=2.0):
    """True volumes (litres) by sampling the phantom on a fine grid."""
    xs = np.arange(-280, 280, step) + step / 2
    ys = np.arange(-200, 200, step) + step / 2
    zs = np.arange(0, 1740, step) + step / 2
    yy, xx = np.meshgrid(ys, xs, indexing="ij")
    vox = step ** 3 / 1e6
    acc = dict(body=0, lungs=0, adipose=0, lipid=0, vat=0, sat=0)
    for z in zs:
        lab, cav = labels(xx, yy, z)
        acc["body"] += (lab > 0).sum()
        acc["lungs"] += (lab == LUNG).sum()
        acc["adipose"] += (lab == ADIPOSE).sum()
        acc["lipid"] += FF[ADIPOSE] * (lab == ADIPOSE).sum() + FF[LEAN] * (lab == LEAN).sum()
        if CROTCH <= z < LUNG_BOTTOM:
            trunk = np.abs(xx) < 172  # excludes the arms
            acc["vat"] += ((lab == ADIPOSE) & cav).sum()
            acc["sat"] += ((lab == ADIPOSE) & ~cav & trunk).sum()
    t = {k + "_L": v * vox for k, v in acc.items()}
    lipid_density, ffm_density, lung_density = 0.9007, 1.100, 0.25
    fat_mass = t["lipid_L"] * lipid_density
    mass = fat_mass + ffm_density * (t["body_L"] - t["lungs_L"] - t["lipid_L"]) + lung_density * t["lungs_L"]
    t.update(fat_mass_kg=fat_mass, body_mass_kg=mass, body_fat_percent=100 * fat_mass / mass,
             vat_top_mm=LUNG_BOTTOM, vat_bottom_mm=CROTCH)
    return t


def _signals(lab, contrast, rng, noise):
    if contrast == "dixon":
        fat = np.zeros(lab.shape)
        water = np.zeros(lab.shape)
        for t, ff in FF.items():
            fat[lab == t] = 1000 * ff
            water[lab == t] = 1000 * (1 - ff)
        imgs = {"F": fat, "W": water}
    else:
        t1 = np.zeros(lab.shape)
        t1[lab == LEAN] = 350
        t1[lab == ADIPOSE] = 1000
        imgs = {"T1": t1}
    out = {}
    for k, v in imgs.items():
        n1, n2 = rng.normal(0, noise, v.shape), rng.normal(0, noise, v.shape)
        out[k] = np.hypot(v + n1, n2)  # magnitude image with Rician noise
    return out


def write_phantom(outdir, orientation="axial", contrast="dixon", pixel_mm=2.5, slice_mm=5.0,
                  noise=15.0, seed=1):
    import pydicom
    from pydicom.dataset import Dataset, FileMetaDataset
    from pydicom.uid import ExplicitVRLittleEndian, MRImageStorage, generate_uid

    rng = np.random.default_rng(seed)
    os.makedirs(outdir, exist_ok=True)
    study = generate_uid()
    stations = [(0.0, 620.0), (590.0, 1190.0), (1160.0, 1740.0)]
    gains = [1.0, 0.85, 1.12]  # stations differ in overall signal, as real coils do
    roles = {"F": ["DERIVED", "PRIMARY", "DIXON", "FAT"], "W": ["DERIVED", "PRIMARY", "DIXON", "WATER"],
             "T1": ["ORIGINAL", "PRIMARY", "M", "NORM"]}
    desc = {"F": "WB_Dixon_tra_F", "W": "WB_Dixon_tra_W", "T1": "WB_T1_tse_tra"}
    if orientation == "coronal":
        desc = {k: v.replace("tra", "cor") for k, v in desc.items()}
    sn = 1
    count = 0
    for st, ((z0, z1), gain) in enumerate(zip(stations, gains)):
        keys = ["T1"] if contrast == "t1" else ["F", "W"]
        series = {k: (generate_uid(), sn + i) for i, k in enumerate(keys)}
        sn += len(series)
        if orientation == "axial":
            nr, nc = int(400 / pixel_mm), int(560 / pixel_mm)
            row_dir, col_dir = np.array([1.0, 0, 0]), np.array([0, 1.0, 0])
            ipp0 = np.array([-280 + pixel_mm / 2, -200 + pixel_mm / 2, 0])
            slice_pos = np.arange(z0 + slice_mm / 2, z1, slice_mm)
            normal = np.array([0, 0, 1.0])
            base = lambda s: ipp0 + s * normal
        else:
            nr, nc = int((z1 - z0) / pixel_mm), int(560 / pixel_mm)
            row_dir, col_dir = np.array([1.0, 0, 0]), np.array([0, 0, -1.0])
            slice_pos = np.arange(-200 + slice_mm / 2, 200, slice_mm)
            normal = np.array([0, 1.0, 0])
            base = lambda s: np.array([-280 + pixel_mm / 2, s, z1 - pixel_mm / 2])
        jj, ii = np.meshgrid(np.arange(nc), np.arange(nr))
        for k, s in enumerate(slice_pos):
            ipp = base(s)
            pts = ipp[None, None, :] + jj[..., None] * pixel_mm * row_dir + ii[..., None] * pixel_mm * col_dir
            lab, _ = labels(pts[..., 0], pts[..., 1], pts[..., 2])
            imgs = _signals(lab, contrast, rng, noise)
            for key, img in imgs.items():
                uid, number = series[key]
                ds = Dataset()
                meta = FileMetaDataset()
                meta.MediaStorageSOPClassUID = MRImageStorage
                meta.MediaStorageSOPInstanceUID = generate_uid()
                meta.TransferSyntaxUID = ExplicitVRLittleEndian
                ds.file_meta = meta
                ds.SOPClassUID = MRImageStorage
                ds.SOPInstanceUID = meta.MediaStorageSOPInstanceUID
                ds.Modality = "MR"
                ds.PatientName = "Phantom^WholeBody"
                ds.PatientID = "PHANTOM"
                ds.StudyInstanceUID = study
                ds.SeriesInstanceUID = uid
                ds.SeriesNumber = number
                ds.SeriesDescription = desc[key]
                ds.InstanceNumber = k + 1
                ds.ImageType = roles[key]
                ds.ImagePositionPatient = [f"{v:.3f}" for v in ipp]
                ds.ImageOrientationPatient = [f"{v:.1f}" for v in np.r_[row_dir, col_dir]]
                ds.PixelSpacing = [pixel_mm, pixel_mm]
                ds.SliceThickness = slice_mm
                ds.Rows, ds.Columns = nr, nc
                ds.SamplesPerPixel = 1
                ds.PhotometricInterpretation = "MONOCHROME2"
                ds.BitsAllocated, ds.BitsStored, ds.HighBit, ds.PixelRepresentation = 16, 16, 15, 0
                ds.PixelData = np.clip(img * gain, 0, 65535).astype(np.uint16).tobytes()
                ds.save_as(os.path.join(outdir, f"st{st}_s{number:02d}_{k:04d}.dcm"), enforce_file_format=True)
                count += 1
    return count


def main(argv=None):
    p = argparse.ArgumentParser(description="Write a synthetic whole-body MRI phantom as DICOM.")
    p.add_argument("outdir")
    p.add_argument("--orientation", choices=["axial", "coronal"], default="axial")
    p.add_argument("--contrast", choices=["dixon", "t1"], default="dixon")
    p.add_argument("--pixel-mm", type=float, default=2.5)
    p.add_argument("--slice-mm", type=float, default=5.0)
    a = p.parse_args(argv)
    n = write_phantom(a.outdir, a.orientation, a.contrast, a.pixel_mm, a.slice_mm)
    t = truth()
    with open(os.path.join(a.outdir, "..", os.path.basename(a.outdir.rstrip("/")) + "_truth.json"), "w") as fh:
        json.dump(t, fh, indent=2)
    print(f"Wrote {n} DICOM files to {a.outdir}")
    print(json.dumps({k: round(v, 3) for k, v in t.items()}, indent=2))


if __name__ == "__main__":
    main()
