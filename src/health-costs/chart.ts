/** The line chart of spending by year. timeline.ts works out what to show at each moment. */

import * as Plot from "@observablehq/plot";
import { axes, chartStyle, tooltip, type Size } from "../shared/plot";
import type { Ticks } from "../shared/ticks";
import { formatDollars, type YearCost } from "./data";
import type { View } from "./timeline";

export const drawChart = (
  data: YearCost[],
  view: View,
  ticks: Ticks,
  size: Size,
  finished: boolean,
) => {
  const tip = { year: view.xTip, real: view.yTip };
  const position = { x: "year", y: "real" };

  return Plot.plot({
    ...size,
    style: chartStyle,
    marginTop: 28,
    marginRight: 72,
    marginBottom: 32,
    marginLeft: 48,
    x: { domain: [view.xMin, view.xMax] },
    y: { domain: [0, view.yMax] },
    marks: [
      axes(
        ticks,
        view.axesOpacity,
        { label: null },
        {
          label: `${data[0].dollarYear} dollars per person`,
          tickFormat: (amount: number) => `$${amount / 1000}k`,
        },
      ),
      Plot.line([...data.slice(0, Math.ceil(view.yearsShown)), tip], {
        ...position,
        stroke: "var(--line)",
        strokeWidth: view.lineWidth,
      }),
      Plot.dot([tip], {
        ...position,
        r: view.pointSize / 2,
        fill: "var(--point)",
      }),
      finished
        ? [
            Plot.text([tip], {
              ...position,
              text: (d) => formatDollars(d.real),
              textAnchor: "start",
              dx: 10,
              fill: "var(--ink)",
              fontWeight: 500,
            }),
            // Not while playing, so that the mouse doesn't affect recordings.
            tooltip(
              data,
              (d) => d.real,
              (d) =>
                `${formatDollars(d.real)}\n${d.year}\n${formatDollars(d.nominal)} at the time`,
            ),
          ]
        : null,
    ],
  });
};
