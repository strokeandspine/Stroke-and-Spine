"""Writing the stitched volume as a DICOM series, a NIfTI file and a PNG preview."""

from __future__ import annotations

import datetime as _dt
import gzip
import os
import struct

import numpy as np
import pydicom
from pydicom.dataset import Dataset, FileMetaDataset
from pydicom.uid import ExplicitVRLittleEndian, generate_uid

from . import __version__

MR_IMAGE_STORAGE = "1.2.840.10008.5.1.4.1.1.4"

# Patient, study and equipment attributes copied unchanged from the reference station.
_COPY_TAGS = [
    "PatientName", "PatientID", "PatientBirthDate", "PatientSex", "PatientAge", "PatientWeight", "PatientSize",
    "OtherPatientIDs", "PatientComments",
    "StudyInstanceUID", "StudyDate", "StudyTime", "StudyID", "AccessionNumber", "StudyDescription",
    "ReferringPhysicianName",
    "Manufacturer", "ManufacturerModelName", "InstitutionName", "InstitutionAddress", "StationName",
    "DeviceSerialNumber", "SoftwareVersions", "MagneticFieldStrength",
    "FrameOfReferenceUID", "PositionReferenceIndicator", "PatientPosition", "BodyPartExamined",
    "SeriesDate", "SeriesTime", "AcquisitionDate", "ProtocolName",
    "ScanningSequence", "SequenceVariant", "ScanOptions", "MRAcquisitionType", "SequenceName",
    "RepetitionTime", "EchoTime", "InversionTime", "EchoTrainLength", "FlipAngle",
    "ImagingFrequency", "ImagedNucleus", "ReceiveCoilName", "SpecificCharacterSet",
]


def _to_uint16(data: np.ndarray):
    """Scale to uint16 keeping the original intensity units through RescaleSlope."""
    data = np.clip(np.nan_to_num(data), 0, None)
    vmax = float(data.max()) if data.size else 0.0
    if vmax <= 65535 and np.allclose(data, np.round(data), atol=1e-3):
        return data.round().astype(np.uint16), 1.0
    if vmax <= 4095:  # keep sub-integer precision for small ranges
        slope = vmax / 65535 if vmax > 0 else 1.0
    else:
        slope = max(vmax / 65535, 1.0)
    return np.round(data / slope).astype(np.uint16), slope


def write_dicom(result, out_dir: str, description_suffix: str = " STITCHED", series_number: int | None = None) -> list[str]:
    os.makedirs(out_dir, exist_ok=True)
    ref_station = result.stations[result.reference]
    ref = pydicom.dcmread(ref_station.info.header_path, stop_before_pixels=True)
    pixels, slope = _to_uint16(result.data)
    positive = result.data[result.data > 0]
    lo, hi = (np.percentile(positive, [1, 99.5]) if positive.size else (0.0, 1.0))

    affine = result.affine
    spacing = np.linalg.norm(affine[:3, :3], axis=0)
    row_dir = affine[:3, 0] / spacing[0]
    col_dir = affine[:3, 1] / spacing[1]
    series_uid = generate_uid()
    now = _dt.datetime.now()
    series_number = series_number if series_number is not None else 1000 + int(ref_station.info.series_number)
    description = (str(getattr(ref, "SeriesDescription", "")) + description_suffix).strip()[:64]
    source_series = sorted({v.info.series_uid for v in result.stations})

    paths = []
    for k in range(pixels.shape[0]):
        ds = Dataset()
        for tag in _COPY_TAGS:
            if tag in ref:
                setattr(ds, tag, ref.data_element(tag).value)
        sop_uid = generate_uid()
        ds.SOPClassUID = MR_IMAGE_STORAGE
        ds.SOPInstanceUID = sop_uid
        ds.Modality = "MR"
        ds.ImageType = ["DERIVED", "SECONDARY", "COMPOSED"]
        ds.SeriesInstanceUID = series_uid
        ds.SeriesNumber = series_number
        ds.SeriesDescription = description
        ds.InstanceNumber = k + 1
        ds.ContentDate = now.strftime("%Y%m%d")
        ds.ContentTime = now.strftime("%H%M%S")
        ds.DerivationDescription = (
            f"Composed from {len(result.stations)} stations by wbmri-stitch {__version__}"
        )[:1024]
        ds.ImageComments = "Stitched from series " + ", ".join(str(v.info.series_number) for v in result.stations)

        position = affine[:3, 3] + affine[:3, 2] * k
        ds.ImagePositionPatient = [round(float(x), 4) for x in position]
        ds.ImageOrientationPatient = [round(float(x), 6) for x in (*row_dir, *col_dir)]
        ds.PixelSpacing = [round(float(spacing[1]), 6), round(float(spacing[0]), 6)]
        ds.SliceThickness = round(float(spacing[2]), 6)
        ds.SpacingBetweenSlices = round(float(spacing[2]), 6)
        ds.SliceLocation = round(float(np.dot(position, np.cross(row_dir, col_dir))), 4)

        ds.SamplesPerPixel = 1
        ds.PhotometricInterpretation = "MONOCHROME2"
        ds.Rows, ds.Columns = int(pixels.shape[1]), int(pixels.shape[2])
        ds.BitsAllocated = 16
        ds.BitsStored = 16
        ds.HighBit = 15
        ds.PixelRepresentation = 0
        ds.RescaleSlope = f"{slope:.8g}"
        ds.RescaleIntercept = "0"
        ds.RescaleType = "US"
        ds.WindowCenter = f"{(lo + hi) / 2:.6g}"
        ds.WindowWidth = f"{max(hi - lo, 1e-3):.6g}"
        ds.BurnedInAnnotation = "NO"
        ds.PixelData = np.ascontiguousarray(pixels[k]).tobytes()

        ref_series = []
        for uid in source_series:
            item = Dataset()
            item.SeriesInstanceUID = uid
            ref_series.append(item)
        ds.ReferencedSeriesSequence = ref_series

        meta = FileMetaDataset()
        meta.MediaStorageSOPClassUID = MR_IMAGE_STORAGE
        meta.MediaStorageSOPInstanceUID = sop_uid
        meta.TransferSyntaxUID = ExplicitVRLittleEndian
        meta.ImplementationClassUID = pydicom.uid.PYDICOM_IMPLEMENTATION_UID
        ds.file_meta = meta

        path = os.path.join(out_dir, f"IM{k + 1:05d}.dcm")
        try:
            ds.save_as(path, enforce_file_format=True)
        except TypeError:  # pydicom < 3
            ds.is_little_endian, ds.is_implicit_VR = True, False
            ds.save_as(path, write_like_original=False)
        paths.append(path)
    return paths


