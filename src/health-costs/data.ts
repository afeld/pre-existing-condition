/** Loading of the data saved by scripts/fetch_health_costs.py. */

import * as d3 from "d3";
// Importing the URL makes Vite include the CSV in the build.
import costsUrl from "../../data/us_health_costs.csv?url";

export interface YearCost {
  year: number;
  real: number;
  nominal: number;
  dollarYear: number;
}

export const formatDollars = d3.format("$,.0f");

export const loadCosts = () =>
  d3.csv(costsUrl, (row): YearCost => ({
    year: Number(row.year),
    real: Number(row.real),
    nominal: Number(row.nominal),
    dollarYear: Number(row.dollar_year),
  }));
