import json
import os

import numpy as np
import pytest

from mri_bodycomp import Options, analyse
from mri_bodycomp import dicom_io as dio
from mri_bodycomp import phantom
from mri_bodycomp.cli import main
from mri_bodycomp.segmentation import split_sat_vat

TRUTH = phantom.truth(step=4.0)


@pytest.mark.parametrize("image_type, desc, role", [
    (["DERIVED", "PRIMARY", "DIXON", "FAT"], "t1_vibe_dixon_tra_F", dio.FAT),
    (["DERIVED", "PRIMARY", "DIXON", "WATER"], "t1_vibe_dixon_tra_W", dio.WATER),
    (["ORIGINAL", "PRIMARY", "W", "W", "DERIVED"], "mDIXON WB", dio.WATER),
    (["ORIGINAL", "PRIMARY", "F", "F", "DERIVED"], "mDIXON WB", dio.FAT),
    (["ORIGINAL", "PRIMARY", "IP", "IP"], "mDIXON WB", dio.INPHASE),
    (["ORIGINAL", "PRIMARY", "OTHER"], "WATER: Ax LAVA-Flex", dio.WATER),
    (["ORIGINAL", "PRIMARY", "OTHER"], "FAT: Ax LAVA-Flex", dio.FAT),
    (["DERIVED", "PRIMARY", "FF"], "Dixon fat fraction", dio.FATFRACTION),
    (["ORIGINAL", "PRIMARY", "M", "NORM"], "t2_tse_tra FS", dio.OTHER),
    (["ORIGINAL", "PRIMARY", "M", "NORM"], "COR STIR whole body", dio.OTHER),
    (["ORIGINAL", "PRIMARY", "M", "NORM"], "t1_tse_tra", dio.OTHER),
])
def test_classify_role(image_type, desc, role):
    assert dio.classify_role(image_type, desc) == role


def test_localizer_skipped():
    assert dio.is_localizer(["ORIGINAL", "PRIMARY", "LOCALIZER"], "anything")
    assert dio.is_localizer([], "AAHScout")
    assert not dio.is_localizer([], "WB_Dixon_tra_F")


def test_split_sat_vat_rings():
    # Skin, 10-pixel fat ring, muscle ring, cavity with a fat disk in the middle.
    yy, xx = np.mgrid[-60:61, -60:61]
    r = np.hypot(xx, yy)
    body = r < 55
    adipose = ((r < 53) & (r >= 43)) | (r < 12)
    tissue = body.copy()
    sat, vat, _ = split_sat_vat(body, adipose, tissue, pixel_mm=1.0, skin_mm=2, barrier_mm=2)
    assert vat.sum() == (r < 12).sum()
    assert sat.sum() == ((r < 53) & (r >= 43)).sum()


@pytest.fixture(scope="module", params=[("axial", "dixon"), ("coronal", "dixon"), ("axial", "t1")])
def run(request, tmp_path_factory):
    orientation, contrast = request.param
    d = tmp_path_factory.mktemp(f"{orientation}_{contrast}")
    phantom.write_phantom(str(d), orientation, contrast, pixel_mm=4.0, slice_mm=8.0)
    res = analyse(str(d), Options(voxel_mm=(3.0, 3.0, 6.0)))
    return contrast, res


def _close(measured, true, rel):
    assert abs(measured - true) <= rel * true, f"{measured:.3f} vs true {true:.3f}"


def test_body_volume(run):
    _, res = run
    _close(res.metrics["body_volume_L"], TRUTH["body_L"], 0.05)
    # Lung edges lose a voxel to partial volume at this coarse test resolution.
    _close(res.metrics["lung_volume_L"], TRUTH["lungs_L"], 0.15)


def test_fat(run):
    contrast, res = run
    _close(res.metrics["adipose_tissue_volume_L"], TRUTH["adipose_L"], 0.06)
    # T1 images cannot see the few percent of fat inside lean tissue, so T1 mode reads low.
    assert abs(res.metrics["body_fat_percent"] - TRUTH["body_fat_percent"]) < (2.0 if contrast == "dixon" else 4.5)


def test_visceral_fat(run):
    contrast, res = run
    tol = 0.08 if contrast == "dixon" else 0.12
    _close(res.metrics["visceral_fat_volume_L"], TRUTH["vat_L"], tol)
    _close(res.metrics["abdominal_subcutaneous_fat_volume_L"], TRUTH["sat_L"], tol)
    assert abs(res.metrics["vat_range_top_mm"] - TRUTH["vat_top_mm"]) <= 12
    assert abs(res.metrics["vat_range_bottom_mm"] - TRUTH["vat_bottom_mm"]) <= 12
    assert res.metrics["vat_range_top_from"] == "lung bases"
    assert res.metrics["vat_range_bottom_from"] == "where the legs separate"


def test_cli_outputs(tmp_path):
    d = tmp_path / "dicom"
    phantom.write_phantom(str(d), "axial", "dixon", pixel_mm=5.0, slice_mm=10.0)
    out = tmp_path / "out"
    assert main([str(d), "-o", str(out), "--voxel-mm", "4,4,8", "--weight-kg", "80", "--save-masks"]) == 0
    for name in ("results.json", "report.txt", "slices.csv", "qc_coronal.png", "qc_axial.png", "masks.npz"):
        assert os.path.exists(out / name), name
    data = json.loads((out / "results.json").read_text())
    assert data["metrics"]["body_mass_used_kg"] == 80
    assert main([str(d), "--list"]) == 0
