# Street Fighter Character Roster for TRMNL

A custom plugin and publishable recipe for [TRMNL](https://trmnl.com) ePaper displays that showcases characters from Capcom's **Street Fighter** franchise.

Powered by **[TRMNL Framework 3.4](https://trmnl.com/framework/docs/3.4)**, **[`trmnlp`](https://github.com/usetrmnl/trmnlp)** local preview & headless browser testing, and **[`trmnl-agent-skills`](https://github.com/usetrmnl/trmnl-agent-skills)** for autonomous AI coding agents.

![Street Fighter Full Layout Preview](assets/demo/preview-full.png)

---

## 🕹 Features

- **82 Unique Fighters**: Comprehensive dataset covering all 7 mainline eras (`Street Fighter`, `SF II`, `SF Alpha`, `SF III`, `SF IV`, `SF V`, `SF 6`) plus crossover/origin appearances.
- **Interactive Web Roster**: Hosted on [GitHub Pages](https://hossain-khan.github.io/trmnl-street-fighter/) (`web/`) with search, era/archetype filtering, light/dark mode, and full character dossiers.
- **Arcade Dossier Styling**: Bold fighter names, monikers, origin tags, and archetype badges (`SHOTO`, `GRAPPLER`, `ZONER`, `RUSHDOWN`, `BRAWLER`, `NINJA`).
- **E-Ink Dithered Character Art**: High-contrast character portraits utilizing the native TRMNL Framework `image-dither` engine.
- **Fighter Attribute Gauges**: Framework `.progress-bar` gauges for Power, Speed, Technique, and Range.
- **Signature Special Moves & Super Arts**: Displays classic moves (e.g., Hadoken, Shoryuken, Tatsumaki Senpukyaku, Shin Shoryuken).
- **Daily Rotation or Custom Fighter**: Cycle fighters deterministically each day, randomize on every refresh, or lock in your favorite main.
- **Era Filtering**: Filter characters by era (Street Fighter 6, SF V, SF IV, SF II, or All Games).
- **All 4 TRMNL Views Supported**: Proportioned across Full, Half Horizontal, Half Vertical, and Quadrant viewports on TRMNL OG (`800×480`), TRMNL BWRY (`color-4bwry`), TRMNL X (`1872×1404` landscape & `1404×1872` portrait), and Kindle (`amazon_kindle_2024`).

---

## 🎨 Layout Previews

### TRMNL OG (800×480, 1-bit)

| Full View (800×480) | Half Horizontal View (800×240) |
|---|---|
| ![TRMNL OG Full View](assets/demo/preview-full.png) | ![TRMNL OG Half Horizontal View](assets/demo/preview-half-horizontal.png) |
| **Half Vertical View (400×480)** | **Quadrant View (400×240)** |
| ![TRMNL OG Half Vertical View](assets/demo/preview-half-vertical.png) | ![TRMNL OG Quadrant View](assets/demo/preview-quadrant.png) |

### TRMNL X Landscape (1872×1404, 4-bit Grayscale)

| Full View (1872×1404) | Half Horizontal View |
|---|---|
| ![TRMNL X Full View](assets/demo/preview-x-full.png) | ![TRMNL X Half Horizontal View](assets/demo/preview-x-half-horizontal.png) |
| **Half Vertical View** | **Quadrant View** |
| ![TRMNL X Half Vertical View](assets/demo/preview-x-half-vertical.png) | ![TRMNL X Quadrant View](assets/demo/preview-x-quadrant.png) |

### TRMNL X Portrait (1404×1872, 4-bit Grayscale)

| Full View (1404×1872) | Half Horizontal View |
|---|---|
| ![TRMNL X Portrait Full View](assets/demo/preview-x-portrait-full.png) | ![TRMNL X Portrait Half Horizontal View](assets/demo/preview-x-portrait-half-horizontal.png) |
| **Half Vertical View** | **Quadrant View** |
| ![TRMNL X Portrait Half Vertical View](assets/demo/preview-x-portrait-half-vertical.png) | ![TRMNL X Portrait Quadrant View](assets/demo/preview-x-portrait-quadrant.png) |

### Sample Character — Chun-Li (TRMNL OG & TRMNL X)

| TRMNL OG Full (800×480) | TRMNL X Full (1872×1404) |
|---|---|
| ![Chun-Li TRMNL OG Full](assets/demo/chun-li-full.png) | ![Chun-Li TRMNL X Full](assets/demo/chun-li-x-full.png) |
| **TRMNL OG Half Horizontal (800×240)** | **TRMNL OG Half Vertical (400×480)** |
| ![Chun-Li Half Horizontal](assets/demo/chun-li-half-horizontal.png) | ![Chun-Li Half Vertical](assets/demo/chun-li-half-vertical.png) |

### Sample Character — Kimberly Jackson (TRMNL OG & TRMNL X)

| TRMNL OG Full (800×480) | TRMNL X Full (1872×1404) |
|---|---|
| ![Kimberly Jackson TRMNL OG Full](assets/demo/kimberly-jackson-full.png) | ![Kimberly Jackson TRMNL X Full](assets/demo/kimberly-jackson-x-full.png) |
| **TRMNL OG Half Horizontal (800×240)** | **TRMNL OG Half Vertical (400×480)** |
| ![Kimberly Jackson Half Horizontal](assets/demo/kimberly-jackson-half-horizontal.png) | ![Kimberly Jackson Half Vertical](assets/demo/kimberly-jackson-half-vertical.png) |

---

## 📁 Project Structure

```text
trmnl-street-fighter/
├── street_fighter_characters.json     # Complete 82-character dataset (mainline + crossovers)
├── src/
│   ├── settings.yml                  # Plugin configuration, polling settings & custom_fields
│   ├── transform.js                  # Payload transform (daily rotation, era filter, fighter pick)
│   ├── shared.liquid                 # Shared variables, arcade title bar SVG, progress bars, error states
│   ├── full.liquid                   # Full screen layout (2-column arcade dossier)
│   ├── half_horizontal.liquid        # Half horizontal view (wide matchup banner)
│   ├── half_vertical.liquid          # Half vertical view (trading card stack)
│   └── quadrant.liquid               # Quadrant view (challenger mini-badge)
├── web/                              # Static GitHub Pages roster showcase (index.html, styles.css, app.js)
├── docs/
│   └── layout-audit/
│       ├── layout-render-assessments.json  # JSON source of truth for per-screenshot visual audit & findings
│       ├── layout-audit-report.html        # Generated self-contained HTML audit report (do not hand-edit)
│       └── README.md                       # Audit rubric, workflow, schema & copy-paste AI reviewer prompt
├── scripts/
│   ├── fetch_character_images.py     # Download & normalize character portraits to 480x720 WebP
│   ├── validate_data.py              # Validate JSON schema, mainline counts, and character images
│   ├── generate-layout-tests-md.js   # Generate tests/LAYOUT_TESTS.md gallery from report/report.json
│   ├── generate-layout-audit-report.py  # Validate layout-render-assessments.json & generate HTML report
│   └── generate-contact-sheets.py    # Optional Pillow helper to tile 4 views into _build/contact-sheets/
├── tests/
│   ├── plugin_spec.rb                # Headless browser RSpec suite (publishable recipe + stress matrix)
│   ├── LAYOUT_TESTS.md               # Auto-generated visual test matrix across 4 devices × 2 orientations
│   └── images/                       # Scenario screenshots referenced by LAYOUT_TESTS.md
├── assets/
│   ├── icon.svg / icon.png           # 512x512 app icons (TRMNL publishing & Pages favicon)
│   ├── CHARACTERS.md                 # Guide for adding/updating character portraits
│   ├── characters/                   # 82 normalized character .webp portraits
│   └── demo/                         # Rendered preview screenshots & sample payload
├── .trmnlp.yml                       # Local preview configuration & mock variables
└── bin/
    └── trmnlp                        # Official TRMNL CLI wrapper
```

---

## 🚀 Quick Start & Local Preview

### Prerequisites
- **Docker** (recommended — zero setup needed via [`bin/trmnlp`](bin/trmnlp)) **or** Ruby 4.0+ (`gem install trmnl_preview`).

### 1. Start Local Preview Server
```bash
./bin/trmnlp serve
# Open http://localhost:4567 to preview all 4 layouts live in your browser
```

### 2. Run Static Linter
```bash
./bin/trmnlp lint
```
Validates YAML schema, Liquid syntax, and TRMNL Framework 3.4 design rules (zero inline styles, zero emojis, 1-bit text colors).

### 3. Run Headless Browser & Stress-Test Suite
```bash
./bin/trmnlp test --report report
npm run layout:report   # Optional: regenerate tests/LAYOUT_TESTS.md & tests/images/
```
Renders all viewports across all devices (`og_png`, `og_bwry`, `v2`, `amazon_kindle_2024`, portrait & landscape, dark mode, API errors, and data-variation stress cases) to verify zero overflow or clipped text.

### 4. Build Static HTML and PNG Previews
```bash
./bin/trmnlp build --png    # TRMNL OG (800x480, 1-bit)
npm run build:color         # TRMNL Color (color-4bwry)
```
Renders static HTML and PNG snapshots into `_build/`.

### 5. Persistent Visual Layout Audit (`docs/layout-audit/`)
Invoke the bundled **[`trmnl-layout-audit`](.claude/skills/trmnl-layout-audit/SKILL.md)** skill (e.g. `/trmnl-layout-audit` or *"run the layout audit"*), or run the audit loop documented in [`docs/layout-audit/README.md`](docs/layout-audit/README.md):

```bash
npm run layout:report    # Refresh tests/images/ and tests/LAYOUT_TESTS.md
npm run layout:sheets    # Optional: tile 4 views per device/orientation into _build/contact-sheets/
npm run layout:audit     # Validate 100% coverage in layout-render-assessments.json & regenerate HTML report
```

- Visually inspect every rendering in `tests/images/` — never mark renderings `pass` without looking.
- Record reusable findings with Framework 3.4-valid fixes in [`docs/layout-audit/layout-render-assessments.json`](docs/layout-audit/layout-render-assessments.json) and view the generated [`docs/layout-audit/layout-audit-report.html`](docs/layout-audit/layout-audit-report.html).

### 6. Validate Roster Data & Character Images
```bash
python3 scripts/validate_data.py
```
Verifies `street_fighter_characters.json` schema, `mainline_games_count` consistency, and that all 82 character `.webp` portraits exist in [`assets/characters/`](assets/characters/) (see [`assets/CHARACTERS.md`](assets/CHARACTERS.md)).

---

## ⚙️ Configuration & Custom Fields

Configured in [`src/settings.yml`](src/settings.yml):

| Field Key | Type | Description | Default |
|---|---|---|---|
| `mode` | `select` | Rotation mode (`Daily Fighter`, `Random Each Refresh`, `Specific Character`) | `daily_fighter` |
| `character` | `string` | Specific fighter name or ID (e.g. `Ryu`, `Chun-Li`, `Akuma`, `Luke`, `Ken`, `Juri`) | Blank (Auto) |
| `game_era` | `select` | Era filter (`All Games`, `Street Fighter 6`, `Street Fighter V`, `Street Fighter IV`, `Street Fighter II`) | `all_games` |
| `show_stats` | `boolean` | Display Power, Speed, Technique, and Range attribute gauges | `true` |
| `show_lore` | `boolean` | Display character backstory and profile details | `true` |
| `custom_title` | `string` | Custom title for display in the title bar | `Street Fighter` |

---

## 📜 License

MIT License. See [LICENSE](LICENSE) for details.
Street Fighter character names, likenesses, and trivia are © Capcom Co., Ltd.
