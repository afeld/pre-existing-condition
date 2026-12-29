/** What the charts have in common: their axes, tooltips, and styling. The colors are from styles.css. */

import * as Plot from "@observablehq/plot";

/** The space available for the chart, in pixels. */
export interface Size {
  width: number;
  height: number;
}

export const chartStyle = {
  fontFamily: "IBM Plex Sans, sans-serif",
  fontSize: "12px",
};

/** The axes and horizontal gridlines, which can be faded. Takes extra options for the marks that label each axis. */
export const axes = (
  { width }: Size,
  opacity: number,
  xOptions: Plot.AxisXOptions,
  yOptions: Plot.AxisYOptions,
) => {
  const shared = {
    fill: "var(--ink)",
    stroke: "var(--axis)",
    opacity,
    labelArrow: "none",
  } as const;
  return [
    Plot.gridY({ ticks: 5, stroke: "var(--grid)", strokeOpacity: opacity }),
    Plot.frame({ anchor: "left", stroke: "var(--axis)", opacity }),
    Plot.frame({ anchor: "bottom", stroke: "var(--axis)", opacity }),
    Plot.axisX({
      ...shared,
      // Fewer years on phones, so that the labels don't run together.
      ticks: width < 500 ? 3 : 5,
      tickFormat: "d",
      // No partial years.
      filter: Number.isInteger,
      ...xOptions,
    }),
    Plot.axisY({ ...shared, ticks: 5, ...yOptions }),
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
