"""Command line interface: wbmri-stitch INPUT... -o OUTDIR"""

from __future__ import annotations

import argparse
import json
import logging
import os
import sys

import numpy as np

from . import __version__
from .dicom_io import Group, VolumeInfo, group_stations, load_volume, normalize_description, scan
from .stitch import StitchOptions, stitch
from .writers import write_dicom, write_nifti, write_preview

log = logging.getLogger("wbmri_stitch")


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="wbmri-stitch",
        description="Stitch whole-body MRI stations acquired at several table positions into one volume. "
        "By default every protocol found with two or more stations is stitched.",
    )
    p.add_argument("inputs", nargs="+", help="DICOM files or folders (searched recursively)")
    p.add_argument("-o", "--output", default="stitched", help="output folder (default: ./stitched)")
    p.add_argument("--list", action="store_true", help="list the series and station groups found, then exit")

    sel = p.add_argument_group("choosing stations")
    sel.add_argument("--group", type=int, action="append", help="stitch only this group number from --list (repeatable)")
    sel.add_argument("--series", type=int, nargs="+", metavar="N",
                     help="stitch exactly these SeriesNumbers as one group, in any order")
    sel.add_argument("--image-type", metavar="TEXT",
                     help="with --series: only use images whose ImageType contains TEXT (e.g. WATER for Dixon)")

    geo = p.add_argument_group("geometry and blending")
    geo.add_argument("--spacing", type=float, nargs=3, metavar=("COL", "ROW", "SLICE"),
                     help="output voxel size in mm (default: the reference station's)")
    geo.add_argument("--interp", choices=["linear", "cubic"], default="linear", help="interpolation (default linear)")
    geo.add_argument("--blend", choices=["linear", "none"], default="linear",
                     help="linear: crossfade across each overlap; none: hard cut in the middle of the overlap")
    geo.add_argument("--trim-mm", type=float, default=0.0,
                     help="ignore this many mm at station ends that meet another station (edge distortion)")
    geo.add_argument("--reference", type=int, help="reference station index, 0 = head end (default: middle)")
    geo.add_argument("--register", action="store_true",
                     help="search for a small translation between neighbouring stations (patient movement)")
    geo.add_argument("--max-shift-mm", type=float, default=10.0, help="registration search range (default 10 mm)")
    geo.add_argument("--no-intensity-match", action="store_true",
                     help="do not rescale stations to match brightness across overlaps")

    out = p.add_argument_group("output")
    out.add_argument("--format", nargs="+", choices=["dicom", "nifti"], default=["dicom"],
                     help="output formats (default: dicom)")
    out.add_argument("--series-number", type=int, help="SeriesNumber for the stitched series (default 1000 + reference)")
    out.add_argument("--no-preview", action="store_true", help="do not write preview.png")
    p.add_argument("-v", "--verbose", action="store_true")
    p.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    return p


def _print_listing(infos: list[VolumeInfo], groups: list[Group]):
    print("Image stacks found:")
    print(f"  {'series':>6}  {'orient':6} {'slices':>6} {'matrix':>9}  {'centre (LPS mm)':>24}  description / image type")
    for v in infos:
        c = v.center()
        print(f"  {v.series_number:>6}  {v.orientation_label:6} {len(v.slices):>6} {v.cols:>4}x{v.rows:<4}  "
              f"{c[0]:7.1f} {c[1]:7.1f} {c[2]:8.1f}  {v.description} [{'/'.join(v.image_type)}]")
    print()
    if not groups:
        print("No groups of two or more stations with the same protocol were found.")
        print("Use --series to choose the stations yourself.")
        return
    print("Station groups (same protocol, different table positions):")
    for n, g in enumerate(groups, 1):
        series = ", ".join(str(m.series_number) for m in sorted(g.members, key=lambda m: -m.center()[2]))
        print(f"  group {n}: {g.name}  ({len(g.members)} stations; series {series})")


def _select(args, infos, groups) -> list[Group]:
    if args.series:
        wanted = set(args.series)
        chosen = [v for v in infos if v.series_number in wanted]
        if args.image_type:
            chosen = [v for v in chosen if any(args.image_type.upper() in t for t in v.image_type)]
        missing = wanted - {v.series_number for v in chosen}
        if missing:
            raise SystemExit(f"series not found: {sorted(missing)}")
        # One series can hold several stacks (e.g. Dixon water/fat); split them by image type and echo.
        by_kind: dict[tuple, list[VolumeInfo]] = {}
        for v in chosen:
            by_kind.setdefault((v.image_type, v.echo, v.orientation_label), []).append(v)
        out = []
        for key, members in by_kind.items():
            if len(members) < 2:
                log.warning("skipping %s: only one station", members[0].label())
                continue
            desc = normalize_description(members[0].description)
            out.append(Group((desc, key[2], key[0], key[1], None, None, None), members))
        if not out:
            raise SystemExit("the chosen series do not form a group of two or more stations")
        return out
    if args.group:
        bad = [g for g in args.group if not 1 <= g <= len(groups)]
        if bad:
            raise SystemExit(f"no such group: {bad} (there are {len(groups)}; see --list)")
        return [groups[g - 1] for g in args.group]
    return groups


