# EmpowHER Sydney

Static Astro rebuild of the public EmpowHER Sydney Inc website. Phase 1 moves public information to a fast, accessible site while checkout and transactions remain on Wix.

Requires Node 22.23.4 or newer (`.nvmrc` pins 22.23.5).

```sh
npm run dev
npm run check
npm run build
npm run preview
npm run validate
npm run validate:pages
```

Local builds use `/` by default. `validate:pages` builds the GitHub Pages preview for <https://empowher.jysim3.com> and checks every internal link. Pushes to `main`, and an hourly schedule, deploy that preview through GitHub Actions.

See `docs/PRODUCT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, and the binding `docs/DESIGN.md`.

## How to add a download
1. Put the file in `public/downloads/` with a stable, web-safe name.
2. Add one Markdown entry in `src/content/resources/` and set its `file` to `downloads/<name>`.
3. Run `python3 scripts/build-resources.py` to refresh file metadata and a PDF cover.
4. Review the generated frontmatter and cover under `src/assets/resources/`.
5. Run `python3 scripts/build-resources.py --check` and `npm run validate`.
