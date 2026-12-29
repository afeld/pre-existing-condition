/** The tooltip shown when hovering over a data point. */

import * as d3 from "d3";
import { formatYear, type Datum } from "./data";

// Reuse an existing tooltip if present, otherwise create one.
const tooltip =
  d3.select("body").select<HTMLDivElement>(".tooltip").node() ||
  d3.select("body").append("div").attr("class", "tooltip").node()!;

const tip = d3.select(tooltip);

export const showTooltip = (event: MouseEvent, d: Datum) => {
  tip
    .style("opacity", 1)
    .style("left", `${event.pageX}px`)
    .style("top", `${event.pageY}px`)
    .html(
      `<strong>${formatYear(d.date)}</strong><br>${d.insuredPct.toFixed(1)}% insured`,
    );
};

export const hideTooltip = () => tip.style("opacity", 0);
