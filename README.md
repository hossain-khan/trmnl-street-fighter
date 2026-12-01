# Street Fighter Character Roster for TRMNL

A custom plugin and publishable recipe for [TRMNL](https://trmnl.com) ePaper displays that showcases characters from Capcom's **Street Fighter** franchise.

Powered by **[TRMNL Framework 3.4](https://trmnl.com/framework/docs/3.4)**, **[`trmnlp`](https://github.com/usetrmnl/trmnlp)** local preview & headless browser testing, and **[`trmnl-agent-skills`](https://github.com/usetrmnl/trmnl-agent-skills)** for autonomous AI coding agents.

![Street Fighter Full Layout Preview](assets/demo/preview-full.png)

---

## 🕹 Features

- **82 Unique Fighters**: Comprehensive dataset covering Street Fighter II, Street Fighter IV, Street Fighter V, and Street Fighter 6.
- **Arcade Dossier Styling**: Bold fighter names, monikers, origin tags, and archetype badges (`SHOTO`, `GRAPPLER`, `ZONER`, `RUSHDOWN`, `BRAWLER`, `NINJA`).
- **E-Ink Dithered Character Art**: High-contrast character portraits utilizing the native TRMNL Framework `image-dither` engine.
- **Fighter Attribute Gauges**: Framework `.progress-bar` gauges for Power, Speed, Technique, and Range.
- **Signature Special Moves & Super Arts**: Displays classic moves (e.g., Hadoken, Shoryuken, Tatsumaki Senpukyaku, Shin Shoryuken).
- **Daily Rotation or Custom Fighter**: Cycle fighters deterministically each day, randomize on every refresh, or lock in your favorite main.
- **Era Filtering**: Filter characters by era (Street Fighter 6, SF V, SF IV, SF II, or All Games).
- **All 4 TRMNL Views Supported**: Perfectly proportioned across Full, Half Horizontal, Half Vertical, and Quadrant viewports on both standard TRMNL (OG 800×480) and TRMNL X (1040×780).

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
├── street_fighter_characters.json     # Complete 82-character dataset
├── src/
│   ├── settings.yml                  # Plugin configuration, polling settings & custom_fields
│   ├── transform.js                  # Payload transform (daily rotation, era filter, fighter pick)
│   ├── shared.liquid                 # Shared variables, arcade title bar SVG, error states
│   ├── full.liquid                   # Full screen layout (2-column arcade dossier)
│   ├── half_horizontal.liquid        # Half horizontal view (wide matchup banner)
│   ├── half_vertical.liquid          # Half vertical view (trading card stack)
│   └── quadrant.liquid               # Quadrant view (challenger mini-badge)
├── .trmnlp.yml                       # Local preview configuration & mock variables
├── tests/
│   └── plugin_spec.rb                # Headless browser RSpec test suite (`publishable recipe`)
├── assets/
│   └── demo/                         # Rendered preview screenshots & sample payload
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

### 3. Run Headless Browser & Overflow Test Suite
```bash
./bin/trmnlp test --report report
```
Renders all viewports across all devices (OG, X/v2, portrait, landscape, dark mode, API errors) to verify zero overflow or clipped text.

### 4. Build Static HTML and PNG Previews
```bash
./bin/trmnlp build --png
```
Renders static HTML and PNG snapshots into `_build/`.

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
