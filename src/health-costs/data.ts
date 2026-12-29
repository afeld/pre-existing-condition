/** Loading of the data saved by scripts/fetch_health_costs.py. */

import { csv } from "d3-fetch";
// Importing the URL makes Vite include the CSV in the build.
import costsUrl from "../../data/us_health_costs.csv?url";

export interface YearCost {
  year: number;
  real: number;
  nominal: number;
  dollarYear: number;
}

const dollarFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
export const formatDollars = (amount: number) => dollarFormat.format(amount);

export const loadCosts = () =>
  csv(costsUrl, (row): YearCost => ({
    year: Number(row.year),
    real: Number(row.real),
    nominal: Number(row.nominal),
    dollarYear: Number(row.dollar_year),
  }));
