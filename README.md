# Biodiversity Guardian

An educational web app and tracker that explains what biodiversity is and gives practical ways to protect it. Log the wildlife you see, watch species richness and a Shannon diversity index update, and work through habitat-specific protection actions.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Features

- **What is biodiversity?** Tabbed cards for genetic, species and ecosystem diversity, each with real-world examples.
- **How to protect it.** A saved checklist of 16 actions across habitat restoration, invasive species, sustainable consumption and citizen science, filterable by forest, freshwater, coastal or urban habitat.
- **Log a sighting.** Species name, category, habitat, origin (native or invasive), threat status, number seen and notes, saved in your browser.
- **Live summary cards.** Species richness, Shannon index (H') with evenness, threatened species and invasive species.
- **Sample data** in `data/species.json` so the dashboard is populated on first load, plus JSON export of your own records.

## Preview

> Add screenshots here after you run the app: save them in `docs/` and link them, for example `![Dashboard](docs/dashboard.png)`.

## Getting started

The app loads JSON with `fetch`, so serve the folder instead of opening the file directly.

```bash
git clone https://github.com/YOUR-USERNAME/biodiversity-guardian.git
cd biodiversity-guardian
python3 -m http.server 8000
# open http://localhost:8000
```

### Publish with GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings, then Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. Your site appears at `https://YOUR-USERNAME.github.io/biodiversity-guardian/`.

## Project structure

```
index.html        Page markup
src/styles.css    Design system and layout
src/app.js        Tabs, tips, tracker, metrics, storage
data/species.json Sample native and invasive species
data/tips.json    Protection actions by habitat and theme
assets/           Logo and images
docs/DESIGN.md    Design system and data notes
```

## How the numbers work

- **Species richness (S):** the number of distinct species names logged.
- **Shannon index (H'):** `H' = -Σ pᵢ ln pᵢ`, where `pᵢ` is the share of all individuals that belong to species `i`. Higher means more diverse. That is why each sighting records how many individuals you saw.
- **Evenness (J):** `H' / ln(S)`, from 0 to 1.

Records are stored in `localStorage` in your browser. Nothing is sent to a server.

## Design system

| Role | Colour | Hex |
| --- | --- | --- |
| Background | Warm Off-White | `#F7F9F7` |
| Card surface | Crisp White, border `#E2E8E4` | `#FFFFFF` |
| Primary accent | Deep Forest Green | `#1B4332` |
| Secondary accent | Sage Leaf | `#52B788` |
| Threat highlight | Warm Terracotta | `#D95D39` |
| Body text | Charcoal Slate | `#1E2923` |

Typography is Plus Jakarta Sans for headings and UI, and JetBrains Mono for data figures. More detail is in [docs/DESIGN.md](docs/DESIGN.md).

## Data note

The sample statuses follow IUCN Red List categories as generally published, but they are illustrative. Check the [IUCN Red List](https://www.iucnredlist.org) before citing any species' status.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## License

[MIT](LICENSE)
