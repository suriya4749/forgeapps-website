#!/usr/bin/env python3
"""
Add a new app to the Forge Apps website.

Usage (run from anywhere; the site root is found from this script's location):
    python3 _tools/new_app.py noctyl "Noctyl" "Dark, minimal icons and useful widgets."
    python3 _tools/new_app.py demo "Demo" "One line." --root /path/to/copy-of-site

What it does:
  1. Copies _template/ to a new folder named after the slug (e.g. noctyl/),
     filling in the app name, slug and tagline (HTML-escaped).
  2. Adds the app first in the "apps" list of assets/apps.js. That file is
     `window.FORGE = { ...JSON... };`, so the entry is written as JSON and the
     result is parsed again before anything is saved.
  3. Adds the new pages to sitemap.xml (skipping any URL already listed).

Nothing is written unless every check passes, and if a step fails part-way the
earlier steps are rolled back, so a failed run never leaves a half-made app.

The new app's pages will be:
  https://forgeapps.in/<slug>/
  https://forgeapps.in/<slug>/privacy/
  https://forgeapps.in/<slug>/terms/
  https://forgeapps.in/<slug>/delete-account/
"""
import argparse
import html
import json
import os
import re
import shutil
import sys

DEFAULT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ["", "privacy/", "terms/", "delete-account/"]
# Folder names that already mean something on the site (or in the repo).
RESERVED = {
    "assets", "admin", "apps", "about", "contact", "ecosystem", "insights", "updates",
    "reviews", "privacy", "products", "docs", "node_modules", "git", "github",
}
APPS_KEY = re.compile(r'"apps"\s*:\s*\[')
FORGE_ASSIGN = re.compile(r"window\.FORGE\s*=\s*")


class UserError(Exception):
    """A problem the person running the script can fix; shown without a traceback."""


def parse_forge(js):
    """Return the FORGE object from apps.js text, or raise UserError."""
    m = FORGE_ASSIGN.search(js)
    if not m:
        raise UserError("assets/apps.js does not contain `window.FORGE = {...}`. Keep it as JSON (see CLAUDE.md).")
    try:
        data, _ = json.JSONDecoder().raw_decode(js[m.end():])
    except ValueError as e:
        raise UserError(f"assets/apps.js is not valid JSON-compatible JavaScript: {e}")
    if not isinstance(data, dict) or not isinstance(data.get("apps"), list):
        raise UserError('assets/apps.js has no "apps" list.')
    return data


def build_entry(slug, name, tagline):
    return {
        "slug": slug,
        "name": name,
        "kind": "[What kind of app]",
        "tagline": tagline,
        "points": ["[Feature 1]", "[Feature 2]", "[Feature 3]"],
        "platform": "Android",
        "stage": "build",
        "stageNote": "Being built right now",
        "icon": f"{slug}/icon.svg",
        "playUrl": "",
        # replace with the app's own logo colours
        "colors": {
            "bg": "#1C1F26", "bg2": "#111318", "accent": "#FF6A2B", "accent2": "#FFB547",
            "soft": "#2A2E37", "text": "#F5F3EF", "btnBg": "#FF6A2B", "btnText": "#111318",
        },
        "category": "application",
    }


def insert_entry(js, entry):
    """Insert the JSON entry first in the apps list, keeping the file's 2-space JSON layout."""
    m = APPS_KEY.search(js)
    if not m:
        raise UserError('Could not find `"apps": [` in assets/apps.js.')
    body = json.dumps(entry, indent=2, ensure_ascii=False)
    body = "\n".join("    " + line for line in body.splitlines())
    rest = js[m.end():]
    sep = "," if not re.match(r"\s*\]", rest) else ""  # empty list: no trailing comma
    return js[:m.end()] + "\n" + body + sep + rest


def add_sitemap_urls(xml, slug):
    new = []
    for p in PAGES:
        loc = f"https://forgeapps.in/{slug}/{p}"
        if f"<loc>{loc}</loc>" not in xml:
            new.append(f"  <url><loc>{loc}</loc></url>\n")
    if not new:
        return xml
    if "</urlset>" not in xml:
        raise UserError("sitemap.xml has no closing </urlset>.")
    return xml.replace("</urlset>", "".join(new) + "</urlset>", 1)


