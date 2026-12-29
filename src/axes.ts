/** The axes, their titles, and the gridlines. */

import * as d3 from "d3";
import { g, plotHeight, plotWidth } from "./canvas";
import { formatYear } from "./data";
import type { LinearScale, TimeScale } from "./scales";

type GroupSelection = d3.Selection<SVGGElement, unknown, HTMLElement, unknown>;

const styleXAxisTickLabels = (xAxisG: GroupSelection) => {
  xAxisG
    .selectAll("text")
    .attr("transform", "rotate(-35)")
    .style("text-anchor", "end")
    .attr("dx", "-0.6em")
    .attr("dy", "0.3em");
};

export const drawAxesAndGrid = (x: TimeScale, y: LinearScale) => {
  const grid = g.append("g").attr("class", "grid");
  const xAxisG = g
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${plotHeight})`);
  const yAxis = g.append("g").attr("class", "axis");

  // Called again on each animation frame, as the scales change.
  const updateAxes = () => {
    grid.call(
      d3
        .axisLeft(y)
        .ticks(6)
        .tickSize(-plotWidth)
        .tickFormat(() => ""),
    );
    xAxisG.call(d3.axisBottom<Date>(x).ticks(6).tickFormat(formatYear));
    styleXAxisTickLabels(xAxisG);
    yAxis.call(
      d3
        .axisLeft(y)
        .ticks(6)
        .tickFormat((d) => `${d}%`),
    );
  };

  updateAxes();
  return updateAxes;
};

export const drawAxisTitles = () => {
  g.append("text")
    .attr("x", plotWidth / 2)
    .attr("y", plotHeight + 48)
    .attr("fill", "#3f5066")
    .attr("text-anchor", "middle")
    .text("Year");

  g.append("text")
    .attr("x", -plotHeight / 2)
    .attr("y", -48)
    .attr("fill", "#3f5066")
    .attr("transform", "rotate(-90)")
    .attr("text-anchor", "middle")
    .text("Residents with health insurance (%)");
};
