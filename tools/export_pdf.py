#!/usr/bin/env python3
"""Export pitch/skyborn to a PDF (one 1280x720 page per slide).

Setup (once):  pip install playwright && playwright install chromium
Usage:         python3 tools/export_pdf.py [output.pdf]
Default output: dist/Skyborn Renewables - Pitch Presentation - Andersen.pdf
"""
import os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
page_url = 'file://' + os.path.join(ROOT, 'pitch', 'skyborn', 'index.html')
out = os.path.normpath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    ROOT, 'dist', 'Skyborn Renewables - Pitch Presentation - Andersen.pdf'))
os.makedirs(os.path.dirname(out), exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    page.goto(page_url)
    page.wait_for_load_state('networkidle')
    page.evaluate('document.fonts.ready')
    page.emulate_media(media='print')
    page.pdf(path=out, width='1280px', height='720px', print_background=True,
             margin={'top': '0', 'right': '0', 'bottom': '0', 'left': '0'})
    browser.close()
print('Wrote', out)