def fill_placeholders(dest, name, slug, tagline):
    esc = lambda s: html.escape(s, quote=True)
    for folder, _, files in os.walk(dest):
        for f in files:
            if f.endswith((".html", ".svg")):
                p = os.path.join(folder, f)
                with open(p, encoding="utf-8") as fh:
                    s = fh.read()
                s = s.replace("{{NAME}}", esc(name)).replace("{{SLUG}}", slug).replace("{{TAGLINE}}", esc(tagline))
                with open(p, "w", encoding="utf-8") as fh:
                    fh.write(s)


def write_text(path, text):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="") as fh:
        fh.write(text)
    os.replace(tmp, path)


def add_app(root, slug, name, tagline):
    """Create the app under `root`. Raises UserError on any problem, leaving `root` unchanged."""
    slug = slug.strip().lower()
    name, tagline = name.strip(), tagline.strip()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", slug) or slug.endswith("-") or "--" in slug:
        raise UserError("The slug must be lowercase letters, numbers and single dashes, e.g. my-app")
    if slug in RESERVED or slug.startswith("_"):
        raise UserError(f"'{slug}' is reserved for the site itself. Pick another slug.")
    if not name or not tagline:
        raise UserError("Give the app a name and a one-line tagline.")
    if "\n" in name + tagline:
        raise UserError("Name and tagline must be a single line.")

    template = os.path.join(root, "_template")
    apps_js = os.path.join(root, "assets", "apps.js")
    sitemap = os.path.join(root, "sitemap.xml")
    dest = os.path.join(root, slug)
    for needed in (template, apps_js):
        if not os.path.exists(needed):
            raise UserError(f"Missing {os.path.relpath(needed, root)}. Is --root the website folder?")
    if os.path.exists(dest):
        raise UserError(f"A folder called '{slug}' already exists. Pick another slug or delete that folder first.")

    with open(apps_js, encoding="utf-8") as fh:
        old_js = fh.read()
    data = parse_forge(old_js)
    if any(a.get("slug") == slug for a in data["apps"]):
        raise UserError(f"assets/apps.js already has an app with the slug '{slug}'.")

    # Build and verify everything in memory first.
    new_js = insert_entry(old_js, build_entry(slug, name, tagline))
    check = parse_forge(new_js)
    if [a["slug"] for a in check["apps"]].count(slug) != 1 or len(check["apps"]) != len(data["apps"]) + 1:
        raise UserError("Internal check failed: the updated apps.js did not parse as expected. Nothing was written.")
    old_xml = new_xml = None
    if os.path.exists(sitemap):
        with open(sitemap, encoding="utf-8") as fh:
            old_xml = fh.read()
        new_xml = add_sitemap_urls(old_xml, slug)

    # Write, rolling back on any failure.
    try:
        shutil.copytree(template, dest)
        fill_placeholders(dest, name, slug, tagline)
        write_text(apps_js, new_js)
        if new_xml is not None and new_xml != old_xml:
            write_text(sitemap, new_xml)
    except Exception as e:
        shutil.rmtree(dest, ignore_errors=True)
        write_text(apps_js, old_js)
        if old_xml is not None:
            write_text(sitemap, old_xml)
        raise UserError(f"Could not create the app ({e}). Everything was rolled back.")


def main(argv=None):
    ap = argparse.ArgumentParser(description="Add a new app to the Forge Apps website.")
    ap.add_argument("slug")
    ap.add_argument("name")
    ap.add_argument("tagline")
    ap.add_argument("--root", default=DEFAULT_ROOT, help="website folder (default: the folder this script lives in)")
    args = ap.parse_args(argv)
    try:
        add_app(os.path.abspath(args.root), args.slug, args.name, args.tagline)
    except UserError as e:
        sys.exit(f"Error: {e}")
    slug = args.slug.strip().lower()
    print(f"Done. New pages are in {slug}/")
    print(f"Next: replace {slug}/icon.svg with the real icon, set its colours and [bracketed] text in assets/apps.js,")
    print("then commit and push. The site updates in a minute or two.")


if __name__ == "__main__":
    main()
