# Character Portrait Assets

All character portraits are stored in [`assets/characters/`](characters/) and served via GitHub Pages at:

```text
https://hossain-khan.github.io/trmnl-street-fighter/assets/characters/<id>.webp
```

During rendering, [`src/transform.js`](../src/transform.js) prefers `media.character_image_gh_url` from [`street_fighter_characters.json`](../street_fighter_characters.json), which points to the GitHub Pages `.webp` copy.

---

## Image Format & Size Guidelines

| Property | Requirement |
|---|---|
| **Path & Filename** | `assets/characters/<id>.webp` (must match the character's `id` in `street_fighter_characters.json`) |
| **Format** | WebP (`.webp`), lossy quality `85`, alpha/transparency preserved |
| **Max Dimensions** | Fit within **`480 × 720` px** (`MAX_W = 480`, `MAX_H = 720`, aspect ratio preserved) |
| **Background** | Transparent (`RGBA`) or clean light/white background for best results with TRMNL's `image-dither` engine |

---

## How Images Are Generated

[`scripts/fetch_character_images.py`](../scripts/fetch_character_images.py) downloads and normalizes portraits into `assets/characters/<id>.webp`:

1. **Checks existing files**: If `assets/characters/<id>.*` already exists, it skips downloading and normalizes the file in place if it is not `.webp` or exceeds `480 × 720` px.
2. **Primary source**: Downloads `media.source_image_url` (or `media.character_image_url`) from `street_fighter_characters.json` using `curl`.
3. **Fallback source**: Queries the public MediaWiki API (`https://streetfighter.fandom.com/api.php`) for the character page's lead thumbnail.
4. **Normalization**: Uses `Pillow` (`Image.LANCZOS`) to fit within `480 × 720` px, converts to `RGBA` (if transparent) or `RGB`, and saves as WebP (`quality=85, method=6`).
5. **Metadata sync**: Ensures `media.character_image_gh_url` is set in `street_fighter_characters.json`.

To run the script:

```bash
pip install Pillow
python3 scripts/fetch_character_images.py
```

---

## Manually Adding, Updating, or Replacing an Image

### Option 1: From a Local Image File (Recommended)

1. Save your replacement image (`.png`, `.jpg`, `.jpeg`, `.gif`, or `.webp`) as `assets/characters/<id>.<ext>`.
   - If replacing an existing portrait with a different file extension, delete the old `assets/characters/<id>.webp` first so only one `<id>.*` file exists.
2. Run the normalizer to resize and convert it to `480 × 720` WebP:
   ```bash
   python3 scripts/fetch_character_images.py
   ```
   The script will convert the file to `assets/characters/<id>.webp` and remove the non-WebP source file.

### Option 2: From a New Source URL

1. Delete the existing `assets/characters/<id>.webp`.
2. Update `media.character_image_url` (or add `media.source_image_url`) for that character in `street_fighter_characters.json`.
3. Run:
   ```bash
   python3 scripts/fetch_character_images.py
   ```

### Adding a Brand-New Character

1. Add the character entry (with a unique `id`) to `street_fighter_characters.json`.
2. Either place `assets/characters/<id>.<ext>` locally or set `media.character_image_url`, then run `python3 scripts/fetch_character_images.py`.

---

## Validation & Deployment

Before committing changes, run the validator (no external dependencies required):

```bash
python3 scripts/validate_data.py
```

This verifies:
- `street_fighter_characters.json` is valid JSON with unique character `id`s.
- Every character has `media.character_image_gh_url` pointing to `assets/characters/<id>.webp`.
- Every referenced `.webp` file exists, and no orphaned image files exist in `assets/characters/`.

When merged to `main`, [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) runs `validate_data.py` and deploys `assets/characters/` to GitHub Pages.
