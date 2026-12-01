#!/usr/bin/env python3
"""Download and normalize character portraits into assets/characters/<id>.webp.

Also writes media.character_image_gh_url into street_fighter_characters.json for every character
that has a local image, pointing at the GitHub Pages copy
(https://hossain-khan.github.io/trmnl-street-fighter/assets/characters/<id>.webp), which is
what src/transform.js prefers when rendering.

Source order per character:
  1. media.source_image_url (or media.character_image_url) from street_fighter_characters.json
  2. Fallback: the page image of the character's wiki page, via the public MediaWiki API of
     streetfighter.fandom.com (https://streetfighter.fandom.com/api.php).

Requests use plain `curl` with its default User-Agent. Sources that refuse the request
(403/503) are reported and skipped; this script does not try to evade blocking.

Every image is fit within MAX_W x MAX_H and stored as lossy WebP (alpha preserved), which is
more than enough for TRMNL OG (800x480) and TRMNL X (1872x1404) portraits.

Requires Pillow (`pip install Pillow`). Idempotent: existing normalized files are kept.

Usage: python3 scripts/fetch_character_images.py
"""
import json
import pathlib
import subprocess
import sys
import tempfile
import time
import urllib.parse

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "street_fighter_characters.json"
OUT = ROOT / "assets" / "characters"
IMAGE_TYPES = {"image/webp", "image/png", "image/jpeg", "image/gif"}
MAX_W, MAX_H = 480, 720
WIKI_API = "https://streetfighter.fandom.com/api.php"
# Base URL where assets/characters/ is published (matches polling_url host in src/settings.yml).
GH_BASE = "https://hossain-khan.github.io/trmnl-street-fighter"


def curl(url, out_path=None, retries=2):
    """Return (http_code, content_type, body_text_or_None)."""
    for attempt in range(retries):
        args = ["curl", "-sL", "-m", "30", "-w", "\n%{http_code} %{content_type}", url]
        if out_path:
            args = ["curl", "-sL", "-m", "30", "-o", str(out_path), "-w", "%{http_code} %{content_type}", url]
        r = subprocess.run(args, capture_output=True, text=True)
        tail = r.stdout.strip().splitlines()[-1] if r.stdout.strip() else ""
        code, _, ctype = tail.partition(" ")
        ctype = ctype.split(";")[0].strip()
        body = None if out_path else r.stdout.rsplit("\n", 1)[0]
        if code == "200" or code in ("403", "404"):
            return code, ctype, body
        time.sleep(2)
    return code, ctype, body


def download_image(url):
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        path = pathlib.Path(tmp.name)
    code, ctype, _ = curl(url, out_path=path)
    if code == "200" and ctype in IMAGE_TYPES:
        return path, code
    path.unlink(missing_ok=True)
    return None, code


def wiki_page_image_url(character):
    """Ask the public MediaWiki API for the character page's lead image."""
    wiki_url = (character.get("media") or {}).get("wiki_url", "")
    title = urllib.parse.unquote(wiki_url.rsplit("/wiki/", 1)[-1]) if "/wiki/" in wiki_url else character["name"]
    query = urllib.parse.urlencode({
        "action": "query", "titles": title, "prop": "pageimages",
        "format": "json", "pithumbsize": MAX_H, "redirects": 1,
    })
    code, _, body = curl(f"{WIKI_API}?{query}")
    if code != "200" or not body:
        return None
    try:
        pages = json.loads(body)["query"]["pages"].values()
    except (ValueError, KeyError):
        return None
    for page in pages:
        thumb = page.get("thumbnail", {}).get("source")
        if thumb:
            return thumb
    return None


def normalize(src_path, dest):
    """Fit within MAX_W x MAX_H and save as WebP. Returns dest."""
    with Image.open(src_path) as im:
        im.load()
        im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") or "transparency" in im.info else im.convert("RGB")
        im.thumbnail((MAX_W, MAX_H), Image.LANCZOS)
        im.save(dest, "WEBP", quality=85, method=6)
    return dest


def normalize_existing(path):
    """Convert non-webp or oversized files in place; leave already-fine webp untouched."""
    with Image.open(path) as im:
        too_big = im.width > MAX_W or im.height > MAX_H
    if path.suffix == ".webp" and not too_big:
        return path
    dest = path.with_suffix(".webp")
    tmp = dest.with_suffix(".tmp.webp")
    normalize(path, tmp)
    if path != dest:
        path.unlink()
    tmp.replace(dest)
    return dest


def main():
    data = json.loads(DATA.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    failed = []
    changed = False
    for c in data["characters"]:
        cid = c["id"]
        media = c.get("media")
        if not isinstance(media, dict):
            media = {}
            c["media"] = media
        existing = sorted(OUT.glob(f"{cid}.*"))
        if existing:
            normalize_existing(existing[0])
        else:
            url = media.get("source_image_url") or media.get("character_image_url", "")
            tmp, code = download_image(url) if url else (None, "no url")
            if tmp is None:
                fallback = wiki_page_image_url(c)
                if fallback:
                    tmp, code = download_image(fallback)
            if tmp is None:
                failed.append((cid, code, url))
                continue
            normalize(tmp, OUT / f"{cid}.webp")
            tmp.unlink(missing_ok=True)
        gh_url = f"{GH_BASE}/assets/characters/{cid}.webp"
        if media.get("character_image_gh_url") != gh_url:
            media["character_image_gh_url"] = gh_url
            changed = True
    if changed:
        DATA.write_text(json.dumps(data, indent=2, ensure_ascii=False))
    have = len(list(OUT.glob("*.webp")))
    print(f"images: {have}/{len(data['characters'])}")
    for cid, code, url in failed:
        print(f"FAILED {cid}: {code} {url}")
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
