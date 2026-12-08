# wbmri-stitch: whole-body MRI station stitching

Whole-body MRI is acquired as several **stations** (table positions), each saved as its own DICOM series. `wbmri-stitch` finds the stations, places each one using its DICOM geometry, matches brightness across the overlaps, optionally corrects small patient movement between stations, blends the seams and writes one composed series.

> **Research and QA tool. Not a medical device.** Check every stitched series against the original stations before you rely on it. The output contains the same patient identifiers as the input.

## Install

```bash
cd tools/wbmri_stitch
pip install .            # installs the `wbmri-stitch` command
# or, without installing:  pip install -r requirements.txt  and run  python -m wbmri_stitch ...
```

## Use

```bash
# 1. See what is in the exam folder and how the stations were grouped
wbmri-stitch /path/to/exam --list

# 2. Stitch every protocol that has two or more stations
wbmri-stitch /path/to/exam -o stitched/

# Only group 2 from --list, with motion correction, writing DICOM and NIfTI
wbmri-stitch /path/to/exam -o stitched/ --group 2 --register --format dicom nifti

# Pick the series yourself (e.g. Dixon water images from series 5, 7, 9, 11)
wbmri-stitch /path/to/exam -o water/ --series 5 7 9 11 --image-type WATER
```

Each stitched group gets a folder containing:

| File | Contents |
|---|---|
| `dicom/` | New MR series (`ImageType DERIVED\SECONDARY\COMPOSED`, new Series UID, same Study UID and Frame of Reference), ready to send to PACS or open in any viewer |
| `stitched.nii.gz` | With `--format nifti`: float32 volume in scanner (RAS) space |
| `preview.png` | Centre slices through the three axes, for a quick check |
| `report.json` | Stations used, their order, intensity scales, shifts applied, overlap size and correlation at each seam |

## How it works

1. **Find stations.** Reads every DICOM header under the inputs (single-frame and enhanced multi-frame). Images are split into stacks by series, image type (so Dixon water, fat, in-phase and out-of-phase stay apart), echo and orientation. Stacks are grouped by protocol: series description with station numbers removed (`_st2`, `bed 3`, `2/5`, ...), orientation, image type, TE, TR and TI. Scanner-composed series are skipped.
2. **Geometry.** Each station's voxels are placed in patient coordinates using `ImagePositionPatient`, `ImageOrientationPatient`, `PixelSpacing` and the slice positions. The output grid uses the reference station's orientation and voxel size (default: the middle station), is aligned to its voxels, and covers every station. Stations can have different matrices, voxel sizes or orientations.
3. **Registration (`--register`, off by default).** For each pair of neighbouring stations, searches up to `--max-shift-mm` for the translation that best correlates the overlap: a coarse search, then a fine one with sub-voxel refinement. It works outwards from the reference station. A shift is applied only if it clearly improves the match, so correct scanner positions are left alone.
4. **Intensity matching (on by default).** MR signal varies between stations because of coil sensitivity. The tool compares the median tissue signal in each overlap and rescales stations in a chain from the reference.
5. **Blending.** Linear crossfade across each overlap (`--blend none` gives a hard cut in the middle of the overlap). `--trim-mm` drops distorted edge slices where stations meet. Interpolation is trilinear or cubic (`--interp cubic`).

The terminal warns about seams with no overlap, low correlation in an overlap, uneven slice spacing, duplicate positions, and shifts that reach the search limit.

## Limits

- Rigid translation only. Breathing or bowel motion inside a station, and B0 distortion at the edges of the field of view, are not corrected. `--trim-mm` helps with edge distortion.
- Intensity correction is one scale factor per station, not a full bias-field correction.
- The whole output volume is kept in memory as float32. A 512×512×900 volume needs about 1 GB.
- Vendor-private scaling (for example Philips private scale slope) is ignored. Standard `RescaleSlope` and `RescaleIntercept` are applied.

## Tests

```bash
python -m unittest discover -s tests -v
python tests/phantom.py /tmp/demo_exam   # writes synthetic coronal and axial stations to try the tool on
```

The tests build a synthetic body phantom, cut it into overlapping coronal and axial stations with different gains (and, for one station, a simulated patient movement), and check the stitched result against the ground truth.
