# Unreal 5.9 Docs — The Community Field Manual

**Live site:** <https://toddriggins.github.io/unreal-5-9-docs/>

A clean, colorful, searchable documentation site for **Unreal Engine 5.9.0** (released December 10, 2026). It covers the Unreal Editor, Blueprints, Unreal C++, gameplay systems, rendering and VFX, animation and film, audio and UI, world building, packaging, profiling, and everything new in 5.9.

Hosted on **GitHub Pages** from the `main` branch root. The repository includes a root `index.html`, the generated `dist/` site, and an empty `.nojekyll` file so GitHub serves the raw HTML, CSS, and JS without Jekyll processing.

Built as a zero-framework static site: Markdown guides are compiled to pre-rendered HTML with instant client-side search, a 64k-symbol C++ API Explorer, learning paths with progress tracking, dark/light themes, and official screenshots and animations.

## Quick start

**Open it now:** double-click **`index.html`** in the project root. It is a generated entry page that loads the complete documentation from `dist/`; every guide, search, learning path, and the API Explorer works directly from disk (`file://`) with no server required. A `dist/index.html` is also generated, and every internal link points at an explicit `index.html`, so the `dist/` folder works on its own too.

```bash
npm install        # install build dependencies (marked, gray-matter, cheerio, highlight.js, fonts, icons)
npm run build      # generate dist/ and the root index.html entry point
npm run dev        # build and serve at http://localhost:4173
npm start          # serve an existing dist/ build at http://localhost:4173 (PORT to override)
npm run validate   # check all 96 guides, 460 class pages, 71 modules, links, media, and root index.html
```

On GitHub Pages the site is served at **https://toddriggins.github.io/unreal-5-9-docs/**; locally you can double-click the root `index.html` or run `npm run dev`.

`dist/` is a fully static site ready for any static host (Netlify, GitHub Pages, Cloudflare Pages, S3, Nginx, or a local server). The root `index.html` is regenerated on every build and points its assets and links into `dist/`.

### GitHub Pages deployment

- **Source:** `main` branch, repository root (`/`).
- **Entry point:** `index.html` at the root, loading assets from `dist/`.
- **Jekyll bypass:** `.nojekyll` sits next to `index.html` at the root.
- **Rebuild & publish:** run `npm run build && npm run validate`, commit the updated `index.html`, `dist/`, and source files, then push to `main`. GitHub Pages redeploys automatically.

## What is included

- **96 in-depth guides** across 13 sections — getting started, build-a-game tutorials, 5.9 release, editor, Blueprints, C++, gameplay, rendering, animation, audio/UI, world building, build/shipping, and reference, plus **96 Blueprint SVG diagrams**.
- **Class & Module Reference** (`/api/classes/`) with **460 handcrafted class pages across 71 modules** (headers, `Build.cs` dependencies, properties, methods, code snippets, and clickable related classes), paired with the **C++ API Explorer** (`/api/`) indexing **64,355 classes, structs, enums, and interfaces** parsed from UE 5.9 headers.
- **Command palette** (`Ctrl/Cmd+K` or `/`) searching guides, section headings, curated docs, and 2,200 top C++ symbols, with Docs/API filters and keyboard navigation.
- **Learning paths** (`/learn/`) and **Interactive C++ Tools** — 5 guided tracks with `localStorage` progress, plus the interactive **Specifier Finder**, **C++ / UHT / Linker Error Decoder**, and **CVar & Console Command Finder**.
- **Reading tools:** reading progress, table of contents with active-section tracking, mark-as-read state, code copy buttons, C++/Blueprint/Python tabs, callouts, image lightbox, and a print stylesheet.
- **Search page** (`/search/?q=...`) across guide bodies, headings, and API symbols.
- **Dark and light themes** with no flash of wrong theme on load.
- **Responsive layout** with mobile sidebar, accessible focus styles, reduced-motion support, and a custom 404 page.
- **Official media:** selected screenshots and animations from Epic’s 5.9 documentation, including the official Packaging GIF.

## Project layout