def _report(result, group: Group, outputs: dict) -> dict:
    aff = result.affine
    spacing = np.linalg.norm(aff[:3, :3], axis=0)
    return {
        "tool": f"wbmri-stitch {__version__}",
        "group": group.name,
        "output_shape_ijk": list(result.data.shape[::-1]),
        "output_spacing_mm": [round(float(s), 4) for s in spacing],
        "output_origin_lps_mm": [round(float(x), 3) for x in aff[:3, 3]],
        "stitch_axis_lps": [round(float(x), 4) for x in result.stitch_axis],
        "reference_station": result.reference,
        "stations": [
            {
                "index": n,
                "series_number": v.info.series_number,
                "description": v.info.description,
                "image_type": list(v.info.image_type),
                "shape_ijk": list(v.shape[::-1]),
                "spacing_mm": [round(float(s), 4) for s in v.spacing],
                "centre_lps_mm": [round(float(x), 2) for x in v.center()],
                "applied_shift_lps_mm": [round(float(x), 2) for x in v.offset],
                "intensity_scale": round(float(v.scale), 4),
            }
            for n, v in enumerate(result.stations)
        ],
        "junctions": [
            {
                "stations": [j.upper, j.lower],
                "overlap_mm": round(j.overlap_mm, 2),
                "correlation_before": None if j.ncc_before is None else round(j.ncc_before, 4),
                "correlation_after": None if j.ncc_after is None else round(j.ncc_after, 4),
                "shift_lps_mm": j.shift_mm,
                "intensity_ratio": j.intensity_ratio,
                "note": j.note,
            }
            for j in result.junctions
        ],
        "outputs": outputs,
    }


def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    logging.basicConfig(level=logging.DEBUG if args.verbose else logging.INFO, format="%(levelname)s: %(message)s")

    infos = scan(args.inputs)
    if not infos:
        print("No DICOM images with position information were found.", file=sys.stderr)
        return 1
    groups = group_stations(infos)
    if args.list:
        _print_listing(infos, groups)
        return 0
    selected = _select(args, infos, groups)
    if not selected:
        _print_listing(infos, groups)
        return 1

    opts = StitchOptions(
        spacing=tuple(args.spacing) if args.spacing else None,
        interpolation=args.interp,
        blend=args.blend,
        trim_mm=args.trim_mm,
        register=args.register,
        max_shift_mm=args.max_shift_mm,
        intensity_match=not args.no_intensity_match,
        reference=args.reference,
    )

    os.makedirs(args.output, exist_ok=True)
    used_names: set[str] = set()
    failures = 0
    for group in selected:
        name = group.name
        while name in used_names:
            name += "_"
        used_names.add(name)
        out_dir = os.path.join(args.output, name) if len(selected) > 1 else args.output
        log.info("=== %s: %d stations ===", name, len(group.members))
        try:
            stations = [load_volume(m) for m in group.members]
            result = stitch(stations, opts)
        except Exception as exc:
            log.error("could not stitch %s: %s", name, exc)
            if args.verbose:
                raise
            failures += 1
            continue

        os.makedirs(out_dir, exist_ok=True)
        outputs = {}
        if "dicom" in args.format:
            paths = write_dicom(result, os.path.join(out_dir, "dicom"), series_number=args.series_number)
            outputs["dicom"] = os.path.join(out_dir, "dicom")
            log.info("wrote %d DICOM images to %s", len(paths), outputs["dicom"])
        if "nifti" in args.format:
            outputs["nifti"] = write_nifti(result, os.path.join(out_dir, "stitched.nii.gz"))
            log.info("wrote %s", outputs["nifti"])
        if not args.no_preview:
            outputs["preview"] = write_preview(result, os.path.join(out_dir, "preview.png"))
            log.info("wrote %s", outputs["preview"])
        report_path = os.path.join(out_dir, "report.json")
        with open(report_path, "w") as f:
            json.dump(_report(result, group, outputs), f, indent=2)
        log.info("wrote %s", report_path)
        for j in result.junctions:
            if j.ncc_after is not None and j.ncc_after < 0.5:
                log.warning("junction %d/%d: low correlation in the overlap (%.2f); inspect this seam",
                            j.upper, j.lower, j.ncc_after)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
