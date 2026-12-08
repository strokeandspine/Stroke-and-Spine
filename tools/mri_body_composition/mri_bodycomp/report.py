"""Write the results: JSON, a readable text report, a per-slice CSV and QC images."""
from __future__ import annotations

import csv
import json
import os

import numpy as np

from .pipeline import Result

DISCLAIMER = ("For research and education only. Not a medical device and not validated for "
              "diagnosis or treatment decisions. Check the QC images for every scan.")


def text_report(res: Result) -> str:
    m = res.metrics
    lines = [
        "MRI body composition",
        "=" * 60,
        f"Input: {m['input_mode']}",
        *[f"  series {s}" for s in res.series_used],
        "",
        "Whole body",
        f"  Body volume ................. {m['body_volume_L']:8.2f} L  (lungs {m['lung_volume_L']:.2f} L)",
        f"  Adipose tissue volume ....... {m['adipose_tissue_volume_L']:8.2f} L  "
        f"({m['adipose_tissue_percent_of_body_volume']:.1f} % of non-lung body volume)",
        f"  Fat (lipid) volume .......... {m['fat_volume_L']:8.2f} L",
        f"  Fat mass .................... {m['fat_mass_kg']:8.2f} kg",
        f"  Body mass used .............. {m['body_mass_used_kg']:8.2f} kg  ({m['body_mass_source']})",
        f"  BODY FAT .................... {m['body_fat_percent']:8.1f} %",
        "",
        f"Abdomen ({m['vat_range_bottom_mm']:.0f} to {m['vat_range_top_mm']:.0f} mm, "
        f"{m['vat_range_length_mm']:.0f} mm long; top = {m['vat_range_top_from']}, "
        f"bottom = {m['vat_range_bottom_from']})",
        f"  VISCERAL FAT VOLUME ......... {m['visceral_fat_volume_L']:8.2f} L  "
        f"(fat mass {m['visceral_fat_mass_kg']:.2f} kg)",
        f"  Subcutaneous fat volume ..... {m['abdominal_subcutaneous_fat_volume_L']:8.2f} L",
        f"  VAT / SAT ratio ............. {m['vat_to_sat_ratio']}",
    ]
    if res.notes:
        lines += ["", "Notes"] + [f"  - {n}" for n in res.notes]
    lines += ["", DISCLAIMER]
    return "\n".join(lines)


def _overlay(ax, img, masks, extent, aspect):
    ax.imshow(img, cmap="gray", origin="lower", extent=extent, aspect=aspect,
              vmin=0, vmax=np.percentile(img[img > 0], 99) if (img > 0).any() else 1)
    for mask, color in masks:
        rgba = np.zeros(mask.shape + (4,))
        rgba[mask] = color
        ax.imshow(rgba, origin="lower", extent=extent, aspect=aspect)
    ax.set_xticks([])
    ax.set_yticks([])


def qc_images(res: Result, outdir: str):
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except ImportError:
        return []
    g = res.grid
    sp = g.spacing
    xs, ys, zs = g.axis(0), g.axis(1), g.axis(2)
    abd = res.abdomen
    files = []

    # Coronal view through the middle of the body (front-to-back centre of mass).
    yc = int(round(np.mean(np.nonzero(res.body)[1])))
    cor = lambda v: v[:, yc, :]
    extent = [xs[0], xs[-1], zs[0], zs[-1]]
    fig, axes = plt.subplots(1, 2, figsize=(10, 12))
    _overlay(axes[0], cor(res.signal), [
        (cor(res.adipose) & ~cor(res.vat) & ~cor(res.sat), (1, 1, 0, 0.35)),
        (cor(res.sat), (0.2, 0.5, 1, 0.5)),
        (cor(res.vat), (1, 0.1, 0.1, 0.6)),
        (cor(res.lungs), (0, 1, 1, 0.35)),
    ], extent, "equal")
    for z in (zs[abd.top] + sp[2] / 2, zs[abd.bottom] - sp[2] / 2):
        axes[0].axhline(z, color="w", lw=0.8, ls="--")
    axes[0].set_title("Yellow adipose, blue SAT, red VAT, cyan lungs\n(dashed: visceral fat range)", fontsize=9)
    im = axes[1].imshow(cor(res.ff), cmap="magma", vmin=0, vmax=1, origin="lower", extent=extent, aspect="equal")
    axes[1].set_title("Fat fraction", fontsize=9)
    axes[1].set_xticks([])
    axes[1].set_yticks([])
    fig.colorbar(im, ax=axes[1], fraction=0.04)
    fig.suptitle("Coronal QC (image right = patient left)", fontsize=10)
    path = os.path.join(outdir, "qc_coronal.png")
    fig.savefig(path, dpi=110, bbox_inches="tight")
    plt.close(fig)
    files.append(path)

    # Axial montage across the visceral fat range.
    zlist = sorted(abd.trunk)
    picks = [zlist[int(i)] for i in np.linspace(0, len(zlist) - 1, min(12, len(zlist)))][::-1]
    ncol = 4
    nrow = int(np.ceil(len(picks) / ncol))
    fig, axes = plt.subplots(nrow, ncol, figsize=(3.2 * ncol, 2.6 * nrow), squeeze=False)
    ext = [xs[0], xs[-1], ys[-1], ys[0]]  # anterior at the top
    for ax in axes.flat:
        ax.axis("off")
    for ax, z in zip(axes.flat, picks):
        img = res.signal[z][::-1]
        masks = [(res.sat[z][::-1], (0.2, 0.5, 1, 0.5)), (res.vat[z][::-1], (1, 0.1, 0.1, 0.6))]
        _overlay(ax, img, masks, ext, "equal")
        ax.set_title(f"z = {zs[z]:.0f} mm", fontsize=8)
    fig.suptitle("Axial QC: blue SAT, red VAT (anterior up, image right = patient left)", fontsize=10)
    path = os.path.join(outdir, "qc_axial.png")
    fig.savefig(path, dpi=110, bbox_inches="tight")
    plt.close(fig)
    files.append(path)
    return files


def write_outputs(res: Result, outdir: str, save_masks: bool = False) -> list[str]:
    os.makedirs(outdir, exist_ok=True)
    files = []
    path = os.path.join(outdir, "results.json")
    with open(path, "w") as fh:
        json.dump({"metrics": res.metrics, "series_used": res.series_used, "notes": res.notes,
                   "disclaimer": DISCLAIMER}, fh, indent=2)
    files.append(path)

    path = os.path.join(outdir, "report.txt")
    with open(path, "w") as fh:
        fh.write(text_report(res) + "\n")
    files.append(path)

    path = os.path.join(outdir, "slices.csv")
    with open(path, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(res.slices[0].keys()))
        w.writeheader()
        w.writerows(res.slices)
    files.append(path)

    files += qc_images(res, outdir)

    if save_masks:
        path = os.path.join(outdir, "masks.npz")
        np.savez_compressed(path, body=res.body, adipose=res.adipose, lungs=res.lungs, sat=res.sat,
                            vat=res.vat, fat_fraction=res.ff.astype(np.float16),
                            origin_lps=res.grid.origin, spacing_xyz=res.grid.spacing)
        files.append(path)
    return files
