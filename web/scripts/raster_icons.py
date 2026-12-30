"""Rasterise the Noventra mark (app/icon.svg) into the PNG sizes browsers and platforms expect.

Usage: python raster_icons.py <path/to/web>
Reads <web>/app/icon.svg and writes public/icon-192.png, public/icon-512.png (web manifest)
and app/apple-icon.png (180 px, iOS home screen) — the locations Next.js serves them from.
Requires `playwright` with a Chromium build (set CHROMIUM to reuse an existing binary).
"""
import base64
import pathlib
import sys

from playwright.sync_api import sync_playwright

web_dir = pathlib.Path(sys.argv[1]).resolve()
svg_path = web_dir / "app" / "icon.svg"
targets = {
    "icon-192.png": web_dir / "public" / "icon-192.png",
    "icon-512.png": web_dir / "public" / "icon-512.png",
    "apple-icon.png": web_dir / "app" / "apple-icon.png",
}
svg_b64 = base64.b64encode(svg_path.read_bytes()).decode()

html = """<!doctype html><html><head><style>
  html,body{{margin:0;background:transparent;}}
  img{{display:block;width:100%;height:100%;image-rendering:auto;}}
</style></head><body><img id="mark" alt=""></body></html>"""

with sync_playwright() as pw:
    import os
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
    for name, size in (("icon-192.png", 192), ("icon-512.png", 512), ("apple-icon.png", 180)):
        target = targets[name]
        page = browser.new_page(viewport={"width": size, "height": size}, device_scale_factor=1)
        page.set_content(html)
        page.evaluate(
            """async ([b64]) => {
                const img = document.getElementById('mark');
                img.src = 'data:image/svg+xml;base64,' + b64;
                await img.decode();
            }""",
            [svg_b64],
        )
        page.screenshot(path=str(target), clip={"x": 0, "y": 0, "width": size, "height": size})
        page.close()
        print("wrote", target)
    browser.close()
