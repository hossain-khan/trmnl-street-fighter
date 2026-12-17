---
name: trmnl-layout-audit
description: Run a complete, persistent visual layout audit for the Street Fighter Roster TRMNL plugin repository. Use whenever the user asks to "run the layout audit", "audit layouts", "audit screenshots", "check visual quality", "generate layout audit report", or after finishing/updating any Street Fighter template or test scenario.
license: MIT
metadata:
  version: 1.0.0
  framework_version: v3.4
---

# TRMNL Layout Audit Skill — Street Fighter Roster

Run a thorough, honest, persistent visual audit of every rendered screenshot in `tests/images/` and regenerate `docs/layout-audit/layout-audit-report.html` from `docs/layout-audit/layout-render-assessments.json`.

**Audit-only guardrail:** Do **not** modify `src/*.liquid` templates or fix layout bugs during an audit run unless the user explicitly asks to fix findings (e.g., *"audit and fix"*). Your job is to **discover, render, visually inspect, record, validate, and report**.

---

## Step 1: Read Official References First

Before inspecting screenshots or writing Framework 3.4 fixes, read:
1. `.claude/skills/trmnl/references/agent_prompt.md` — Core TRMNL rules, view dimensions, no custom CSS, no emojis
2. `.claude/skills/trmnl/references/template_guide.md` — TRMNL Framework 3.4 classes, layout patterns, clamping, items, charts
3. `.claude/skills/trmnl/references/framework_v3_guide.md` — Chromatic palette, semantic labels, `TRMNLCharts`, `image--adaptive`
4. `docs/layout-audit/README.md` — Audit rubric, status derivation rules, and schema reference

---

## Step 2: Discover the Target Plugin State

Inspect the repository to derive its actual metadata and test matrix (never copy stale metadata blindly):
- `src/settings.yml` — plugin `name`, `description`, `strategy`, `framework_version`, `custom_fields`
- `src/*.liquid` — `shared.liquid`, `full.liquid`, `half_horizontal.liquid`, `half_vertical.liquid`, `quadrant.liquid`
- `src/transform.js` — active fighter selection, era filter, `story_short`, stat percentages, fallback Ryu profile
- `.trmnlp.yml` — local mock `custom_fields` and `variables`
- `tests/plugin_spec.rb` — authoritative list of scenarios/variations, devices, orientations, views, and palettes
- `docs/layout-audit/layout-render-assessments.json` — verify its `title`, `subtitle`, `variations`, `devices`, `views`, `findings`, and `renderings` match the current `tests/plugin_spec.rb` matrix. Update device/view/variation catalogues whenever tests change.

Current expected matrix (re-verify against `tests/plugin_spec.rb`):
- **Variations:** `empty_no_data`, `minimal_short_values`, `long_unbreakable_text`, `dense_high_volume`, `toggles_disabled`
- **Devices:** `og_png`, `og_bwry`, `v2`, `amazon_kindle_2024`
- **Orientations:** `landscape`, `portrait`
- **Views:** `full`, `half_horizontal`, `half_vertical`, `quadrant`
- **Total:** `5 × 4 × 2 × 4 = 160` renderings

---

## Step 3: Regenerate Screenshots & Contact Sheets

Run the full local pipeline so `tests/images/` is 100% current with `HEAD`:

```bash
./bin/trmnlp lint
./bin/trmnlp test --report report
npm run layout:report
npm run layout:sheets
```

- `npm run layout:report` copies every scenario screenshot into `tests/images/` and rebuilds `tests/LAYOUT_TESTS.md`.
- `npm run layout:sheets` (optional, uses Pillow) tiles all 4 views per `(variation, device, orientation)` into `_build/contact-sheets/` for fast, complete visual review. If Pillow is unavailable, inspect individual PNGs in `tests/images/` directly.

If `street_fighter_characters.json` or `assets/characters/` changed, also run `python3 scripts/validate_data.py`.

---

## Step 4: Visually Inspect Every Rendering Honestly