def write_nifti(result, path: str) -> str:
    """Minimal NIfTI-1 writer (float32, scanner-space sform), so nibabel is not required."""
    data = np.ascontiguousarray(result.data.astype(np.float32))  # [k, j, i] -> i varies fastest on disk
    nk, nj, ni = data.shape
    lps_to_ras = np.diag([-1.0, -1.0, 1.0, 1.0])
    aff = lps_to_ras @ result.affine
    spacing = np.linalg.norm(result.affine[:3, :3], axis=0)
    header = struct.pack(
        "<i10s18sihBB8h3fhhhh8ffffhBBffffii80s24shh3f3f4f4f4f16s4s",
        348, b"", b"", 0, 0, ord("r"), 0,
        3, ni, nj, nk, 1, 1, 1, 1,
        0.0, 0.0, 0.0,
        0, 16, 32, 0,
        1.0, float(spacing[0]), float(spacing[1]), float(spacing[2]), 0.0, 0.0, 0.0, 0.0,
        352.0, 1.0, 0.0,
        0, 0, 2,  # slice_end, slice_code, xyzt_units = mm
        0.0, 0.0, 0.0, 0.0,
        0, 0,
        b"wbmri-stitch composed volume", b"",
        0, 1,  # qform_code unknown, sform_code scanner
        0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
        *aff[0], *aff[1], *aff[2],
        b"", b"n+1\0",
    )
    assert len(header) == 348
    payload = header + b"\0\0\0\0" + data.tobytes()
    if path.endswith(".gz"):
        with gzip.open(path, "wb", compresslevel=4) as f:
            f.write(payload)
    else:
        with open(path, "wb") as f:
            f.write(payload)
    return path


def write_preview(result, path: str, max_height: int = 900) -> str:
    """Centre slice through each output axis, resized to true proportions, side by side."""
    from PIL import Image

    data = result.data
    spacing = np.linalg.norm(result.affine[:3, :3], axis=0)  # i, j, k
    positive = data[data > 0]
    lo, hi = (np.percentile(positive, [1, 99.5]) if positive.size else (0.0, 1.0))
    nk, nj, ni = data.shape
    views = [
        (data[nk // 2], spacing[1], spacing[0]),  # rows j, cols i
        (data[:, :, ni // 2], spacing[2], spacing[1]),  # rows k, cols j
        (data[:, nj // 2, :], spacing[2], spacing[0]),  # rows k, cols i
    ]
    images = []
    for img, row_mm, col_mm in views:
        h_mm, w_mm = img.shape[0] * row_mm, img.shape[1] * col_mm
        arr = np.clip((img - lo) / max(hi - lo, 1e-6) * 255, 0, 255).astype(np.uint8)
        if w_mm > h_mm:  # show the long axis vertically
            arr, h_mm, w_mm = arr.T, w_mm, h_mm
        images.append((Image.fromarray(arr), h_mm, w_mm))
    scale = max_height / max(h for _, h, _ in images)
    tiles = [im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.BILINEAR) for im, h, w in images]
    gap = 8
    canvas = Image.new("L", (sum(t.width for t in tiles) + gap * (len(tiles) - 1), max(t.height for t in tiles)), 0)
    x = 0
    for t in tiles:
        canvas.paste(t, (x, 0))
        x += t.width + gap
    canvas.save(path)
    return path
