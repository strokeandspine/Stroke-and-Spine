"""Builds BioStack/web/index.html (a single self-contained page) from app.src.html
and Resources/catalog.json.

Usage: python3 BioStack/web/build.py
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
catalog = json.loads((HERE.parent / "Resources" / "catalog.json").read_text())
src = (HERE / "app.src.html").read_text()
HEAD = ('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
        'body{margin:0}[hidden]{display:none!important}</style>\n')
src = src.replace("<title>BioStack</title>\n", "<title>BioStack</title>\n"
                  '<meta name="claude:search" content="A supplement, nootropic, peptide and medication reference with evidence grades, '
                  'linked to training and longevity goals. Track a daily stack, doses, side effects and lab results in the browser, '
                  'and find wearables, lab tests and safety resources. Like a supplement tracker and evidence database.">\n', 1)
src = HEAD + src.replace("<header>", "</head>\n<body>\n<header>", 1) + "\n</body>\n</html>\n"
out = src.replace("__CATALOG__", json.dumps(catalog, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
(HERE / "index.html").write_text(out)
print(f"wrote {HERE / 'index.html'} ({len(out) // 1024} KB)")
