/** The line chart of NYC adults with health insurance, which slowly zooms in on the latest years. */

import * as Plot from "@observablehq/plot";
import { loadSurveyData, type Datum } from "./data";
import { play } from "../shared/player";
import { axes, chartStyle, tooltip, type Size } from "../shared/plot";
import { createTicks, type Ticks } from "../shared/ticks";

// Change these to adjust the chart. Times are in milliseconds, and sizes are in pixels.
const zoomDuration = 12000;
const yearsZoomedInOn = 2;
const percentagePointsZoomedInOn = 15;
const lineWidth = 3;
const pointSize = 9;

/** Starts and ends slowly. */
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

interface View {
  x: [firstYear: number, lastYear: number];
  y: [minPercentage: number, maxPercentage: number];
}

/** What's visible, from all of the data (at the start) to the latest years (at the end). */
const viewAt = (data: Datum[], time: number): View => {
  const progress = easeInOut(time / zoomDuration);
  const percentages = data.map((d) => d.insuredPct);
  const firstYear = data[0].year;
  const lastYear = data[data.length - 1].year;
  const fullMax = Math.ceil(Math.max(...percentages) + 1);
  const zoomedInMin = Math.floor(Math.min(...percentages));
  const zoomedInMax = zoomedInMin + percentagePointsZoomedInOn;

  const between = (start: number, end: number) =>
    start + (end - start) * progress;
  return {
    x: [between(firstYear, lastYear - yearsZoomedInOn), lastYear],
    y: [between(0, zoomedInMin), between(fullMax, zoomedInMax)],
  };
};

const drawChart = (
  data: Datum[],
  view: View,
  ticks: Ticks,
  size: Size,
  finished: boolean,
) => {
  const visible = data.filter((d) => d.year >= view.x[0]);
  const position = { x: "year", y: "insuredPct" };

  return Plot.plot({
    ...size,
    style: chartStyle,
    marginTop: 24,
    marginRight: 28,
    marginBottom: 56,
    marginLeft: 66,
    x: { domain: view.x },
    y: { domain: view.y },
    marks: [
      axes(
        ticks,
        1,
        { label: "Year", labelAnchor: "center", labelOffset: 38 },
        {
          label: "Adults with health insurance (%)",
          labelAnchor: "center",
          tickFormat: (percentage: number) => `${percentage}%`,
        },
      ),
      Plot.line(data, {
        ...position,
        stroke: "var(--line)",
        strokeWidth: lineWidth,
        clip: true,
      }),
      Plot.dot(visible, {
        ...position,
        r: pointSize / 2,
        fill: "var(--point)",
      }),
      // Not while playing, so that the mouse doesn't affect recordings.
      finished
        ? tooltip(
            visible,
            (d) => d.insuredPct,
            (d) => `${d.year}\n${d.insuredPct.toFixed(1)}% insured`,
          )
        : null,
    ],
  });
};

loadSurveyData().then((data) => {
  const ticksAt = createTicks(zoomDuration, (time) => viewAt(data, time));
  play(zoomDuration, (time, size, finished) =>
    drawChart(data, viewAt(data, time), ticksAt(time, size), size, finished),
  );
});
