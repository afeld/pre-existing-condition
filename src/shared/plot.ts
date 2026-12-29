/** What the charts have in common: their axes, tooltips, and styling. The colors are from styles.css. */

import * as Plot from "@observablehq/plot";
import type { Opacities, Ticks } from "./ticks";

/** The space available for the chart, in pixels. */
export interface Size {
  width: number;
  height: number;
}

export const chartStyle = {
  fontFamily: "IBM Plex Sans, sans-serif",
  fontSize: "12px",
};

/** The axes and horizontal gridlines, which can be faded, both all together and for each tick. Takes extra options for the marks that label each axis. */
export const axes = (
  ticks: Ticks,
  opacity: number,
  xOptions: Plot.AxisXOptions,
  yOptions: Plot.AxisYOptions,
) => {
  const shared = {
    fill: "var(--ink)",
    stroke: "var(--axis)",
    labelArrow: "none",
  } as const;
  const tickOpacity = (opacities: Opacities) => ({
    value: (tick: number) => opacity * opacities.get(tick)!,
    // Otherwise, Plot stretches the values so that the highest is 1.
    scale: null,
  });
  return [
    Plot.gridY([...ticks.y.keys()], {
      stroke: "var(--grid)",
      strokeOpacity: tickOpacity(ticks.y),
    }),
    Plot.frame({ anchor: "left", stroke: "var(--axis)", opacity }),
    Plot.frame({ anchor: "bottom", stroke: "var(--axis)", opacity }),
    Plot.axisX([...ticks.x.keys()], {
      ...shared,
      tickFormat: "d",
      ...xOptions,
      opacity: tickOpacity(ticks.x),
      label: null,
    }),
    Plot.axisY([...ticks.y.keys()], {
      ...shared,
      ...yOptions,
      opacity: tickOpacity(ticks.y),
      label: null,
    }),
    // The titles are separate since they don't fade with the ticks.
    Plot.axisX([], { ...shared, ...xOptions, opacity }),
    Plot.axisY([], { ...shared, ...yOptions, opacity }),
  ];
};

/** Shows a vertical line and a box of text for the year closest to the mouse. */
export const tooltip = <Datum extends { year: number }>(
  data: Datum[],
  y: (d: Datum) => number,
  title: (d: Datum) => string,
) => {
  const closestYear = { x: "year", maxRadius: Infinity };
  return [
    Plot.ruleX(
      data,
      Plot.pointerX({
        ...closestYear,
        stroke: "var(--axis)",
        strokeDasharray: "4",
      }),
    ),
    Plot.tip(data, Plot.pointerX({ ...closestYear, y, title, fontSize: 13 })),
  ];
};
