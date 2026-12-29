/** The root SVG and the dimensions of its plotting area. */

import * as d3 from "d3";

// Define chart margins and drawing area dimensions.
const margin = { top: 24, right: 28, bottom: 56, left: 66 };
const width = 980;
const height = 520;

// Create the root SVG and provide accessible chart text for screen readers.
export const svg = d3
  .select("#chart")
  .append("svg")
  .attr("viewBox", `0 0 ${width} ${height}`)
  .attr("role", "img")
  .attr(
    "aria-label",
    "Line chart of percent of NYC residents with health insurance by year.",
  );

export const plotWidth = width - margin.left - margin.right;
export const plotHeight = height - margin.top - margin.bottom;

// Shift the plotting group so axes/marks respect margins.
export const g = svg
  .append("g")
  .attr("transform", `translate(${margin.left},${margin.top})`);
