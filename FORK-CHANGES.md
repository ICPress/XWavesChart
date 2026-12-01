# XWaves Chart fork changes — 2026-11-29

Based on the supplied Vela 0.10.19 source archive, originally developed by LuxAlgo. This is an independent fork, not an upstream release. The source archive (not a Git clone) is the baseline; Git history is not included.

## Changes

- Replaced primary README branding with the supplied XWaves logo and a description of the independent fork.
- Added transparent ICPress (50 CSS px height) and XWaves (25 CSS px height) logos to the bottom-left and bottom-right of the default chart respectively, with a permanent clickable **Charting by Vela** credit below ICPress. Narrow charts may constrain the artwork width. In multi-cell workspaces the inherited shared attribution overlay appears in the bottom-left visible cell, with XWaves on the right of that cell. The logos adapt to dark/light backgrounds and are embedded as PNG data URLs (no network fetch); the existing screenshot-overlay opt-in is retained.
- Applied the supplied ICPress Compare chart styling: plot `#0E141F`, grid `#1E2737`, axis text `#8592A6`, chrome border `#2E3A4F`, panels `#111722`/`#161E2C`, primary text `#E6EDF6`, accent `#FFC53D`, line `#7FA2FF`, dark candles `#7EE0A8`/`#FF8A80`. IBM Plex Mono chart font; IBM Plex Sans chrome tokens. Playground loads fonts from Google Fonts with system fallbacks. Host applications should supply the fonts locally or use their preferred font hosting. Light chart theme remains available. Shared accent and line constants also affect applicable light-mode elements.
- Added original branding assets and light/dark PNG variants; see `branding/README.md`.
- Updated attribution and chart-default test expectations; did not modify the upstream LICENSE or NOTICE files.
- Kept original package names and API identifiers for source compatibility; marked local chart and UI kit packages private and disabled upstream publishing and CLA workflows. Choose an authorized npm scope and update imports, package metadata, lockfiles and workflows before publishing npm packages.

## Local development

Use Node.js 24 (matches upstream CI) and npm. From this folder:

```sh
npm ci
npm run build
npm run playground
```

Open http://localhost:5190 and choose a widget or workspace. The default demo uses upstream market providers; demo data usage does not establish public market-data redistribution rights.

To use the scripting adapter, build this folder first, then in the sibling `XWaveScripting` folder run `npm ci`, `npm run link:chart`, `npm run build`, and `npm run playground` (port 5192). The link command is necessary to use the modified local chart rather than the upstream npm package. Re-run it after a clean install.

## Distribution and licensing

Chart core and UI kit remain Apache-2.0. Preserve upstream LICENSE and NOTICE. Do not remove or hide the visible Vela credit without equivalent visible attribution linking to https://velacharts.dev on each chart screen. The sibling adapter is AGPL-3.0-only; the combined AGPL application must include applicable license and notices, and offer users access to its corresponding source. Configure the actual deployed application's source link before release. The provided archives contain no deployment or GitHub publication.

## Validation limitations

The source modifications and asset embedding were checked locally; npm dependencies could not be downloaded in the execution environment, so full compilation, browser rendering, and Vitest suites must be run in a network-enabled environment. No claim of a passing upstream test suite is made.
