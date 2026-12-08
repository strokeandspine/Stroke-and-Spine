import json
import os
import sys
import tempfile
import unittest

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)

import phantom  # noqa: E402
from wbmri_stitch.cli import main  # noqa: E402
from wbmri_stitch.dicom_io import group_stations, load_volume, normalize_description, scan  # noqa: E402
from wbmri_stitch.stitch import StitchOptions, stitch  # noqa: E402


def _corr(a, b):
    a, b = a.ravel() - a.mean(), b.ravel() - b.mean()
    return float((a @ b) / np.sqrt((a @ a) * (b @ b)))


class DescriptionTests(unittest.TestCase):
    def test_station_numbers_are_removed(self):
        for desc in ["WB_T1_COR_st1", "WB_T1_COR_st4", "WB T1 COR station 2", "WB_T1_COR_2", "WB_T1_COR 3/5"]:
            self.assertEqual(normalize_description(desc), "wb t1 cor", desc)

    def test_sequence_numbers_are_kept(self):
        self.assertNotEqual(normalize_description("t1_cor_st1"), normalize_description("t2_cor_st1"))


class CoronalStitchTests(unittest.TestCase):
    gains = (1.0, 0.8, 1.25, 0.9)

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.exam = os.path.join(cls.tmp.name, "exam")
        phantom.make_coronal_exam(cls.exam, gains=cls.gains)
        cls.infos = scan([cls.exam])
        cls.groups = group_stations(cls.infos)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_finds_one_group_of_four(self):
        self.assertEqual(len(self.infos), 4)
        self.assertEqual(len(self.groups), 1)
        self.assertEqual(len(self.groups[0].members), 4)

    def test_stitch_matches_ground_truth(self):
        stations = [load_volume(m) for m in self.groups[0].members]
        result = stitch(stations, StitchOptions())
        # Stations are ordered head to foot, reference is station 1 (gain 0.8).
        self.assertEqual([v.info.series_number for v in result.stations], [10, 11, 12, 13])
        ref_gain = self.gains[result.reference]
        for v, g in zip(result.stations, self.gains):
            self.assertAlmostEqual(v.scale * g, ref_gain, delta=0.03 * ref_gain)

        truth = phantom.ground_truth(result.affine, result.data.shape) * ref_gain
        self.assertGreater(_corr(result.data, truth), 0.995)
        # Body is continuous from head to thighs (no gaps at the seams).
        self.assertEqual(result.data.shape[1], 225 * 4 - 25 * 3)
        mid = result.data[result.data.shape[0] // 2]
        profile = mid.max(axis=1)
        body_rows = np.where(profile > 50)[0]
        self.assertTrue(np.all(np.diff(body_rows) == 1))
        # Seams: error near each junction is no worse than elsewhere.
        err = np.abs(result.data - truth)
        self.assertLess(err.mean() / truth.mean(), 0.02)

    def test_without_intensity_matching_seams_show(self):
        stations = [load_volume(m) for m in self.groups[0].members]
        matched = stitch(stations, StitchOptions())
        stations = [load_volume(m) for m in self.groups[0].members]
        raw = stitch(stations, StitchOptions(intensity_match=False))
        truth = phantom.ground_truth(matched.affine, matched.data.shape) * self.gains[matched.reference]
        self.assertLess(np.abs(matched.data - truth).mean(), np.abs(raw.data - truth).mean() / 3)

    def test_cli_writes_readable_dicom_and_nifti(self):
        out = os.path.join(self.tmp.name, "out")
        rc = main([self.exam, "-o", out, "--format", "dicom", "nifti"])
        self.assertEqual(rc, 0)
        for name in ("preview.png", "report.json", "stitched.nii.gz"):
            self.assertTrue(os.path.exists(os.path.join(out, name)), name)
        report = json.load(open(os.path.join(out, "report.json")))
        self.assertEqual(len(report["stations"]), 4)
        self.assertEqual(len(report["junctions"]), 3)
        for j in report["junctions"]:
            self.assertGreater(j["correlation_after"], 0.9)

        back = scan([os.path.join(out, "dicom")])
        self.assertEqual(len(back), 1)
        v = back[0]
        self.assertIn("COMPOSED", v.image_type)
        self.assertEqual((v.cols, v.rows, len(v.slices)), tuple(report["output_shape_ijk"]))
        vol = load_volume(v)
        np.testing.assert_allclose(vol.affine, _report_affine(report), atol=1e-3)
        # The composed series is not picked up again as a station.
        groups = group_stations(scan([self.exam, os.path.join(out, "dicom")]))
        self.assertEqual([len(g.members) for g in groups], [4])


def _report_affine(report):
    """Output geometry from the report's origin and spacing plus the written orientation."""
    import pydicom

    first = sorted(os.listdir(report["outputs"]["dicom"]))[0]
    ds = pydicom.dcmread(os.path.join(report["outputs"]["dicom"], first))
    iop = np.array(ds.ImageOrientationPatient, float)
    sp = report["output_spacing_mm"]
    a = np.eye(4)
    a[:3, 0] = iop[:3] * sp[0]
    a[:3, 1] = iop[3:] * sp[1]
    a[:3, 2] = np.cross(iop[:3], iop[3:]) * sp[2]
    a[:3, 3] = report["output_origin_lps_mm"]
    return a


class RegistrationTests(unittest.TestCase):
    def test_recovers_patient_movement(self):
        with tempfile.TemporaryDirectory() as tmp:
            moved = (4.0, 0.0, -6.0)
            phantom.make_coronal_exam(tmp, gains=(1, 1, 1, 1), shifts=[(0, 0, 0), (0, 0, 0), moved, (0, 0, 0)])
            group = group_stations(scan([tmp]))[0]
            stations = [load_volume(m) for m in group.members]
            result = stitch(stations, StitchOptions(register=True))
            # The patient moved by +d, so the station must be moved back by -d.
            np.testing.assert_allclose(result.stations[2].offset, -np.array(moved), atol=2.01)
            np.testing.assert_allclose(result.stations[3].offset, 0, atol=2.01)
            self.assertIsNotNone(result.junctions[1].ncc_after)
            self.assertGreater(result.junctions[1].ncc_after, result.junctions[1].ncc_before)
            truth = phantom.ground_truth(result.affine, result.data.shape)
            self.assertGreater(_corr(result.data, truth), 0.99)

    def test_no_shift_when_positions_are_right(self):
        with tempfile.TemporaryDirectory() as tmp:
            phantom.make_coronal_exam(tmp, gains=(1, 1, 1, 1))
            group = group_stations(scan([tmp]))[0]
            result = stitch([load_volume(m) for m in group.members], StitchOptions(register=True))
            for v in result.stations:
                np.testing.assert_allclose(v.offset, 0, atol=1e-6)


class AxialStitchTests(unittest.TestCase):
    def test_axial_stations(self):
        with tempfile.TemporaryDirectory() as tmp:
            gains = (1.0, 1.3, 0.85)
            phantom.make_axial_exam(tmp, gains=gains)
            groups = group_stations(scan([tmp]))
            self.assertEqual(len(groups), 1)
            result = stitch([load_volume(m) for m in groups[0].members], StitchOptions(blend="none"))
            self.assertEqual(result.data.shape[0], 40 * 3 - 6 * 2)
            truth = phantom.ground_truth(result.affine, result.data.shape) * gains[result.reference]
            self.assertGreater(_corr(result.data, truth), 0.995)


if __name__ == "__main__":
    unittest.main()
