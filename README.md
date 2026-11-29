# Every Last Grain Fan Guide

An independent, static fan guide for the browser game **Every Last Grain**.

**Live site:** [https://everylastgrain.site/](https://everylastgrain.site/)

The site includes gameplay guides, a finds checklist, planning calculators, a skill planner, a local speedrun timer, update notes, and site policies. It is not affiliated with the game developer.

## Requirements

- Node.js 20 or newer for the build script.
- Python 3 for the optional local preview server.

There are no npm packages to install.

## Build

Run from the project root:

```bash
node src/build.mjs
```

The build reads the page definitions and site settings from `src/content.mjs`, generates the static HTML, and writes:

- `dist/` — deployment output.
- Root-level HTML files — refreshed local preview copies.

It also generates `robots.txt` and `sitemap.xml` using the canonical domain `https://everylastgrain.site`.

## Local preview

```bash
python3 -m http.server 8000 --directory dist
```

Open [http://localhost:8000/](http://localhost:8000/). Use an HTTP server rather than opening HTML files directly because pages reference root-relative assets.

## Project structure

```text
src/build.mjs       Shared HTML template, analytics gate, and static build
src/content.mjs     Site metadata, navigation, page definitions, and legal copy
src/game-data.mjs  Verified game data used by the guides and tools
src/games.mjs       Curated PlayBloo picks for the homepage (tray + closing section)
public/            Styles, scripts, fonts, logos, and images copied into dist/
dist/              Generated static deployment output
```

## Editing content

- Edit page copy and add or remove pages in `src/content.mjs`.
- Edit game facts and identifiers in `src/game-data.mjs`.
- Edit shared page structure, navigation, footer, and metadata in `src/build.mjs`.
- Edit browser interactions in `public/app.js` and styling in `public/styles.css`.

After editing, run the build again. HTML files in `dist/` and the project root are generated files.

## Analytics

Google Tag Manager (`GTM-MJGDT2MC`) is initialized directly in the shared page template. The production hostname is derived from the canonical site URL in `src/content.mjs`.

The GTM script loads only on `everylastgrain.site` and `www.everylastgrain.site`. Localhost, local network addresses, `file://`, and preview domains do not initialize `dataLayer` or load GTM.

Ad units (Adsterra) are configured in `src/ads.mjs`. The homepage embeds slots inside its content flow (native after the hero, and a wrapping duo row before the FAQ holding the 300x250 rectangle beside a 728x90/320x50 desktop/mobile banner); other pages show one native slot above the footer. All loaders use the same production-host guard as GTM: slots stay empty placeholders and no external request is made outside the production hosts. Native banners are loaded via dynamic script injection; iframe banners are guarded inline scripts that `document.write` the official snippet during page parsing (required by the network's loader).

Configure the GA4 tag and Measurement ID inside the GTM container; no environment variables or secrets are stored in this repository.

## Game picks (PlayBloo)

The homepage shows curated games from PlayBloo in two places: a four-card tray under the
player and a closing "Keep digging" section after the FAQ. Entries live in `src/games.mjs`;
order is priority, and the first four fill the tray. Only games marked **Play here** on
PlayBloo are included, so visitors can start playing without an extra outbound hop.

- Each entry requires a self-hosted static cover at `public/images/games/<slug>.webp`
  (4:3, normally 480×360, re-encoded from the official artwork rather than hot-linked,
  because the network's cover URLs are unstable dated paths and some are animated).
- Outbound links carry UTM parameters (`utm_source=everylastgrain.site`,
  `utm_medium=referral`, `utm_campaign=home-games`,
  `utm_content=tray|tray-all|section|section-all`) so PlayBloo's analytics can attribute
  referral clicks to the homepage placement that produced them.
- Cards open in a new tab, render with no external requests, and reserve their image
  space via CSS `aspect-ratio`, so lazy loading cannot shift layout.

## Deployment

Upload the contents of `dist/` to a static host. The site needs no API, server runtime, or database. Ensure the host serves `sitemap.xml` as XML and preserves the `updates/` directory.

Always deploy the complete `dist/` folder. HTML references `/app.js` and `/styles.css` with a content-hash query (`?v=…`) generated at build time, so updated HTML always points at the matching asset versions and a CDN or browser cannot mix new HTML with stale JS/CSS.
