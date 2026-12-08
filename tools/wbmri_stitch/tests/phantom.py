"""Synthetic whole-body MRI stations written as DICOM, for testing and demos.

Run directly to make a demo data set:  python tests/phantom.py /path/to/folder
"""

from __future__ import annotations

import os
import sys

import numpy as np
import pydicom
from pydicom.dataset import Dataset, FileMetaDataset
from pydicom.uid import ExplicitVRLittleEndian, generate_uid

MR = "1.2.840.10008.5.1.4.1.1.4"


def _soft(d, width=2.0):
    """Smooth step: 1 inside (d < 0), 0 outside, with a few-mm edge to avoid aliasing."""
    return 1.0 / (1.0 + np.exp(np.clip(d / width * 2.0, -50, 50)))


def body(x, y, z):
    """Analytic body-like phantom in LPS mm. Head top at z = +90, feet at about z = -1500."""
    v = np.zeros(np.broadcast(x, y, z).shape)
    # head
    v += 600 * _soft(np.sqrt((x / 75) ** 2 + (y / 90) ** 2 + ((z + 10) / 100) ** 2) * 80 - 80)
    # neck
    v += 550 * _soft(np.sqrt(x ** 2 + (y - 10) ** 2) - 50) * _soft(z + 60 - 0, 3) * _soft(-(z + 150), 3) * \
        (1 - _soft(np.sqrt((x / 75) ** 2 + (y / 90) ** 2 + ((z + 10) / 100) ** 2) * 80 - 80))
    # trunk
    trunk = _soft(np.sqrt((x / 160) ** 2 + (y / 110) ** 2) * 100 - 100) * _soft(z + 130 - 0) * _soft(-(z + 800))
    v += 500 * trunk
    # legs
    for side in (-1, 1):
        leg = _soft(np.sqrt(((x - side * 85) / 70) ** 2 + (y / 75) ** 2) * 70 - 70) * _soft(z + 780) * _soft(-(z + 1480))
        v += 450 * leg
        # bone
        v += 300 * _soft(np.sqrt((x - side * 85) ** 2 + y ** 2) - 15) * _soft(z + 800) * _soft(-(z + 1450))
    # spine and organs (structure for registration to lock on to)
    v += 350 * _soft(np.sqrt(x ** 2 + (y - 60) ** 2) - 18) * _soft(z + 120) * _soft(-(z + 780))
    for cx, cy, cz, r, a in [(-60, -20, -300, 45, 400), (70, 0, -420, 55, -250), (0, -30, -650, 40, 300),
                             (40, 20, -180, 30, 250), (-40, 10, -560, 35, -200), (85, 0, -1100, 25, -150)]:
        v += a * _soft(np.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r)
    # a gentle texture so overlaps are not featureless
    v *= 1.0 + 0.15 * np.sin(x / 13.0) * np.sin(y / 11.0) * np.sin(z / 17.0)
    return np.clip(v, 0, None)


def make_station_volume(row_dir, col_dir, origin, shape_ijk, spacing, gain=1.0, true_shift=(0, 0, 0)):
    """Sample the phantom on a station grid. ``true_shift`` moves the patient without updating the header."""
    row_dir, col_dir = np.asarray(row_dir, float), np.asarray(col_dir, float)
    normal = np.cross(row_dir, col_dir)
    ni, nj, nk = shape_ijk
    k, j, i = np.meshgrid(np.arange(nk), np.arange(nj), np.arange(ni), indexing="ij")
    pts = (np.asarray(origin, float)[:, None, None, None]
           + row_dir[:, None, None, None] * i * spacing[0]
           + col_dir[:, None, None, None] * j * spacing[1]
           + normal[:, None, None, None] * k * spacing[2])
    s = np.asarray(true_shift, float)[:, None, None, None]
    return body(*(pts - s)) * gain


