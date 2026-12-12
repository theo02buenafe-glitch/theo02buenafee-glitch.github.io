# Design notes

## Direction
Minimalist and editorial, with generous whitespace, soft rounded cards (16px radius) and one dark hero panel as the visual anchor.

## Tokens
| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#F7F9F7` | Page background |
| `--card` / `--line` | `#FFFFFF` / `#E2E8E4` | Cards and borders |
| `--forest` | `#1B4332` | Headings, primary buttons, hero |
| `--sage` | `#52B788` | Fills, progress, focus rings |
| `--terra` | `#D95D39` | Threat and invasive accents (borders, fills) |
| `--terra-ink` | `#A33F1D` | Terracotta used as small text, darkened for contrast |
| `--text` | `#1E2923` | Body text |
| `--sage-tint`, `--terra-tint` | `#E3F4EA`, `#FBE9E3` | Badge and notice backgrounds |

Sage and terracotta are too light for small text on white, so text uses forest, `--muted` or `--terra-ink`.

## Typography
Plus Jakarta Sans (400, 500, 700, 800) for headings and UI. JetBrains Mono for numbers and metrics.

## Accessibility
Skip link, visible focus rings, ARIA tabs with arrow-key support, labelled form fields, live regions for progress and form messages, and `prefers-reduced-motion` support.

## Data model
See the data format section of `CONTRIBUTING.md`. Sightings live in `localStorage` under `bg.observations.v1`, and completed tips under `bg.tips.v1`.
