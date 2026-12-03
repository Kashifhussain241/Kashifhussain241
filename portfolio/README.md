# Kashif Hussain: Portfolio

A responsive React portfolio (Vite + plain CSS) with a live GitHub activity section: contribution calendar, commits per day, and top languages. It has a light theme by default and a dark theme toggle.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # opens http://localhost:5173
npm run build    # production build in /dist
```

## What to edit

Everything personal lives in `src/data.js`:

- `email` and `resume`: leave as `''` to hide them
- each project's `repo` and `live` links: leave as `''` to hide the button
- project screenshots: replace the files in `public/screenshots/` (1600 x 900 PNG, same filenames)
- `public/banner.png`: the workspace banner shown under the intro

## Deploy (GitHub Pages)

1. Push this folder to a public repository (for example `portfolio`) on the `main` branch.
2. On GitHub: **Settings > Pages > Build and deployment > Source: GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push.
4. Your site appears at `https://<username>.github.io/<repository>/`.

## How the activity section works

- Repository count, followers and languages come from the public GitHub REST API.
- Commits per day are counted from recent public push events (GitHub keeps about 90 days).
- The 12-month contribution calendar comes from a public service (`github-contributions-api.jogruber.de`). If it is unavailable, that card is hidden and the rest still shows.
- Private repository activity is not included. Responses are cached for one hour per browser, because the unauthenticated API allows about 60 requests per hour per visitor.