def write_station(folder, data, row_dir, col_dir, origin, spacing, series_number, description,
                  study_uid, frame_uid, image_type=("ORIGINAL", "PRIMARY", "M", "NORM")):
    os.makedirs(folder, exist_ok=True)
    row_dir, col_dir = np.asarray(row_dir, float), np.asarray(col_dir, float)
    normal = np.cross(row_dir, col_dir)
    series_uid = generate_uid()
    for k in range(data.shape[0]):
        ds = Dataset()
        ds.SOPClassUID = MR
        ds.SOPInstanceUID = generate_uid()
        ds.Modality = "MR"
        ds.PatientName = "PHANTOM^WHOLEBODY"
        ds.PatientID = "PHANTOM001"
        ds.StudyInstanceUID = study_uid
        ds.SeriesInstanceUID = series_uid
        ds.FrameOfReferenceUID = frame_uid
        ds.SeriesNumber = series_number
        ds.SeriesDescription = description
        ds.ImageType = list(image_type)
        ds.InstanceNumber = k + 1
        ds.EchoTime = 12
        ds.RepetitionTime = 600
        ds.ScanningSequence = "SE"
        pos = np.asarray(origin, float) + normal * spacing[2] * k
        ds.ImagePositionPatient = [f"{x:.4f}" for x in pos]
        ds.ImageOrientationPatient = [f"{x:.6f}" for x in (*row_dir, *col_dir)]
        ds.PixelSpacing = [spacing[1], spacing[0]]
        ds.SliceThickness = spacing[2]
        ds.SamplesPerPixel = 1
        ds.PhotometricInterpretation = "MONOCHROME2"
        ds.Rows, ds.Columns = data.shape[1], data.shape[2]
        ds.BitsAllocated = ds.BitsStored = 16
        ds.HighBit = 15
        ds.PixelRepresentation = 0
        ds.PixelData = np.clip(np.round(data[k]), 0, 65535).astype(np.uint16).tobytes()
        meta = FileMetaDataset()
        meta.MediaStorageSOPClassUID = MR
        meta.MediaStorageSOPInstanceUID = ds.SOPInstanceUID
        meta.TransferSyntaxUID = ExplicitVRLittleEndian
        ds.file_meta = meta
        ds.save_as(os.path.join(folder, f"slice{k:03d}.dcm"), enforce_file_format=True)


COR_ROW, COR_COL = (1, 0, 0), (0, 0, -1)  # coronal: columns run R->L, rows run head->foot
AX_ROW, AX_COL = (1, 0, 0), (0, 1, 0)  # axial


def make_coronal_exam(folder, gains=(1.0, 0.8, 1.25, 0.9), shifts=None, overlap_mm=50.0,
                      spacing=(2.0, 2.0, 5.0), shape_ijk=(250, 225, 24)):
    """Four coronal stations from head to thighs. Returns the station header origins."""
    study, frame = generate_uid(), generate_uid()
    shifts = shifts or [(0, 0, 0)] * len(gains)
    height = shape_ijk[1] * spacing[1]
    origins = []
    for n, (gain, shift) in enumerate(zip(gains, shifts)):
        top = 80 - n * (height - overlap_mm)
        origin = (-(shape_ijk[0] - 1) * spacing[0] / 2, -(shape_ijk[2] - 1) * spacing[2] / 2, top - spacing[1] / 2)
        data = make_station_volume(COR_ROW, COR_COL, origin, shape_ijk, spacing, gain, shift)
        write_station(os.path.join(folder, f"series{10 + n}"), data, COR_ROW, COR_COL, origin, spacing,
                      10 + n, f"WB_T1_COR_st{n + 1}", study, frame)
        origins.append(origin)
    return origins


def make_axial_exam(folder, gains=(1.0, 1.3, 0.85), overlap_mm=30.0, spacing=(2.5, 2.5, 5.0), shape_ijk=(200, 120, 40)):
    study, frame = generate_uid(), generate_uid()
    length = shape_ijk[2] * spacing[2]
    for n, gain in enumerate(gains):
        z0 = -100 - n * (length - overlap_mm) - (shape_ijk[2] - 1) * spacing[2]  # slices run foot->head
        origin = (-(shape_ijk[0] - 1) * spacing[0] / 2, -(shape_ijk[1] - 1) * spacing[1] / 2, z0)
        data = make_station_volume(AX_ROW, AX_COL, origin, shape_ijk, spacing, gain)
        write_station(os.path.join(folder, f"ax{n + 1}"), data, AX_ROW, AX_COL, origin, spacing,
                      30 + n, f"STIR AX bed {n + 1}", study, frame)


def ground_truth(affine, shape_kji):
    nk, nj, ni = shape_kji
    k, j, i = np.meshgrid(np.arange(nk), np.arange(nj), np.arange(ni), indexing="ij")
    pts = affine[:3, :3] @ np.stack([i.ravel(), j.ravel(), k.ravel()]) + affine[:3, 3:4]
    return body(*pts).reshape(shape_kji)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "phantom_exam"
    make_coronal_exam(os.path.join(out, "coronal"), shifts=[(0, 0, 0), (0, 0, 0), (3, 0, -4), (0, 0, 0)])
    make_axial_exam(os.path.join(out, "axial"))
    print(f"wrote demo stations to {out}")
