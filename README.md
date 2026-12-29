# [Pre-Existing Condition](https://afeld.me/pre-existing-condition/)

Random code used in/around the production.

## Chart

[Observable Plot](https://observablehq.com/plot/) charts of health insurance coverage among NYC adults (`health-insurance.html`) and US health care spending per person (`healthcare-costs.html`), linked from `index.html`. They're written in TypeScript and built with [Vite](https://vite.dev/).

Each page's code is in its own folder: `src/health-insurance/` and `src/health-costs/`. What they have in common is in `src/shared/`.

The bar below each chart is [GSDevTools](https://gsap.com/docs/v3/Plugins/GSDevTools), for controlling the animation. The space bar plays and pauses, the left arrow restarts, and the up and down arrows change the speed.

1. Install dependencies.

   ```sh
   npm install
   ```

1. Start the development server.

   ```sh
   npm run dev
   ```

To type-check and build into `dist/`, run `npm run build`, then `npm run preview` to serve the result.

## Health care costs data

`data/us_health_costs.csv` holds US national health spending per person for each year, in both the dollars of the time and inflation-adjusted dollars. To refresh it (CMS publishes a new year around December):

```sh
uv run scripts/fetch_health_costs.py
```

- Spending is total [National Health Expenditure](https://www.cms.gov/data-research/statistics-trends-and-reports/national-health-expenditure-data/historical) per capita from CMS, which includes public and private spending.
- Inflation adjustment uses the [CPI-U for all items](https://fred.stlouisfed.org/series/CPIAUCNS) from FRED, not the medical care index, so that rising health care prices still show up.

Run the tests with `uv run pytest`.

## Analysis

Create a `.env` file with an [X bearer token](https://docs.x.com/make-your-first-request).

## Exporting media

Note to self: To export media from Apple Photos (rehearsal videos, etc.), run the following [in the OSX built-in Terminal.](https://github.com/RhetTbull/osxphotos/issues/1539#issuecomment-4526370233). Uses [osxphoto](https://github.com/RhetTbull/osxphotos).

```sh
uvx --from git+https://github.com/RhetTbull/osxphotos osxphotos export \
   --album "Pre-Existing Condition" \
   --download-missing --skip-live --skip-original-if-edited --skip-raw \
   --edited-suffix "" \
   --filename "{created.date}_{original_name}" \
   --verbose --update --only-new \
   '/Users/afeld/Library/CloudStorage/GoogleDrive-aidan.feldman@gmail.com/My Drive/work/Aidan dance/Pre-Existing Condition/Pre-Existing Condition shared/rehearsals'
```
