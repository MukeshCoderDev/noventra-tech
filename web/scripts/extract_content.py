#!/usr/bin/env python3
"""
Extract structured content from the original static Noventra HTML site into
JSON that the Next.js content layer is generated from.

Usage:
    python3 -I scripts/extract_content.py <source-site-dir> <out.json>

The source directory is treated as untrusted input: we only *read* it, parse it
with BeautifulSoup, and write normalised JSON to a separate output path.
"""
import hashlib
import json
import os
import re
import sys

from bs4 import BeautifulSoup

IMG_RE = re.compile(r"assets/img/([a-z_]+)\.jpg")
FIG_NUM_RE = re.compile(r"^Fig\.\s*(\d+)")

# lxml lower-cases attribute names; restore the canonical SVG spellings so the
# serialised markup is valid whether it is injected as HTML or converted to JSX.
SVG_ATTR_CASE = {
    "viewbox": "viewBox", "refx": "refX", "refy": "refY",
    "markerwidth": "markerWidth", "markerheight": "markerHeight",
    "markerunits": "markerUnits", "preserveaspectratio": "preserveAspectRatio",
    "gradientunits": "gradientUnits", "gradienttransform": "gradientTransform",
    "patternunits": "patternUnits", "patterncontentunits": "patternContentUnits",
    "spreadmethod": "spreadMethod", "startoffset": "startOffset",
    "textlength": "textLength", "lengthadjust": "lengthAdjust",
    "stddeviation": "stdDeviation", "clippathunits": "clipPathUnits",
    "pathlength": "pathLength", "keypoints": "keyPoints", "keytimes": "keyTimes",
    "keysplines": "keySplines", "attributename": "attributeName",
}


def restore_svg_attr_case(markup):
    for low, canon in SVG_ATTR_CASE.items():
        markup = re.sub(rf'\s{low}="', f' {canon}="', markup)
    return markup


def clean(text):
    """Collapse whitespace and normalise a text node."""
    if text is None:
        return ""
    return re.sub(r"\s+", " ", text).strip()


def inner_html(el):
    """Serialised inner HTML of an element (keeps <em> etc. for rich headings)."""
    return re.sub(r"\s+", " ", el.decode_contents()).strip() if el else ""


def strip_fig_prefix(text):
    """'Fig. 01 — caption text' -> 'caption text'."""
    return re.sub(r"^Fig\.\s*\d+\s*[—–-]\s*", "", clean(text))


def parse_fig(fig):
    """A `.fig` panel -> {number, title, subtitle, viewBox, ariaLabel, svg, compact}."""
    titles = fig.select(".fig-title")
    first = clean(titles[0].get_text()) if titles else ""
    m = FIG_NUM_RE.match(first)
    number = m.group(1) if m else ""
    title = first[m.end():].strip() if m else first
    subtitle = clean(titles[1].get_text()) if len(titles) > 1 else ""
    svg = fig.find("svg", class_="fig-svg")
    scroll = fig.select_one(".fig-scroll")
    return {
        "number": number,
        "title": title,
        "subtitle": subtitle,
        # lxml lower-cases attribute names, so `viewBox` arrives as `viewbox`
        "viewBox": (svg.get("viewbox") or svg.get("viewBox") or "") if svg else "",
        "ariaLabel": (svg.get("aria-label") or "") if svg else "",
        "compact": bool(scroll and "compact" in (scroll.get("class") or [])),
        "svg": restore_svg_attr_case(inner_html(svg)) if svg else "",
    }


def image_of(fig):
    img = fig.find("img") if fig else None
    src = IMG_RE.search(img.get("src", "")) if img else None
    return src.group(1) if src else ""


def parse_page(path):
    with open(path, encoding="utf-8") as fh:
        soup = BeautifulSoup(fh.read(), "lxml")
    return soup


