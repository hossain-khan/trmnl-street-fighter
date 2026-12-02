#!/usr/bin/env python3
"""Validate street_fighter_characters.json and its local character images.

Checks:
  1. JSON parses and has a non-empty `characters` array.
  2. Every character has an `id` and a `media.character_image_gh_url` property.
  3. Each `character_image_gh_url` points at `<GH_BASE>/assets/characters/<id>.webp` for its own id.
  4. The referenced file exists in assets/characters/.
  5. No orphaned files: every assets/characters/*.webp belongs to exactly one character.

Used by .github/workflows/pages.yml (gate before deploying to GitHub Pages) and
.trmnl.yml CI job. Run locally with: python3 scripts/validate_data.py

Exits 0 when valid, 1 with one line per problem otherwise. No dependencies.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "street_fighter_characters.json"
OUT = ROOT / "assets" / "characters"
GH_BASE = "https://hossain-khan.github.io/trmnl-street-fighter"


def main():
    problems = []
    try:
        data = json.loads(DATA.read_text())
    except (OSError, ValueError) as e:
        print(f"INVALID JSON: {e}")
        return 1

    characters = data.get("characters")
    if not isinstance(characters, list) or not characters:
        print("INVALID: top-level `characters` must be a non-empty array")
        return 1

    seen = set()
    for i, c in enumerate(characters):
        cid = c.get("id")
        if not cid:
            problems.append(f"character[{i}] ({c.get('name', '?')}): missing id")
            continue
        if cid in seen:
            problems.append(f"{cid}: duplicate id")
        seen.add(cid)
        media = c.get("media")
        gh = media.get("character_image_gh_url") if isinstance(media, dict) else None
        if not gh:
            problems.append(f"{cid}: missing media.character_image_gh_url")
            continue
        expected = f"{GH_BASE}/assets/characters/{cid}.webp"
        if gh != expected:
            problems.append(f"{cid}: character_image_gh_url is {gh}, expected {expected}")
        if not (OUT / f"{cid}.webp").is_file():
            problems.append(f"{cid}: missing image file assets/characters/{cid}.webp")

        mainline = c.get("mainline_games")
        ml_count = c.get("mainline_games_count")
        total_count = c.get("total_games_count")
        if not isinstance(mainline, list) or not mainline:
            problems.append(f"{cid}: mainline_games must be a non-empty list")
        elif ml_count != len(mainline):
            problems.append(f"{cid}: mainline_games_count ({ml_count}) != len(mainline_games) ({len(mainline)})")
        if not isinstance(total_count, int) or (isinstance(ml_count, int) and total_count < ml_count):
            problems.append(f"{cid}: total_games_count ({total_count}) must be >= mainline_games_count ({ml_count})")

        if not c.get("debut_game"):
            problems.append(f"{cid}: missing debut_game")
        profile = c.get("profile")
        if not isinstance(profile, dict) or not profile.get("birthplace") or not profile.get("fighting_style"):
            problems.append(f"{cid}: profile missing required birthplace or fighting_style")

    if OUT.is_dir():
        for path in sorted(p for p in OUT.iterdir() if p.is_file() and not p.name.startswith(".")):
            if path.stem not in seen:
                problems.append(f"orphaned image (no character): {path.relative_to(ROOT)}")

    if problems:
        for p in problems:
            print(f"FAIL {p}")
        return 1
    print(f"OK {len(characters)} characters, {len(list(OUT.glob('*.webp')))} images validated")
    return 0


if __name__ == "__main__":
    sys.exit(main())