Use your image/vision reading tool on **every** contact sheet in `_build/contact-sheets/` (or every PNG in `tests/images/`). **Never mark renderings `pass` without visually inspecting them.**

Evaluate each rendering against:
- **Broken (`❌`)**: Horizontal or vertical overflow past the view slot, cut/clipped glyphs, overlapping text (name, labels, stats, moves), blank/unrendered view, missing required content, or missing/placeholder portrait where a character image URL exists.
- **Warning (`⚠️`)**: Functional and overflow-free, but visibly imperfect:
  - Device-prefix scaling mistakes: `sm:` = Kindle, `md:` = TRMNL OG (`screen--md`), `lg:` = TRMNL X (`screen--lg`). There is no `xl:` CSS prefix.
  - Misaligned hero name vs. title bar or unbalanced columns/grids.
  - Custom field toggles ignored by a view (`show_stats=false` leaking POWER/stat gauges, `show_lore=false` leaking Likes/Dislikes/story).
  - Stale archetype/timestamp metadata leaking into empty/fallback states.
  - Premature `...` clamping or title-bar truncation where usable space exists.
  - Poor contrast on 1-bit (`og_png`), 4-bit (`v2`, `amazon_kindle_2024`), or BWRY (`og_bwry`) panels.
  - "<1 GAME"/pluralization or long-name wrapping artifacts that don't clip but read awkwardly.
- **Pass (`✅`)**: Crisp visual hierarchy, proper alignment, readable contrast, intentional clamping only where space is genuinely exhausted, accurate toggles/empty states, and clean portrait rendering on OG, TRMNL X, and Kindle.

> Do not invent warnings for intentional product decisions or test-fixture quirks (e.g., synthetic `Bartholomew-Kuma` stress text, `Ed`/`Chun-Li`/`Zeku` fixture selection, or the built-in Ryu fallback when the roster array is empty). Note those neutrally in `assessment`.

---

## Step 5: Update `docs/layout-audit/layout-render-assessments.json`

Update the JSON source of truth (Schema v1):
- Set `title` (`"Street Fighter Roster — Layout Render Audit"`), `subtitle` (`"5 variations × 4 devices × 2 orientations × 4 views = 160 renderings"` or actual counts), `updated_at` (`YYYY-MM-DD`), and `audited_commit` (`git rev-parse --short HEAD`).
- Ensure `devices`, `views`, and `variations` match `tests/plugin_spec.rb` and `tests/images/`.
- Maintain a concise, **reusable** `findings` catalog where every finding has:
  - `severity`: `"warning"` or `"broken"` only
  - `title`: short visible issue
  - `description`: exact visible symptom and where it appears
  - `fix`: concrete **TRMNL Framework 3.4 + Liquid** fix (no `<style>`, no inline `style="..."` except `.progress-bar .fill`, no emojis) + verification command
- Record one entry in `renderings` for **every** PNG in `tests/images/` with exact status derivation:
  - `issue_ids: []` → `status: "pass"`
  - one or more `"warning"` and no `"broken"` → `status: "warning"`
  - any `"broken"` → `status: "broken"`
- Write a specific, one-line human-readable `assessment` per rendering.

---

## Step 6: Validate & Generate the HTML Report

Run:

```bash
npm run layout:audit
./bin/trmnlp lint
```

`npm run layout:audit` runs `python3 scripts/generate-layout-audit-report.py`, which exits non-zero if any PNG in `tests/images/` is unassessed, any ID is duplicated, any reference is invalid, or any status disagrees with `issue_ids`. Never hand-edit `docs/layout-audit/layout-audit-report.html`.

---

## Step 7: Report Results

Summarize clearly for the user:
- Files created or updated (`docs/layout-audit/layout-render-assessments.json`, `docs/layout-audit/layout-audit-report.html`, refreshed `tests/images/` + `tests/LAYOUT_TESTS.md`)
- Total renderings audited and `✅ pass` / `⚠️ warning` / `❌ broken` counts
- Key findings (new, ongoing, or resolved) with affected counts
- Validation commands run and their results
- Confirm no `src/*.liquid` templates were modified (unless the user explicitly requested fixes)