def parse_service(path, slug):
    soup = parse_page(path)
    phero = soup.select_one(".phero")
    eyebrow = clean(phero.select_one(".eyebrow").get_text())
    m = re.search(r"Service\s+(\d+)\s*·\s*(Layer\s+\d+)\s*[—–-]\s*(.+)$", eyebrow)
    number, layer, layer_name = (m.group(1), m.group(2), m.group(3)) if m else ("", "", eyebrow)

    sections = soup.find_all("section")
    # section[0] is the hero; the rest are numbered content sections
    content = [s for s in sections if "phero" not in (s.get("class") or []) and "cta" not in (s.get("class") or [])]

    def sec_head(sec):
        idx = sec.select_one(".sec-head .idx")
        note = sec.select_one(".sec-head .note")
        label = re.sub(r"^\d+\s*", "", clean(idx.get_text())) if idx else ""
        return label, clean(note.get_text()) if note else ""

    # --- section 1: how it works ---
    s1 = content[0]
    how_heading_el = s1.find(id="how-it-works")
    how_heading = inner_html(how_heading_el) if how_heading_el else ""
    how_para = clean(s1.select_one(".split .r p").get_text()) if s1.select_one(".split .r p") else ""
    fig1 = parse_fig(s1.select_one(".fig"))

    # --- section 2: what we deliver (service list) ---
    s2 = content[1]
    s2_label, s2_note = sec_head(s2)
    intro_h2 = s2.select_one("h2.serif")
    intro_heading = inner_html(intro_h2) if intro_h2 else ""
    intro_para = ""
    if intro_h2:
        p = intro_h2.find_next_sibling("p")
        intro_para = clean(p.get_text()) if p else ""
    caps = []
    cap_block = s2.find(string=re.compile(r"^Capabilities applied$"))
    if cap_block:
        col = cap_block.find_parent("div").find_next("div")
        caps = [clean(s.get_text()) for s in col.find_all("span")] if col else []
    groups = []
    list_col = s2.select_one(".c8") or s2.select_one(".c7") or s2
    heads = [h for h in list_col.select(".cat-head") if clean(h.get_text()) != "Capabilities applied"]
    if heads:
        for head in heads:
            ul = head.find_next_sibling("ul")
            items = [clean(li.get_text()) for li in ul.find_all("li")] if ul else []
            groups.append({"heading": clean(head.get_text()), "items": items})
    else:
        # single ungrouped list (e.g. Continuous AI Improvement)
        ul = list_col.select_one("ul.cat")
        groups.append({"heading": "", "items": [clean(li.get_text()) for li in ul.find_all("li")] if ul else []})

    # --- section 3: what you receive ---
    s3 = content[2]
    s3_label, s3_note = sec_head(s3)
    focus_p = s3.select_one("p.body")
    focus = clean(focus_p.get_text()) if focus_p else ""
    focus = re.sub(r"^Our focus:\s*", "", focus)
    deliver_col = s3.select_one(".c5") or s3.select_one(".c4")
    # each li is <span class="n">01</span><div>text</div> — keep the text only
    deliverables = [clean(li.find("div").get_text()) for li in deliver_col.find_all("li")] if deliver_col else []
    engagement = {"heading": "", "intro": "", "steps": []}
    eng_ul = s3.select_one("ul.steps.two")
    if eng_ul:
        eng_head = eng_ul.find_previous(class_="cat-head")
        eng_p = eng_ul.find_previous("p")
        engagement["heading"] = clean(eng_head.get_text()) if eng_head else ""
        engagement["intro"] = clean(eng_p.get_text()) if eng_p else ""
        for li in eng_ul.find_all("li"):
            b = li.find("b")
            engagement["steps"].append({
                "title": clean(b.get_text()) if b else "",
                "text": clean(li.find("span", class_=lambda c: c != "n").get_text()) if li.find("span", class_=lambda c: c != "n") else "",
            })
    # `.note` is overloaded: the section-head label also uses it. The callout is the one outside `.sec-head`.
    note_els = [n for n in s3.select(".note") if not n.find_parent(class_="sec-head")]
    note_el = note_els[0] if note_els else None
    note = {"label": clean(note_el.find("b").get_text()), "text": clean(note_el.find("p").get_text())} if note_el else None
    photo = None
    photo_cap = s3.select_one(".figcap")
    if photo_cap:
        photo_img = s3.select_one(".photo img")
        src = IMG_RE.search(photo_img.get("src", "")) if photo_img else None
        photo_p = photo_cap.find_next_sibling("p")
        photo = {
            "image": src.group(1) if src else "",
            "alt": photo_img.get("alt", "") if photo_img else "",
            "caption": strip_fig_prefix(photo_cap.get_text()),
            "text": clean(photo_p.get_text()) if photo_p else "",
        }

    # --- section 4: works with ---
    s4 = content[3] if len(content) > 3 else None
    related = []
    works_heading = works_para = ""
    s4_label = ""
    if s4:
        s4_label, _ = sec_head(s4)
        h2 = s4.select_one("h2.serif")
        works_heading = inner_html(h2) if h2 else ""
        p = h2.find_next_sibling("p") if h2 else None
        works_para = clean(p.get_text()) if p else ""
        for a in s4.select(".roles a"):
            related.append({"title": clean(re.sub(r"\s*→\s*$", "", a.get_text())), "href": a.get("href", "")})

    svc_nav = soup.select_one(".svc-nav")
    prev_link = next_link = None
    if svc_nav:
        prev_a = svc_nav.select_one("a:not(.next)")
        next_a = svc_nav.select_one("a.next")
        if prev_a:
            prev_link = {"title": clean(prev_a.find("b").get_text()), "href": prev_a.get("href", "")}
        if next_a:
            next_link = {"title": clean(next_a.find("b").get_text()), "href": next_a.get("href", "")}

    cta = soup.select_one("section.cta")
    cta_h2 = cta.select_one("h2.serif") if cta else None
    cta_lead = cta_h2.find_next_sibling("p") if cta_h2 else None

    hero_fig = phero.select_one("figure")
    hero_cap = hero_fig.select_one("figcaption") if hero_fig else None

    return {
        "slug": slug,
        "number": number,
        "layer": layer,
        "layerName": layer_name,
        "title": clean(phero.find("h1").get_text()),
        "metaDescription": soup.find("meta", attrs={"name": "description"}).get("content", ""),
        "lead": clean(phero.select_one("p.lead").get_text()),
        "hero": {
            "image": image_of(hero_fig),
            "alt": hero_fig.find("img").get("alt", "") if hero_fig and hero_fig.find("img") else "",
            "caption": strip_fig_prefix(hero_cap.get_text()) if hero_cap else "",
        },
        "howItWorks": {
            "label": sec_head(s1)[0],
            "note": sec_head(s1)[1],
            "heading": how_heading,
            "paragraph": how_para,
            "fig": fig1,
        },
        "deliver": {
            "label": s2_label,
            "note": s2_note,
            "introHeading": intro_heading,
            "introParagraph": intro_para,
            "capabilitiesApplied": caps,
            "groups": groups,
            "serviceCount": sum(len(g["items"]) for g in groups),
        },
        "receive": {
            "label": s3_label,
            "note": s3_note,
            "focus": focus,
            "deliverables": deliverables,
            "engagement": engagement,
            "noteBlock": note,
            "photo": photo,
        },
        "worksWith": {
            "label": s4_label,
            "heading": works_heading,
            "paragraph": works_para,
            "related": related,
        },
        "prev": prev_link,
        "next": next_link,
        "cta": {
            "heading": inner_html(cta_h2) if cta_h2 else "",
            "lead": clean(cta_lead.get_text()) if cta_lead else "",
        },
    }


