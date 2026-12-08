"""Command line: python -m mri_bodycomp DICOM_FOLDER -o OUTPUT_FOLDER"""
from __future__ import annotations

import argparse
import logging
import sys

from . import dicom_io as dio
from .pipeline import Options, analyse
from .report import text_report, write_outputs


def _voxel(text):
    parts = [float(p) for p in text.replace("x", ",").split(",")]
    if len(parts) == 1:
        parts *= 3
    if len(parts) != 3 or min(parts) <= 0:
        raise argparse.ArgumentTypeError("use e.g. 2,2,4 (x,y,z in mm)")
    return tuple(parts)


def build_parser():
    p = argparse.ArgumentParser(
        prog="mri_bodycomp",
        description="Body fat % and visceral fat volume from whole-body MRI DICOM "
                    "(Dixon fat/water preferred; T1-weighted as a fallback).")
    p.add_argument("dicom_folder", help="folder containing the DICOM files (searched recursively)")
    p.add_argument("-o", "--output", default="bodycomp_output", help="output folder (default: %(default)s)")
    p.add_argument("--list", action="store_true", help="list the series found and how they were classified, then stop")
    p.add_argument("--mode", choices=["auto", "dixon", "t1"], default="auto",
                   help="force Dixon or T1 analysis (default: auto, Dixon if available)")
    p.add_argument("--include", help="only use series whose 'number description' matches this regex")
    p.add_argument("--exclude", help="ignore series whose 'number description' matches this regex")
    p.add_argument("--weight-kg", type=float, help="measured body weight; gives a more accurate body fat %%")
    p.add_argument("--voxel-mm", type=_voxel, default=(2.0, 2.0, 4.0),
                   help="analysis grid spacing x,y,z in mm (default: 2,2,4)")
    p.add_argument("--fat-threshold", type=float, default=0.5,
                   help="fat fraction at or above which a voxel counts as adipose tissue (default: 0.5)")
    p.add_argument("--body-threshold", type=float, help="signal threshold for the body outline (default: automatic)")
    p.add_argument("--vat-top-mm", type=float, help="top of the visceral fat range, patient z in mm (default: lung bases)")
    p.add_argument("--vat-bottom-mm", type=float,
                   help="bottom of the visceral fat range, patient z in mm (default: where the legs separate)")
    p.add_argument("--skin-mm", type=float, default=3.0, help="skin thickness ignored at the body surface (default: 3)")
    p.add_argument("--barrier-mm", type=float, default=3.0,
                   help="gap in the muscle wall that is closed when separating SAT from VAT (default: 3)")
    p.add_argument("--save-masks", action="store_true", help="also save the masks and fat-fraction map as masks.npz")
    p.add_argument("-v", "--verbose", action="store_true")
    return p


def main(argv=None):
    args = build_parser().parse_args(argv)
    logging.basicConfig(level=logging.INFO if args.verbose else logging.WARNING, format="%(levelname)s %(message)s")

    if args.list:
        stacks = dio.filter_stacks(dio.build_stacks(dio.scan_folder(args.dicom_folder)), args.include, args.exclude)
        print(dio.inventory_table(stacks) if stacks else "No usable image stacks found.")
        return 0

    opts = Options(voxel_mm=args.voxel_mm, mode=args.mode, include=args.include, exclude=args.exclude,
                   fat_threshold=args.fat_threshold, body_threshold=args.body_threshold,
                   weight_kg=args.weight_kg, vat_top_mm=args.vat_top_mm, vat_bottom_mm=args.vat_bottom_mm,
                   skin_mm=args.skin_mm, barrier_mm=args.barrier_mm)
    res = analyse(args.dicom_folder, opts)
    files = write_outputs(res, args.output, args.save_masks)
    print(text_report(res))
    print("\nWrote:\n" + "\n".join(f"  {f}" for f in files))
    return 0


if __name__ == "__main__":
    sys.exit(main())
