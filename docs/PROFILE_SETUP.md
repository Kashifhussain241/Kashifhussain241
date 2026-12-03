# Profile README Setup & Maintenance

This document describes how the automated workflows in `Kashifhussain241` work and how to maintain them.

## Workflows

### 1. Update GitHub Activity Dashboard (`.github/workflows/update-github-activity.yml`)
- **Schedule:** Runs daily at `04:17 UTC` and supports manual `workflow_dispatch`.
- **Script:** `scripts/generate-github-activity.mjs`
- **Outputs:** `assets/github-activity.svg` and `assets/github-activity-mobile.svg`
- **Permissions:** `contents: write` (uses `GITHUB_TOKEN`).

### 2. Generate Contribution Snake (`.github/workflows/contribution-snake.yml`)
- **Schedule:** Runs weekly on Sundays at `00:00 UTC` and supports manual `workflow_dispatch`.
- **Action:** `Platane/snk@v3`
- **Output:** Pushes `github-contribution-grid-snake.svg` to the `output` branch.
- **Permissions:** `contents: write` (uses `GITHUB_TOKEN`).

## First-Time Setup on GitHub

1. Push this repository to `https://github.com/Kashifhussain241/Kashifhussain241`.
2. Go to **Actions** in the repository, select **Generate contribution snake**, and click **Run workflow** to create the `output` branch and initial SVG.
3. Optionally, run **Update GitHub activity dashboard** manually to refresh the activity SVGs immediately.

