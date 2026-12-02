# InstUI site docs (local copy)

Plain-text copy of the documentation on https://instructure.design/, downloaded on 2026-12-02 from
https://instructure.design/markdowns/documentation.zip (the site's own download for AI tools).
One markdown file per component and per guide. `index.md` lists them all with a one-line summary.
The site is built from https://github.com/instructure/instructure-ui (`packages/__docs__`, the READMEs next
to each component, and `docs/`).

- The site documents InstUI **11.7.11**, the same version this repo is pinned to. Don't use 11.7.9: it is a
  failed release with a broken package. If something fails to compile, check the installed package types.
- Don't edit these files. To refresh them, download the zip again into a new folder and replace the files
  (keep this README).
- Start with `index.md`, then open the component or guide you need.
- Changes since the 2026-10-14 copy: new pages for GlobalNav (and its parts), ImageCard, SkeletonLoader, DataGrid,
  HydrationGate, HydrationProvider and two institutional theming guides; updated Checkbox, Tabs, ToggleDetails and View;
  the Card page is now a real component page.

- **This is the reference for spacing, behavior and everything except how a component looks** (rule changed
  2026-12-02), together with the installed package and the git repo https://github.com/instructure/instructure-ui.
  Figma (`docs/components.md`) decides how a component looks. Many examples here still show the legacy look, so check
  a component's theme support in `docs/compare.md`.
