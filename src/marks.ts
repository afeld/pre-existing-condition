/** The line and points that show the data. */

import * as d3 from "d3";
import { g } from "./canvas";
import type { Datum } from "./data";
import type { LinearScale, TimeScale } from "./scales";
import { hideTooltip, showTooltip } from "./tooltip";

const createLineGenerator = (x: TimeScale, y: LinearScale) => {
  return d3
    .line<Datum>()
    .x((d) => x(d.date))
    .y((d) => y(d.insuredPct));
};

const drawLine = (data: Datum[], line: d3.Line<Datum>) => {
  return g
    .append("path")
    .datum(data)
    .attr("fill", "none")
    .attr("stroke", "var(--line)")
    .attr("stroke-width", 3)
    .attr("d", line);
};

const drawPoints = (data: Datum[], x: TimeScale, y: LinearScale) => {
  return g
    .selectAll("circle")
    .data(data)
    .join("circle")
    .attr("cx", (d) => x(d.date))
    .attr("cy", (d) => y(d.insuredPct))
    .attr("r", 4.5)
    .attr("fill", "var(--point)")
    .on("mousemove", showTooltip)
    .on("mouseleave", hideTooltip);
};

export const drawMarks = (data: Datum[], x: TimeScale, y: LinearScale) => {
  const line = createLineGenerator(x, y);
  const linePath = drawLine(data, line);
  const points = drawPoints(data, x, y);

  // Called again on each animation frame, as the scales change.
  return () => {
    linePath.attr("d", line);
    points.attr("cx", (d) => x(d.date)).attr("cy", (d) => y(d.insuredPct));
  };
};
