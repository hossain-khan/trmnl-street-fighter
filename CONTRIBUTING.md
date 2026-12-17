# Contributing

Thank you for your interest in contributing to the **Street Fighter Character Roster** TRMNL plugin!

## Development Guidelines

### Code Style & TRMNL Framework 3.4 Rules

- **Liquid templates (`src/*.liquid`)**: 2-space indentation
- **YAML configs (`src/settings.yml`, `.trmnlp.yml`, `custom-fields.yml`)**: 2-space indentation; follow the official [TRMNL Form Builder](https://help.trmnl.com/en/articles/10513740-custom-plugin-form-builder), [Import/Export](https://help.trmnl.com/en/articles/10542599-importing-and-exporting-private-plugins), and [Recipe Best Practices](https://help.trmnl.com/en/articles/11395668-recipe-best-practices) guidelines (`keyname`, `field_type`, `name`, `optional`, unquoted `- Label: value` select mappings)
- **Framework 3.4 first**: Always use [TRMNL Framework 3.4](https://trmnl.com/framework/docs/3.4) utilities and valid [Element Sizes](https://trmnl.com/framework/docs/3.4/element_sizes) over custom CSS
- **No `<style>` blocks or inline styles (`style="..."`)**: Use framework classes (`stretch`, `grid`, `col--span-*`, `flex`, `gap--*`). The only standard exception is `style="width: X%"` on `.fill` inside `.progress-bar`
- **No emojis in markup**: ePaper displays lack emoji fonts and render empty boxes (`□`). Use text labels, semantic badges (`label--success`, `label--warning`, `label--error`), or inline SVGs with `image--adaptive`
- **No `<div class="view">` wrapper**: Start view templates directly with `<div class="layout ...">` and place `<div class="title_bar">` as its sibling (never nested inside `.layout`)
- **Keep files under 100 KB**: TRMNL refuses to import any individual file in `src/` over 100 KB

### Template Best Practices

- Always include error states via `{% render "error_state", size: "..." %}`
- Design specifically for each of the 4 view dimensions and verify OG vs. TRMNL X scaling (`report/og-vs-x*.png`):
  - [`src/full.liquid`](src/full.liquid) (`800×480` OG / `1872×1404` X)
  - [`src/half_horizontal.liquid`](src/half_horizontal.liquid) (`800×240` wide banner — columnize horizontally)
  - [`src/half_vertical.liquid`](src/half_vertical.liquid) (`400×480` narrow column — stack vertically)
  - [`src/quadrant.liquid`](src/quadrant.liquid) (`400×240` postcard — focus on one primary metric)
- Always include `<div class="meta"></div>` inside `.item` components
- Use `image--adaptive` on monochrome icons, `image-dither` on content photos, `1bit:text--black` on small gray text, and built-in `qr_code` for QR codes
- Extract reusable partials (`{% template name %}`) and shared variables into [`src/shared.liquid`](src/shared.liquid)

### Testing & Verification

Before opening a pull request, run the local verification suite via [`bin/trmnlp`](bin/trmnlp):

```bash
./bin/trmnlp lint
./bin/trmnlp test --report report
./bin/trmnlp build --png
npm run build:color
npm run layout:report
npm run layout:sheets
npm run layout:audit
python3 scripts/validate_data.py
```

After layout or test-scenario changes, run the `trmnl-layout-audit` skill (or follow [`docs/layout-audit/README.md`](docs/layout-audit/README.md)) to regenerate the per-rendering assessments and HTML report in `docs/layout-audit/`.

All changes must pass:
- `trmnlp lint` with zero issues (all 36 official checks)
- `trmnlp test` (`it_behaves_like 'a publishable recipe'` + custom `have_no_overflow`, `have_no_cut_text`, and `text_scale` specs) across all 4 view sizes, device models (`og_png`, `og_bwry`, `og_plus`, `v2`, `amazon_kindle_2024`), orientations (`landscape`, `portrait`), dark mode, boolean/select option toggles, and API error states
- `python3 scripts/validate_data.py` when character JSON or portrait assets change (see [`assets/CHARACTERS.md`](assets/CHARACTERS.md))
- Run `npm run layout:report` to refresh [`tests/LAYOUT_TESTS.md`](tests/LAYOUT_TESTS.md) when layout templates or test scenarios change
- Run `npm run layout:audit` to ensure every screenshot in `tests/images/` is assessed in [`docs/layout-audit/layout-render-assessments.json`](docs/layout-audit/layout-render-assessments.json) and the HTML audit report is current

## Questions?

- Review [`GETTING_STARTED.md`](GETTING_STARTED.md) and [`AGENTS.md`](AGENTS.md)
- Check [`README.md`](README.md) and [`.claude/skills/trmnl/SKILL.md`](.claude/skills/trmnl/SKILL.md)
