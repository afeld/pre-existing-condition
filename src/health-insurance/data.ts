/** Loading and parsing of the Community Health Survey data. */

import { csv } from "d3-fetch";
// Importing the URL makes Vite include the CSV in the build.
import surveyUrl from "../../data/New_York_City_Community_Health_Survey_20260325.csv?url";

export interface Datum {
  year: number;
  insuredPct: number;
}

export const loadSurveyData = async (): Promise<Datum[]> => {
  const rows = await csv(surveyUrl);
  return rows
    .filter(
      (row) =>
        /^Prevalence/i.test(row.Prevelance) &&
        row["No Health Insurance"] !== "",
    )
    .map((row) => ({
      year: Number(row.Year),
      insuredPct: 100 - Number(row["No Health Insurance"]),
    }))
    .sort((a, b) => a.year - b.year);
};
