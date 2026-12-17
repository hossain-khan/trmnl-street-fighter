# TRMNL Agent Skills & Autonomous Local Workflow

This repository integrates **[`usetrmnl/trmnl-agent-skills`](https://github.com/usetrmnl/trmnl-agent-skills)** and **[`usetrmnl/trmnlp`](https://github.com/usetrmnl/trmnlp)** (`v0.35+`) so AI coding agents (Claude Code, GitHub Copilot, OpenAI Codex, Gemini CLI, Cursor, OpenCode, Antigravity) can build, lint, render, screenshot, and test TRMNL plugins autonomously.

## 1. Read First — Official TRMNL Production References

**Always read these references before writing or modifying markup, proposing layout fixes, or auditing screenshots.** The bundled references in `.claude/skills/trmnl/references/` are **verbatim copies** of the prompts TRMNL's own production AI assistant and MCP server use:

| # | Reference | What it covers |
|---|---|---|
| 1 | [`.claude/skills/trmnl/SKILL.md`](.claude/skills/trmnl/SKILL.md) | Complete TRMNL skill overview, MCP server setup (`https://trmnl.com/mcp`), and tool name mapping |
| 2 | [`.claude/skills/trmnl/references/agent_prompt.md`](.claude/skills/trmnl/references/agent_prompt.md) | Core rules: data-first hard gate, mandatory workflows, view dimensions (`800×480`, `800×240`, `400×480`, `400×240`), layout system, image dithering, no-custom-styles, no-emojis, common mistakes |
| 3 | [`.claude/skills/trmnl/references/template_guide.md`](.claude/skills/trmnl/references/template_guide.md) | Complete TRMNL Framework 3.4 design system reference — every framework class, layout pattern, chart code, item component, and custom-fields YAML schema |
| 4 | [`.claude/skills/trmnl/references/framework_v3_guide.md`](.claude/skills/trmnl/references/framework_v3_guide.md) | Framework v3 supplement: chromatic palette (`text--red`, `bg--blue`, etc.), CSS variables, label variants, `TRMNLCharts`, `TRMNLMaps`, `image--adaptive`, and v3 migration patterns |
| 5 | [`.claude/skills/trmnl-layout-audit/SKILL.md`](.claude/skills/trmnl-layout-audit/SKILL.md) | Invocable `trmnl-layout-audit` skill — automates screenshot regeneration, contact sheets, visual inspection, JSON assessment updates, and HTML report generation |

## 2. Project Layout

```text
trmnl-street-fighter/
├── street_fighter_characters.json   # 82-character dataset (mainline + crossovers)
├── .trmnlp.yml                      # Local dev config, mock custom_fields & sample merge variables
├── bin/trmnlp                       # Official CLI wrapper (local `trmnl_preview` gem or `trmnl/trmnlp` Docker image)
├── src/
│   ├── settings.yml                 # Plugin configuration, framework_version, polling settings & custom_fields
│   ├── shared.liquid                # Shared Liquid variables, inline SVG icon, progress_bar, title_bar & error_state
│   ├── full.liquid                  # Full screen view (800×480 OG / 1872×1404 X)
│   ├── half_horizontal.liquid       # Half horizontal view (800×240)
│   ├── half_vertical.liquid         # Half vertical view (400×480)
│   ├── quadrant.liquid              # Quadrant view (400×240)
│   └── transform.js                 # JavaScript serverless transform (era filter, daily/random/pick, story_short)
├── docs/
│   └── layout-audit/
│       ├── layout-render-assessments.json  # JSON source of truth for per-screenshot visual audit & findings
│       ├── layout-audit-report.html        # Generated self-contained HTML audit report (do not hand-edit)
│       └── README.md                       # Audit rubric, workflow, schema & copy-paste AI reviewer prompt
├── web/                             # Static GitHub Pages roster showcase (index.html, styles.css, app.js)
├── scripts/
│   ├── fetch_character_images.py    # Download & normalize portraits to 480x720 WebP
│   ├── validate_data.py             # Validate JSON schema, mainline counts & character images
│   ├── generate-layout-tests-md.js  # Generate tests/LAYOUT_TESTS.md gallery from report/report.json
│   ├── generate-layout-audit-report.py  # Validate layout-render-assessments.json & generate HTML report
│   └── generate-contact-sheets.py   # Optional Pillow helper to tile 4 views into _build/contact-sheets/
├── tests/
│   ├── plugin_spec.rb               # RSpec headless browser tests (publishable recipe + 4-device stress matrix)
│   ├── LAYOUT_TESTS.md              # Auto-generated visual matrix (og_png, og_bwry, v2, amazon_kindle_2024)
│   └── images/                      # Scenario screenshots referenced by LAYOUT_TESTS.md
└── assets/
    ├── icon.svg / icon.png          # 512x512 app icons (TRMNL publishing & Pages favicon)
    ├── CHARACTERS.md                # Guide for adding/updating character portraits
    ├── characters/                  # 82 normalized character .webp portraits
    └── demo/                        # Rendered preview screenshots & sample payload
```

## 3. Autonomous Agent Verification Workflow (`./bin/trmnlp`)

Whenever you create or modify files in `src/` or `.trmnlp.yml`, **always** run the local verification loop before finishing:

### Step 1: Static Linter (`trmnlp lint`)
```bash
./bin/trmnlp lint --format json
```
Runs all 36 official TRMNL lint checks against `src/settings.yml`, custom field definitions, Liquid filters/syntax, Framework 3.4 classes/prefixes, and upload size limits (`<= 100 KB`). Fix all reported issues before proceeding.

### Step 2: Headless Browser & Publishable Recipe Tests (`trmnlp test`)
```bash
./bin/trmnlp test --report report
npm run layout:report   # Refresh tests/LAYOUT_TESTS.md & tests/images/ when layout/tests change
```
Renders all 4 layouts (`full`, `half_horizontal`, `half_vertical`, `quadrant`) in headless Firefox via Selenium WebDriver, runs `tests/plugin_spec.rb` (`it_behaves_like 'a publishable recipe'` + 4-device data-variation stress matrix across `og_png`, `og_bwry`, `v2`, and `amazon_kindle_2024` in `landscape` & `portrait` with `have_no_overflow`, `have_no_problems`, `have_no_cut_text`, `have_ink`), and writes:
- `report/index.html` and `report/report.json`
- `report/og-vs-x.png` and `report/og-vs-x-<view>.png` (side-by-side OG vs. TRMNL X scaling comparisons)

If you modified `street_fighter_characters.json` or `assets/characters/`, also run:
```bash
python3 scripts/validate_data.py
```

### Step 3: Build Screenshots & Visually Inspect (`trmnlp build --png`)
Always generate preview PNGs for **both** TRMNL OG (`800×480`, 1-bit) and TRMNL X (`1872×1404`, 4-bit grayscale), plus color ePaper when checking palette behavior:
```bash
# 1. TRMNL OG (800×480, 1-bit)
./bin/trmnlp build --png

# 2. TRMNL Color (color-4bwry)
npm run build:color

# 3. TRMNL X (1872×1404, 4-bit grayscale) and X Portrait (1404×1872)
./bin/trmnlp build --png --width 1872 --height 1404 --color-depth 4
./bin/trmnlp build --png --width 1404 --height 1872 --color-depth 4
```
Generates `_build/full.png`, `_build/half_horizontal.png`, `_build/half_vertical.png`, and `_build/quadrant.png` (plus `.html` files). You can also pass `--palette <id>` (e.g. `color-4bwry`, `color-6a`, `gray-4`) to test color panels. Keep committed preview assets in `assets/demo/` (`preview-*.png` for OG and `preview-x-*.png` for TRMNL X) up to date when layout templates change. Open and inspect both `_build/*.png` and `report/og-vs-x*.png` using your vision/file-reading tool to verify:
- Zero text clipping, overlap, or overflow across all 4 view sizes and both OG & TRMNL X
- Proper visual hierarchy, scaling (`md:` / `lg:` steps), and whitespace balance
- No missing images or broken icons (remember: **no emojis** and **no custom CSS/inline `style="..."` attributes**)

### Step 4: Persistent Visual Layout Audit (`docs/layout-audit/`)

Invoke the bundled **[`trmnl-layout-audit`](.claude/skills/trmnl-layout-audit/SKILL.md)** skill (e.g. `/trmnl-layout-audit` or *"run the layout audit"*), or run the persistent visual audit loop documented in [`docs/layout-audit/README.md`](docs/layout-audit/README.md):

```bash
npm run layout:report    # Refresh tests/images/ and tests/LAYOUT_TESTS.md
npm run layout:sheets    # Optional: tile 4 views per device/orientation into _build/contact-sheets/
npm run layout:audit     # Validate 100% coverage in layout-render-assessments.json & regenerate HTML report
```

- Visually inspect **every** rendering in `tests/images/` (via `_build/contact-sheets/*.png` or individual PNGs) — never mark renderings `pass` without looking.
- Record reusable findings in `docs/layout-audit/layout-render-assessments.json` with concrete Framework 3.4 + Liquid fixes verified against `.claude/skills/trmnl/references/`.
- Re-run `npm run layout:audit` (exits non-zero if any PNG in `tests/images/` is unassessed or any status mismatches its `issue_ids`) and commit the JSON + generated HTML report together.

## 4. Non-Negotiable TRMNL Framework 3.4 Rules

1. **NO Custom CSS or Inline Styles**: Never use `<style>` blocks or inline `style="..."` attributes (only exception: `style="width: X%"` on `.fill` inside `.progress-bar` — official Framework 3.4 Progress Bar API).
2. **NO Emojis**: Emojis render as blank tofu boxes on e-ink hardware. Use text labels, semantic badges (`label--primary`, `label--success`, `label--warning`, `label--error`), or monochromatic SVGs with `image--adaptive`.
3. **NO `<div class="view">` Wrapper in View Templates**: TRMNL's host layout provides `.screen` and `.view` automatically. Each view template (`src/full.liquid`, etc.) must start directly with `<div class="layout ...">`, followed by `<div class="title_bar">` as a sibling (never nested inside `.layout`).
4. **Valid Framework Classes & Prefixes**: Verify element sizes at [Element Sizes](https://trmnl.com/framework/docs/3.4/element_sizes) (`title`/`label` stop at `xxlarge`; `description` starts at `base`; no `medium` size; no negative spacing like `-mt--2`; use `1bit:text--black` on descriptions; use `lg:title--base`, not `lg:title`; pair `data-value-fit="true"` on non-numeric text with `data-value-fit-max-height="<px>"` and `w--full w--max-full w--min-0` on flex/grid containers).
5. **Form Builder & Recipe Hygiene**: Use plural `trmnl.plugin_settings.custom_fields_values` (never `custom_field_values`), write select label/value pairs as unquoted YAML mappings (`- Label: value`), use `boolean` instead of Yes/No `select`, use `lat_lon` for coordinates, use built-in `qr_code` Liquid filter instead of external QR services, and include a non-Discord author contact in `author_bio`.
6. **Data-First & Graceful Empty States**: Always guard against missing/empty data and display a clean fallback card when unconfigured.
