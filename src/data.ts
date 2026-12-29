/** Loading and parsing of the Community Health Survey data. */

import * as d3 from "d3";
// Importing the URL makes Vite include the CSV in the build.
import surveyUrl from "../data/New_York_City_Community_Health_Survey_20260325.csv?url";

export interface Datum {
  year: number;
  date: Date;
  insuredPct: number;
}

// Parse numeric years into dates for a time scale and format them for labels.
const parseYear = d3.timeParse("%Y");
export const formatYear = d3.timeFormat("%Y");

const transformRowToDatum = (row: d3.DSVRowString) => {
  const uninsuredPct = Number(row["No Health Insurance"]);
  return {
    year: Number(row.Year),
    date: parseYear(row.Year!),
    insuredPct: 100 - uninsuredPct,
  };
};

const isValidDatum = (
  datum: ReturnType<typeof transformRowToDatum>,
): datum is Datum => {
  return (
    Number.isFinite(datum.year) &&
    datum.date !== null &&
    Number.isFinite(datum.insuredPct)
  );
};

const parseSurveyData = (rows: d3.DSVRowString[]) => {
  return rows
    .filter(
      (row) =>
        /^Prevalence/i.test(row.Prevelance!) &&
        row["No Health Insurance"] !== "",
    )
    .map(transformRowToDatum)
    .filter(isValidDatum)
    .sort((a, b) => a.year - b.year);
};

export const loadSurveyData = async () => {
  const rows = await d3.csv(surveyUrl);
  return parseSurveyData(rows);
};
