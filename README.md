# Slide Studio

Design data-driven KPI slide decks in the browser, then export them to PowerPoint.

Slide Studio is a single HTML file. You choose KPIs, group them into colored categories, set heatmap rules and filters, and the app builds a 16:9 slide with a KPI table, written insights and a footer. The preview, the saved picture and the PowerPoint file all come from the same layout calculation, so what you see is what you export.

All data in the app is made up: a parcel carrier with 8 regions, 20 sites and three months of results.

## Why I built it

I originally built a slide-deck generator for internal reporting, where teams rebuilt the same KPI decks by hand for their weekly and monthly business rhythms, and small formatting differences crept in between people. Slide Studio is a public MVP of that tool, rebuilt from scratch with sample data.

A few design decisions carry over from the original:

- **One layout, three outputs.** The on-screen preview, the saved picture and the PowerPoint file are all drawn from the same list of boxes, so a title that shrinks or wraps on screen does the same in the export.
- **Built to be handed off.** Every setting a maintainer might change lives in one config "cockpit" at the top of the code, and the script is split into numbered sections with a map, so someone new can find their way without me.
- **Zero learning curve.** Labeled cards, advanced controls tucked into collapsible panels, and editing by dragging on the slide instead of hunting for buttons.

## About this version

This is an MVP. It shows the design, workflow and slide output of the original tool, but it isn't the production build and doesn't reflect how that system works inside.

The production build ran on enterprise infrastructure: single sign-in with profiles that follow each user, live data pulled through a cloud data platform's APIs, and configuration containers to keep build costs down. This version swaps those out so it can run anywhere:

| Production build | This MVP |
|---|---|
| Enterprise sign-in; profiles follow the user | Profiles saved in the browser |
| Live data through a cloud data platform | Sample data generated in the page |
| Configuration containers | One settings block at the top of `index.html` |
| Deployed service | A single HTML file |

## Run it

Open `index.html` in a browser. That's it — no build step.

Or serve the folder:

```bash
npm start   # npx serve .
```

Your work is saved in the browser (localStorage). When the page runs inside Claude as an artifact, it saves to your account instead and follows you between devices.

## What it does

**Layout**
- Left panel: deck title, storyboard, categories and colors, heatmap tools, visuals on the slide
- Center: slide configuration (collapsible) and the live slide preview, with refresh, edit-insights and full-screen buttons
- Right: a collapsible Dev Tools rail with a model explorer, KPI generator, aggregation, filters, insights and sources

**Slides**
- Storyboard with thumbnails (2 across, 6 down, then scrolls), select all, add, duplicate, move, hide from export and delete
- Drag thumbnails to reorder; hover one to see its title and subtitle
- Optional subtitle per slide
- Title fitting: shrinks from 28 pt to a 20 pt floor, then offers to wrap to two lines, with a warning when it still doesn't fit

**Tables**
- Categories you can add, rename, recolor and fill with KPIs (ticking a KPI moves it between categories)
- One table with rounded outer corners only and no gaps between categories
- Drag column edges to resize
- Heatmap: top and bottom 3 (green double chevron up, red double chevron down), target status icons (meets, close, misses), and arrows for change since the prior month
- Optional row banding

**Filters and aggregation**
- Tri-state hierarchy slicers: Location (Area → Region → Site) and Period (Quarter → Month), with search
- One row per area, region or site; sort by any KPI; optional network total

**Insights**
- Generated from the data: network themes, top 3, bottom 3, trending analysis
- Edit any insight directly on the slide; refreshing asks before replacing your edits

**Export**
- PowerPoint with a slide master per title size, speaker notes with full filter details and unrounded values, and hidden slides left out
- Two modes: drawn shapes (exact match to the preview) or real PowerPoint tables
- Save the current slide as a picture

**Profiles**
- Slide-deck profiles, each with its own KPI library and storyboards

## How the code is organized

Everything is in `index.html`. The script is split into numbered sections:

1. **Cockpit** (`C`) — every tunable setting in one place: colors, sizes, icon shapes, limits, rows shown in the storyboard
2. Sample data
3. Sample decks
4. Calculate — KPI math, aggregation, ranks and status
5. Fit text — title sizing and wrapping
6. Lay out — turns a slide into a list of boxes
7. Draw — boxes to SVG (screen) and canvas (picture)
8. Export — boxes to PowerPoint with [PptxGenJS](https://github.com/gitbrent/PptxGenJS)
9. Screen — panels, menus and editing
10. Saving

Text in the app follows one type scale (20 / 16 / 14 / 13 / 12 px, weights 600 and 400) set in CSS variables.

## Tests

Browser tests use [Playwright](https://playwright.dev/).

```bash
npm install
npx playwright install chromium
npm test
```

| Test | Covers |
|---|---|
| `full-flow` | Editing, slicers, KPIs, profiles, export end to end |
| `heatmap-insights` | Heatmap rules, insight text, area rows |
| `storyboard` | Add, duplicate, hide, move, delete, subtitle, inline insight editing, banding |
| `toolbar-thumbnails` | Preview toolbar, refresh confirmation, thumbnail tooltips, model explorer |
| `storyboard-scroll` | 2 × 6 storyboard with scrolling, icon buttons, drag reorder while scrolled |
| `categories` | Add, rename, recolor, move KPIs between and delete categories |
| `config-collapse` | Collapsing the configuration card and remembering it |
| `two-device-sync` | Saving to an account and opening on a second device |
| `export-titles` | Exports awkward titles and checks the PowerPoint against the preview (needs LibreOffice, poppler-utils and python-pptx) |

Screenshots and exported files go to `tests/out/`.

## Author

Designed and built by **[James Solis](https://github.com/James-Solis)**, with [Claude](https://www.anthropic.com/claude) as a coding assistant.

© 2026 James Solis. All rights reserved.
