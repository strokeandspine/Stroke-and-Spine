# MRI body composition: body fat % and visceral fat from whole-body DICOM

A command-line program that reads a whole-body MRI exam (a folder of DICOM files) and reports:

- **Body fat %** (fat mass ÷ body mass)
- **Visceral fat volume** (litres) and visceral fat mass, plus abdominal subcutaneous fat and the VAT/SAT ratio
- Body volume, adipose tissue volume, fat (lipid) volume and fat mass
- QC images, a per-slice table and, if asked, the masks

> **For research and education only.** This program is not a medical device and has not been validated against reference methods (DXA, expert manual segmentation) on patient data. Look at the QC images for every scan before you use the numbers.

## Quick start

```bash
cd tools/mri_body_composition
pip install -r requirements.txt

# See which series were found and how each was classified
python -m mri_bodycomp /path/to/dicom_folder --list

# Run the analysis (add the measured weight if you have it)
python -m mri_bodycomp /path/to/dicom_folder -o results --weight-kg 82.5
```

To try it without patient data, use the synthetic phantom, whose true volumes are known:

```bash
python -m mri_bodycomp.phantom /tmp/phantom_dicom          # writes DICOM + prints true values
python -m mri_bodycomp /tmp/phantom_dicom -o /tmp/phantom_out
```

## What goes in

| Input | How it is used | Accuracy |
|---|---|---|
| **Dixon fat + water images** (Siemens VIBE/TSE Dixon, Philips mDixon, GE IDEAL/LAVA-Flex), any orientation, any number of stations | Fat fraction per voxel = F / (F + W) | Best: recommended |
| Scanner fat-fraction maps (FF/PDFF), with a water or in-phase image if available | Used directly | Good |
| T1-weighted only (or in-phase only) | Fat fraction estimated from intensity between the lean and fat levels, per 6 cm slab | Fair: about 1–4 points lower body fat % |

Series are classified from `ImageType` and `SeriesDescription`. Localizers and fat-saturated series (FS, STIR, SPAIR) are skipped. Single-frame and enhanced multi-frame DICOM both work. Stations are merged automatically, with the overlap blended. Use `--include` / `--exclude` (regular expressions matched against "series number + description") to pick series by hand.

## What comes out

| File | Contents |
|---|---|
| `report.txt` | Readable summary (also printed to the screen) |
| `results.json` | All numbers, the series used and any warnings |
| `slices.csv` | For every axial slice: body, adipose and lung area, and SAT/VAT area inside the visceral fat range |
| `qc_coronal.png` | Coronal slice with adipose, SAT, VAT and lungs coloured, the visceral fat range marked, and the fat-fraction map |
| `qc_axial.png` | 12 axial slices across the abdomen with SAT (blue) and VAT (red) |
| `masks.npz` | With `--save-masks`: the body, adipose, lung, SAT and VAT masks and the fat-fraction map, on the analysis grid (origin and spacing in LPS mm included) |

## How it works

1. **Read and merge.** All stations are resampled onto one axis-aligned patient grid (2 × 2 × 4 mm by default, `--voxel-mm`). Overlaps between stations are blended linearly.
2. **Body outline.** An Otsu threshold on log signal separates the body from background noise. Enclosed low-signal regions (lungs, bowel gas, cortical bone) are filled slice by slice so they count towards body volume.
3. **Fat fraction and adipose tissue.** Each voxel gets a fat fraction. Voxels at or above 0.5 (`--fat-threshold`) are adipose tissue.
4. **Fat mass and body fat %.**
   - Fat (lipid) volume = sum of fat fraction × voxel volume. Fat mass = lipid volume × 0.9007 kg/L.
   - Body mass is your `--weight-kg` if given. Otherwise it is estimated as fat mass + 1.10 kg/L × remaining non-lung tissue + 0.25 kg/L × lungs.
   - **Body fat % = fat mass ÷ body mass.** Adipose tissue as a % of body volume is reported as well.
5. **Visceral fat range.** It runs from the lung bases (the lowest slice with lung) down to where the trunk splits into the two legs. Override either end with `--vat-top-mm` / `--vat-bottom-mm` (patient z coordinate in mm, as shown in a DICOM viewer). Arms are excluded by following the trunk from slice to slice.
6. **Subcutaneous vs visceral.** In each axial slice, fat that can be reached from the skin without crossing lean tissue (the abdominal and back muscle wall) is subcutaneous. Gaps in the muscle wall smaller than about 2 × `--barrier-mm` are closed first. Fat inside the wall is visceral (intraperitoneal + retroperitoneal).

## Check on the synthetic phantom

These are default settings at 2.5 mm pixels and 5 mm slices, in three stations (`python -m mri_bodycomp.phantom`). True values come from the phantom's geometry.

| | True | Dixon axial | Dixon coronal | T1 axial |
|---|---|---|---|---|
| Body volume (L) | 79.97 | 81.97 | 82.70 | 81.95 |
| Adipose tissue (L) | 25.80 | 25.87 | 25.79 | 25.36 |
| Body fat % | 28.5 | 28.6 | 28.4 | 27.0 * |
| Visceral fat (L) | 4.36 | 4.32 | 4.43 | 4.30 |
| Abdominal subcutaneous fat (L) | 6.47 | 6.47 | 6.43 | 6.44 |

\* With `--weight-kg` set to the phantom's true mass. Without it, T1 mode also estimates the mass.

Run the tests with `python -m pytest tests` (about 20 seconds).

## Limits to keep in mind

- **Validate before relying on it.** The algorithm is rule-based and has only been tested on the phantom. Compare it with DXA or with manual VAT segmentation on your own scans before using it in a study.
- **Fat–water swaps** in Dixon reconstructions (often at the edge of the field of view or near metal) make fat look like water. They show up as dark patches in the fat-fraction QC image and cause errors.
- **Truncated coverage:** if the head, feet or arms are outside the field of view, whole-body totals cover only what was scanned. The program warns when this happens.
- **Visceral fat definition:** the range runs from the lung bases to the top of the legs. Studies often use other ranges (L2–L3 single slice, L1–L5, or femoral heads to the dome of the diaphragm). Use `slices.csv` to sum any range you need, or set `--vat-top-mm` / `--vat-bottom-mm`.
- **Fat inside the muscle wall:** fat between the paraspinal or psoas muscles inside the wall is counted as visceral. Bone-marrow fat counts as body fat (as it does in DXA).
- **Body mass without `--weight-kg`** depends on assumed tissue densities. Give the measured weight when you can.
- **T1-only mode** is sensitive to coil shading (bias field). It cannot see fat inside lean tissue, so it under-reads body fat %.