def collect_diagrams(pages):
    """Dedupe every fig-svg by content hash; prefer semantic names from the page
    where each diagram is the primary illustration."""
    named = {
        ("index.html", "02"): "operating-model",
        ("index.html", "03"): "improvement-cycle",
        ("index.html", "05"): "project-swimlane",
        ("index.html", "06"): "quality-gates",
        ("services/index.html", "02"): "capabilities-map",
        ("join-the-network.html", "02"): "expert-qualification",
    }
    # pass 1: gather every sighting
    sightings = {}
    for rel, soup in pages:
        for fig in soup.select(".fig"):
            d = parse_fig(fig)
            if not d["svg"]:
                continue
            h = hashlib.sha1(d["svg"].encode()).hexdigest()[:12]
            e = sightings.setdefault(h, {"data": d, "pages": [], "names": []})
            e["pages"].append(rel)
            if (rel, d["number"]) in named:
                e["names"].append(named[(rel, d["number"])])
            elif rel.startswith("services/") and rel != "services/index.html" and d["number"] == "02":
                e["names"].append("schematic-" + os.path.basename(rel).replace(".html", ""))
    # pass 2: name + emit (deterministic order by name)
    diagrams = {}
    for h, e in sightings.items():
        name = e["names"][0] if e["names"] else f"diagram-{h}"
        d = dict(e["data"])
        d["pages"] = e["pages"]
        d["hash"] = h
        diagrams[name] = d
    return dict(sorted(diagrams.items()))


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, out = sys.argv[1], sys.argv[2]
    pages = []
    for root, _, files in os.walk(src):
        for f in files:
            if f.endswith(".html"):
                rel = os.path.relpath(os.path.join(root, f), src)
                pages.append((rel, parse_page(os.path.join(root, f))))
    pages.sort()

    services = []
    svc_dir = os.path.join(src, "services")
    for f in sorted(os.listdir(svc_dir)):
        if f == "index.html" or not f.endswith(".html"):
            continue
        services.append(parse_service(os.path.join(svc_dir, f), f.replace(".html", "")))
    services.sort(key=lambda s: int(s["number"] or 999))

    diagrams = collect_diagrams(pages)
    hash_to_name = {d["hash"]: n for n, d in diagrams.items()}
    for s in services:
        # resolve which named diagram this service page renders
        s["diagram"] = hash_to_name.get(hashlib.sha1(s["howItWorks"]["fig"]["svg"].encode()).hexdigest()[:12], "")

    # shared editorial content used on several pages
    home = dict(pages)["index.html"]
    capabilities_page = dict(pages)["capabilities.html"]
    table_rows = []
    for tr in capabilities_page.select("table.table tbody tr"):
        tds = tr.find_all("td")
        if "group" in (tr.get("class") or []):
            table_rows.append({"group": clean(tds[0].get_text())})
        else:
            table_rows.append({"name": clean(tds[0].get_text()), "purpose": clean(tds[1].get_text())})
    principles = []
    for li in capabilities_page.select(".prin-list li"):
        principles.append({
            "title": clean(li.find("b").get_text()),
            "text": clean(li.find("span", class_=lambda c: c != "n").get_text()) if li.find("span", class_=lambda c: c != "n") else "",
        })
    ledger = []
    for div in home.select(".ledger > div"):
        ledger.append({
            "num": clean(div.select_one(".num").get_text()).replace("SERVICES", "").replace("PROMISES", "").replace("CAPABILITIES", "").replace("STEPS", ""),
            "label": clean(div.select_one(".num small").get_text()),
            "text": clean(div.find("p").get_text()),
        })
    promises = []
    for a in home.select(".rows .row.big"):
        promises.append({
            "n": clean(a.select_one(".n").get_text()),
            "title": clean(a.select_one(".t").contents[0]),
            "count": clean(a.select_one(".t small").get_text()),
            "text": clean(a.select_one(".d").contents[0]),
            "services": [clean(s.get_text()) for s in a.select(".d .sub span")],
        })
    lifecycle_steps = []
    for li in dict(pages)["how-we-work.html"].select("ul.steps.two")[0].find_all("li"):
        lifecycle_steps.append({"title": clean(li.find("b").get_text()), "text": clean(li.find("span", class_=lambda c: c != "n").get_text())})
    improvement_steps = []
    for li in dict(pages)["how-we-work.html"].select("ul.steps.two")[1].find_all("li"):
        improvement_steps.append({"title": clean(li.find("b").get_text()), "text": clean(li.find("span", class_=lambda c: c != "n").get_text())})
    qualification_steps = []
    for li in dict(pages)["join-the-network.html"].select("ul.steps.two li"):
        qualification_steps.append({"title": clean(li.find("b").get_text()), "text": clean(li.find("span", class_=lambda c: c != "n").get_text())})
    expert_domains = []
    for li in dict(pages)["join-the-network.html"].select("ul.cat.one li"):
        expert_domains.append(clean(li.get_text()))

    result = {
        "services": services,
        "diagrams": diagrams,
        "capabilities": table_rows,
        "principles": principles,
        "ledger": ledger,
        "promises": promises,
        "lifecycleSteps": lifecycle_steps,
        "improvementSteps": improvement_steps,
        "qualificationSteps": qualification_steps,
        "expertDomains": expert_domains,
    }
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(result, fh, indent=1, ensure_ascii=False)

    # ---- verification summary ----
    print(f"services: {len(services)}")
    for s in services:
        listed = re.search(r"(\d+) services listed", json.dumps(s))
        print(f"  {s['number']} {s['slug']:<26} {s['layer']:<7} groups={len(s['deliver']['groups'])} "
              f"items={s['deliver']['serviceCount']} caps={len(s['deliver']['capabilitiesApplied'])} "
              f"deliv={len(s['receive']['deliverables'])} eng={len(s['receive']['engagement']['steps'])} "
              f"rel={len(s['worksWith']['related'])} next={'Y' if s['next'] else '-'} prev={'Y' if s['prev'] else '-'} "
              f"diagram={s['diagram']} note={'Y' if s['receive']['noteBlock'] else '-'} photo={'Y' if s['receive']['photo'] else '-'}")
    print(f"diagrams: {len(diagrams)}")
    for k, d in sorted(diagrams.items()):
        print(f"  {k:<30} vb={d['viewBox']:<18} pages={len(d['pages'])} compact={d['compact']} bytes={len(d['svg'])}")
    print(f"capabilities rows: {len(table_rows)}  principles: {len(principles)}  ledger: {len(ledger)}  promises: {len(promises)}")
    print(f"lifecycle: {len(lifecycle_steps)}  improvement: {len(improvement_steps)}  qualification: {len(qualification_steps)}  domains: {len(expert_domains)}")


if __name__ == "__main__":
    main()
