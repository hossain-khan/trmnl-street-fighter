# Layout Render Audit System

A persistent, repeatable visual quality audit for every rendered layout screenshot in [`tests/images/`](../../tests/images/) and [`tests/LAYOUT_TESTS.md`](../../tests/LAYOUT_TESTS.md) for the **Street Fighter Roster** TRMNL plugin.

Synced from the [`trmnl-plugin-template`](https://github.com/hossain-khan/trmnl-plugin-template) layout-audit system and tailored to this plugin's 4-device matrix.

## File Map

| File | Role |
|---|---|
| [`layout-render-assessments.json`](layout-render-assessments.json) | **Source of truth** — audit metadata, device/view/variation catalogues, reusable findings with TRMNL Framework 3.4 fixes, and one assessment record per PNG in `tests/images/` |
| [`layout-audit-report.html`](layout-audit-report.html) | **Generated static report** — self-contained HTML with filters, search, variation jump links, findings catalog, and click-to-zoom lightbox. **Do not hand-edit.** |
| [`README.md`](README.md) | This workflow guide, rubric, schema reference, and copy-paste AI reviewer prompt |
| [`scripts/generate-layout-audit-report.py`](../../scripts/generate-layout-audit-report.py) | Python 3 stdlib validator & HTML report generator (`npm run layout:audit`) |
| [`scripts/generate-contact-sheets.py`](../../scripts/generate-contact-sheets.py) | Optional Pillow helper that tiles 4 views per `(variation, device, orientation)` into `_build/contact-sheets/` for fast visual inspection |
| [`.claude/skills/trmnl-layout-audit/SKILL.md`](../../.claude/skills/trmnl-layout-audit/SKILL.md) | Invocable AI agent skill (`/trmnl-layout-audit`) that runs this entire audit workflow end-to-end |

## Current Coverage

- **Matrix**: `5 variations × 4 devices × 2 orientations × 4 views = 160 renderings`
- **Variations**: `empty_no_data`, `minimal_short_values`, `long_unbreakable_text`, `dense_high_volume`, `toggles_disabled` (from [`tests/plugin_spec.rb`](../../tests/plugin_spec.rb))
- **Devices**: `og_png` (TRMNL OG Monochrome, 800×480 / 480×800), `og_bwry` (TRMNL OG Color BWRY, 800×480 / 480×800), `v2` (TRMNL X, 1872×1404 / 1404×1872), `amazon_kindle_2024` (Amazon Kindle 2024, 1400×840 / 840×1400)
- **Views**: `full`, `half_horizontal`, `half_vertical`, `quadrant`
- **Source**: [`tests/LAYOUT_TESTS.md`](../../tests/LAYOUT_TESTS.md) & [`tests/images/`](../../tests/images/)
- **Guarantee**: `scripts/generate-layout-audit-report.py` scans every `tests/images/*.png` on disk and exits non-zero if any screenshot is missing an assessment, has an invalid status, or references an unknown finding.

## Status Rubric

Status is **strictly derived** from `issue_ids` and each finding's `severity` (`"warning"` or `"broken"`):

- **`pass` (✅)**: `issue_ids` is empty (`[]`).
- **`warning` (⚠️)**: `issue_ids` has one or more `"warning"` findings and zero `"broken"` findings.
- **`broken` (❌)**: `issue_ids` contains at least one `"broken"` finding.

### What Counts as `broken`, `warning`, or `pass`

| Status | Criteria for this Plugin |
|---|---|
| **❌ Broken** | Horizontal or vertical overflow past the view slot; cut/clipped glyphs; overlapping name, labels, stat gauges, or moves; blank/unrendered view; missing required character content; broken/missing portrait where `image_url` exists. |
| **⚠️ Warning** | Functional and overflow-free, but visibly imperfect: misaligned hero name vs. title bar, unbalanced columns, custom field toggle (`show_stats=false` or `show_lore=false`) ignored by a view, stale archetype/time metadata leaking into fallback states, premature `...` clamping or title-bar truncation where usable space exists, poor contrast on 1-bit/4-bit/BWRY panels, or awkward long-token wrapping. |
| **✅ Pass** | Clean visual hierarchy, crisp alignment, readable e-ink contrast (1-bit, 4-bit, BWRY), intentional clamping only where space is genuinely exhausted, accurate toggles/fallback states, and clean portrait rendering across OG, TRMNL X, and Kindle. |

> **Note on intentional behavior**: Do not invent a warning for deliberate product decisions or synthetic test fixtures (e.g., `Bartholomew-Kuma` stress text, `Ed`/`Chun-Li`/`Zeku` fixture selection, built-in Ryu fallback when the roster array is empty, or score-bar proportions driven by test data). Record those as neutral observations in `assessment`.

## TRMNL Framework 3.4 Constraints for Fixes

Before proposing any fix in `findings.*.fix` or editing templates in `src/`, **always consult the bundled official references**:
- [`.claude/skills/trmnl/references/agent_prompt.md`](../../.claude/skills/trmnl/references/agent_prompt.md)
- [`.claude/skills/trmnl/references/template_guide.md`](../../.claude/skills/trmnl/references/template_guide.md)
- [`.claude/skills/trmnl/references/framework_v3_guide.md`](../../.claude/skills/trmnl/references/framework_v3_guide.md)

Every recorded fix must respect these hard rules:
1. **No custom CSS, `<style>` blocks, or inline `style="..."`** (sole exception: `style="width: X%"` on `.fill` inside `.progress-bar`).
2. **Framework 3.4 classes and Liquid only — zero emojis** (use semantic labels like `label--success` / `label--warning` / `label--error` or `image--adaptive` monochrome SVGs).
3. **Responsive prefixes & clamping**: Use `sm:`, `md:`, `lg:`, `portrait:`, `md:portrait:`, `lg:portrait:`, `1bit:`, `2bit:`, `4bit:`, plus `data-clamp`, `data-clamp-lg`, `data-clamp-portrait`, `data-clamp-md-portrait`, `data-clamp-lg-portrait`, `data-value-fit`, and `data-fit-value="true"` where appropriate.
4. **Device-prefix rule**:
   - `sm:` targets Kindle (`amazon_kindle_2024`)
   - `md:` targets TRMNL OG (`og_png`, `og_bwry`)
   - `lg:` targets TRMNL X (`v2`)
   - There is no `xl:` CSS prefix. If TRMNL Frame is ever added to the test matrix, note `md:` also targets Frame (`screen--frame` + `screen--md`) and Frame-specific scaling must branch in Liquid on `trmnl.device.model == 'frame'` or `trmnl.device.width`.
5. **Preserve intentional fallback/placeholder behavior** (`has_data` guard, `error_state`, built-in Ryu fallback in `src/transform.js`, `resolved_title` fallback chain).

## AI Agent Workflow (Future Runs)

Run this loop after any template change, new test scenario, or before submitting a PR:

```bash
# 1. Static lint (36 official TRMNL checks)
./bin/trmnlp lint

# 2. Headless browser test suite (generates report/report.json & screenshots)
./bin/trmnlp test --report report

# 3. Copy scenario PNGs into tests/images/ and rebuild tests/LAYOUT_TESTS.md
npm run layout:report

# 4. (Optional, recommended) Build 2x2 contact sheets in _build/contact-sheets/
npm run layout:sheets

# 5. If roster data/portraits changed
python3 scripts/validate_data.py
```

6. **Visually inspect every rendering** across all variations, devices, orientations, and views (via `_build/contact-sheets/*.png` or individual `tests/images/*.png`). Never mark renderings `pass` without inspecting them.
7. **Update [`layout-render-assessments.json`](layout-render-assessments.json)**:
   - Refresh `updated_at` (`YYYY-MM-DD`) and `audited_commit` (`git rev-parse --short HEAD`).
   - Add, update, or remove reusable entries in `findings` (referencing valid Framework 3.4 + Liquid fixes).
   - Update each rendering's `status`, `issue_ids`, and one-line `assessment` (and add entries for any new scenarios/devices/views).
8. **Validate and regenerate the HTML report**:
   ```bash
   npm run layout:audit
   ./bin/trmnlp lint
   ```
9. **Verify locally**: Open `docs/layout-audit/layout-audit-report.html` in a browser and confirm thumbnails, filters, search, reset, and lightbox work cleanly.
10. **Commit together**: Commit `docs/layout-audit/layout-render-assessments.json`, `docs/layout-audit/layout-audit-report.html`, any generator/README updates, and refreshed `tests/images/` + `tests/LAYOUT_TESTS.md`. Include total counts, new/resolved findings, and validation commands in the PR description.

## Invoking the Audit

- **One-step (Agent Skill):** Invoke `/trmnl-layout-audit` (or tell your AI agent *"run the `trmnl-layout-audit` skill"*). The bundled skill at [`.claude/skills/trmnl-layout-audit/SKILL.md`](../../.claude/skills/trmnl-layout-audit/SKILL.md) automatically regenerates screenshots, builds contact sheets, visually inspects every PNG, updates `layout-render-assessments.json`, and runs `npm run layout:audit`.
- **Manual / Copy-Paste fallback:** If your AI harness does not auto-load `.claude/skills/`, regenerate screenshots (`./bin/trmnlp lint && ./bin/trmnlp test --report report && npm run layout:report && npm run layout:sheets`) and paste the **Copy-Paste AI Reviewer Prompt** below into your agent.

## JSON Schema Quick Reference (v1)

```json
{
  "schema_version": 1,
  "title": "Street Fighter Roster — Layout Render Audit",
  "subtitle": "5 variations × 4 devices × 2 orientations × 4 views = 160 renderings",
  "updated_at": "2026-12-16",
  "audited_commit": "abc1234",
  "source_gallery": "tests/LAYOUT_TESTS.md / tests/images/",
  "status_legend": {
    "pass": { "icon": "✅", "label": "Pass", "description": "..." },
    "warning": { "icon": "⚠️", "label": "Warning", "description": "..." },
    "broken": { "icon": "❌", "label": "Broken", "description": "..." }
  },
  "devices": {
    "og_png": { "label": "TRMNL OG (Monochrome)", "dimensions": "800×480 / 480×800 · 1-bit/2-bit gray" }
  },
  "views": {
    "full": { "label": "Full", "dimensions": "Full screen (100% × 100%)" }
  },
  "variations": {
    "minimal_short_values": { "label": "Minimal / short values", "description": "..." }
  },
  "findings": {
    "example-finding-id": {
      "severity": "warning",
      "title": "Example finding title",
      "description": "Exact visible symptom and where it appears.",
      "fix": "Concrete TRMNL Framework 3.4 + Liquid fix + verification command."
    }
  },
  "renderings": [
    {
      "id": "minimal_short_values-og_png-landscape-full",
      "variation": "minimal_short_values",
      "device": "og_png",
      "orientation": "landscape",
      "view": "full",
      "image": "tests/images/minimal_short_values-og_png-landscape-full.png",
      "status": "pass",
      "issue_ids": [],
      "assessment": "Short Ed dossier balances cleanly with crisp labels and intact portrait."
    }
  ]
}
```

## Copy-Paste AI Reviewer Prompt

```text
Perform a thorough visual layout audit of this Street Fighter Roster TRMNL plugin repository.

1. Read the official TRMNL references first:
   - .claude/skills/trmnl/references/agent_prompt.md
   - .claude/skills/trmnl/references/template_guide.md
   - .claude/skills/trmnl/references/framework_v3_guide.md
   - docs/layout-audit/README.md

2. Regenerate and refresh the test screenshots:
   ./bin/trmnlp lint
   ./bin/trmnlp test --report report
   npm run layout:report
   npm run layout:sheets

3. Visually inspect EVERY rendering in tests/images/ (via _build/contact-sheets/*.png or individual PNGs) across all variations (empty_no_data, minimal_short_values, long_unbreakable_text, dense_high_volume, toggles_disabled), devices (og_png, og_bwry, v2, amazon_kindle_2024), orientations (landscape, portrait), and views (full, half_horizontal, half_vertical, quadrant). Do not mark renderings pass without inspecting them.

4. Judge each rendering for:
   - overflow, clipped glyphs, overlapping text, blank output (broken)
   - macro/micro layout balance across OG (1-bit and BWRY), TRMNL X (4-bit), and Kindle (sm: prefix)
   - premature ... truncation where vertical/horizontal space exists
   - hero-name alignment, portrait reflow, custom-field toggle accuracy (show_stats, show_lore), empty/fallback-state metadata leaks, and e-ink contrast

5. Update docs/layout-audit/layout-render-assessments.json:
   - update updated_at and audited_commit
   - maintain reusable findings with concrete Framework 3.4 + Liquid fixes (no custom CSS, no inline styles, no emojis)
   - update status, issue_ids, and per-rendering assessment for all PNGs

6. Validate and regenerate the HTML report:
   npm run layout:audit
   ./bin/trmnlp lint

7. Do NOT modify src/*.liquid templates unless explicitly asked. Report total renderings, pass/warning/broken counts, new/resolved findings, and the validation commands you ran.
```
