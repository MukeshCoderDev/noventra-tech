"""Visual and DOM checks against a running Noventra website (default http://127.0.0.1:3100).

Usage: CHROMIUM=/path/to/headless-shell python qa_web.py [base_url]
Writes screenshots to /tmp/render and prints one line per check.
"""
import json
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3100"
out = pathlib.Path("/tmp/render")
out.mkdir(parents=True, exist_ok=True)

PAGES = [
    ("home", "/"),
    ("contact", "/contact"),
    ("network", "/join-the-network"),
    ("apply", "/careers/apply"),
    ("service", "/services/data-sourcing"),
    ("careers", "/careers"),
    ("capabilities", "/capabilities"),
]


def launch(pw):
    return pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)


with sync_playwright() as pw:
    browser = launch(pw)

    # ---- desktop + mobile renders, console errors
    for width, height, tag in ((1440, 900, "desktop"), (390, 844, "mobile")):
        for name, path in PAGES:
            page = browser.new_page(viewport={"width": width, "height": height})
            errors = []
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
            page.goto(base + path, wait_until="networkidle")
            page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            page.wait_for_timeout(400)
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(200)
            overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            print(f"[{tag}] {name}: overflow-x={overflow}px errors={errors or 'none'}")
            page.screenshot(path=str(out / f"qa-{name}-{tag}.png"), full_page=True)
            page.close()

    # ---- dark home
    page = browser.new_page(viewport={"width": 1440, "height": 900}, color_scheme="dark")
    page.goto(base + "/", wait_until="networkidle")
    page.evaluate("document.documentElement.setAttribute('data-theme','dark')")
    page.wait_for_timeout(300)
    page.screenshot(path=str(out / "qa-home-dark.png"), full_page=True)
    print("[dark] home screenshot written")
    page.close()

    # ---- form semantics on /contact
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(base + "/contact", wait_until="networkidle")
    consent = page.locator("input[name=consent]")
    cid = consent.get_attribute("id")
    labels = page.locator(f"label[for='{cid}']").count()
    required_inputs = page.locator("input[aria-required='true'], textarea[aria-required='true']").count()
    asterisks = page.locator("label .text-accent").count()
    print(f"[contact] labels on consent={labels} (expected 1) aria-required controls={required_inputs} visual asterisks={asterisks}")
    page.keyboard.press("Tab")  # keyboard modality, so :focus-visible applies
    page.locator("input[name=name]").focus()
    ring = page.evaluate(
        """() => { const el = document.querySelector('input[name=name]'); const s = getComputedStyle(el);
        return {style: s.outlineStyle, width: s.outlineWidth, color: s.outlineColor}; }"""
    )
    print(f"[contact] focus ring on first field: {ring}")
    page.locator("input[name=name]").focus()
    page.screenshot(path=str(out / "qa-contact-focus.png"), clip={"x": 0, "y": 0, "width": 1440, "height": 900})
    page.close()

    # ---- mobile menu closes when the viewport becomes desktop-sized
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.goto(base + "/", wait_until="networkidle")
    page.get_by_role("button", name="Menu").click()
    opened = page.evaluate("document.querySelector('dialog[open]') !== null")
    page.set_viewport_size({"width": 1440, "height": 900})
    page.wait_for_timeout(300)
    still_open = page.evaluate("document.querySelector(\'dialog[open]\') !== null")
    print(f"[nav] mobile menu opened={opened} still open after resizing to desktop={still_open} (expected False)")
    page.close()

    # ---- social card and icons
    for path, expect_type in (("/opengraph-image", "image/png"), ("/icon-512.png", "image/png"), ("/apple-icon.png", "image/png")):
        page = browser.new_page()
        resp = page.goto(base + path)
        print(f"[asset] {path}: {resp.status} {resp.headers.get('content-type')} (expected {expect_type})")
        page.close()

    # ---- structured data sanity
    page = browser.new_page()
    page.goto(base + "/careers/domain-expert-law", wait_until="networkidle")
    ld = page.evaluate(
        """() => [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent))"""
    )
    flat = [x for item in ld for x in (item if isinstance(item, list) else item.get("@graph", [item]))]
    job = next((x for x in flat if isinstance(x, dict) and x.get("@type") == "JobPosting"), None)
    print("[jsonld] JobPosting:", json.dumps({k: job.get(k) for k in ("jobLocationType", "validThrough", "applicantLocationRequirements")}))
    page.close()
    browser.close()