```text
.
├─ content/docs/<section>/<slug>.md   # The guides (Markdown + YAML frontmatter)
├─ src/
│  ├─ site.config.mjs                 # Sections, learning paths, homepage data, sources, gaps
│  ├─ api-curated.mjs                 # 27 curated C++ class tours
│  ├─ templates.mjs                   # HTML layouts, topbar, sidebar, footer, hero SVG
│  ├─ styles.css                      # Complete design system (dark + light)
│  ├─ client.js                       # Theme, nav, search palette, search page, TOC, tabs, learn
│  └─ api.js                          # API Explorer UI
├─ scripts/
│  ├─ build.mjs                       # Static site generator
│  ├─ serve.mjs                       # Local static server with clean URLs
│  ├─ build-api-index.mjs             # Scans local UE 5.9 headers → research/api-index.json
│  ├─ validate.mjs                    # Checks all guides, class pages, modules, links, media, and the built site
│  ├─ optimize-media.py               # Prunes unused media and converts large screenshots to WebP
│  └─ fetch-*.mjs                     # Research helpers that retrieved official docs, API URLs, and media
├─ public/
│  ├─ fonts/                          # Bundled Inter, Space Grotesk, JetBrains Mono (Latin)
│  └─ media/                          # Local official screenshots and GIFs
├─ research/                          # Research corpus, cleaned release notes, API index, page plan
├─ index.html                         # Generated root entry page — double-click to open the docs
└─ dist/                              # Generated static site (home, docs, api, learn, search, assets, media)
```

## Authoring a guide

Create a Markdown file at `content/docs/<section>/<slug>.md`:

```md
---
title: "My Guide"
description: "One-sentence summary used for cards, search, and page header."
section: cpp          # one of the ids in src/site.config.mjs
order: 9
level: Intermediate   # Beginner | Intermediate | Advanced
tags: [cpp, example]
updated: "2026-12-17"
official:
  - title: "Official page title"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/<slug>?application_version=5.9"
---

Intro paragraphs.

## A section

:::tip Helpful title
Markdown inside a callout.
:::

:::tabs
:::tab C++
```cpp
// code
```
:::
:::tab Blueprint
Numbered Blueprint steps.
:::
:::

Link to another guide with `[Text](doc:section/slug)` and to local media with
`![Alt text](media/name.png "Caption")`.
```

Supported containers: `note`, `tip`, `important`, `warning`, `danger`, `experimental`, `five-nine`, `missing`, `steps`, and `tabs` (`tab` children). Headings `##` and `###` become the page’s table of contents automatically.

## Rebuilding the API index

The API index is generated from a local Unreal Engine 5.9 install:

```bash
# default path: C:/Users/exode/Epic Games/UE_5.9/Engine
node scripts/build-api-index.mjs
# or point at another install:
UE_ROOT="D:/Epic Games/UE_5.9/Engine" node scripts/build-api-index.mjs
node scripts/build.mjs
```

The scanner reads `Engine/Source/{Runtime,Editor,Developer,Programs}` and `Engine/Plugins` headers, extracts reflected classes, structs, enums, and interfaces, and writes `research/api-index.json`.

## Research and accuracy

- 5.9-specific facts come from Epic’s official 5.9 release notes, release announcement, and retrieved 5.9 documentation pages.
- The local installation (`Engine/Build/Build.version`: 5.9.0, branch `++UE5+Release-5.9`, CL 61469031) was used to confirm engine version, plugin names, template structure, and C++ declarations.
- Where information could not be verified, guides explicitly say **“Can’t find information”** or link to [Sources, Methodology & Coverage Gaps](dist/docs/reference/sources-and-gaps/index.html). The same page lists all known gaps.
- Epic’s documentation site rate-limited some research requests; 61 official pages were fully retrieved, supplemented with 5.9 web searches and local engine headers.

## Notes

- This is **unofficial community documentation**. Unreal Engine is a trademark of Epic Games, Inc. Not affiliated with or endorsed by Epic Games.
- Official screenshots and animations are used for illustrative purposes with attribution to Epic’s documentation; all other design and code in this repository is original.
- The 5.9 EULA summary is orientation, not legal advice. Read Epic’s official EULA for terms.
