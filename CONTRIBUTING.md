# Contributing to Biodiversity Guardian

Thank you for helping people protect nature.

## Ways to help

- Add or correct protection tips in `data/tips.json`.
- Add sample species to `data/species.json`, with sources for any threat status.
- Improve accessibility, translations or documentation.
- Report bugs and suggest features through GitHub Issues.

## Workflow

1. Fork the repository and create a branch, such as `feature/regional-tips`.
2. Run the app locally with `python3 -m http.server 8000`.
3. Make your change and test it in a current browser, including keyboard navigation and a narrow mobile width.
4. Open a pull request that explains what changed and why. Include a screenshot for visual changes.

## Guidelines

- Keep the project dependency-free unless there is a strong reason.
- Keep text colour contrast at WCAG AA or better. Sage `#52B788` is for fills and borders; use darker inks for small text.
- Build page content with `textContent` or the `el()` helper in `src/app.js`, never with unescaped `innerHTML`, because users type into the form.
- Use plain, specific language and sentence case.
- Validate JSON files before committing.

## Data format

A sighting has: `id`, `species`, `scientific` (optional), `category`, `habitat` (`forest`, `freshwater`, `coastal` or `urban`), `origin` (`native` or `invasive`), `status` (`LC`, `NT`, `VU`, `EN`, `CR` or `NE`), `count`, `notes` and `date`.

## Conduct

Be kind and constructive. Assume good intent and help newcomers.
