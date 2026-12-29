/** The line chart of NYC adults with health insurance, which slowly zooms in on the latest years. */

import * as Plot from "@observablehq/plot";
import { loadSurveyData, type Datum } from "./data";
import { play } from "../shared/player";
import { axes, chartStyle, tooltip, type Size } from "../shared/plot";

// Change these to adjust the chart. Times are in milliseconds, and sizes are in pixels.
const zoomDuration = 12000;
const yearsZoomedInOn = 2;
const percentagePointsZoomedInOn = 15;
const lineWidth = 3;
const pointSize = 9;

/** What's visible, from all of the data (when progress is 0) to the latest years (when it's 1). */
const viewAt = (data: Datum[], progress: number) => {
  const percentages = data.map((d) => d.insuredPct);
  const firstYear = data[0].year;
  const lastYear = data[data.length - 1].year;
  const fullMax = Math.ceil(Math.max(...percentages) + 1);
  const zoomedInMin = Math.floor(Math.min(...percentages));
  const zoomedInMax = zoomedInMin + percentagePointsZoomedInOn;

  const between = (start: number, end: number) =>
    start + (end - start) * progress;
  return {
    years: [between(firstYear, lastYear - yearsZoomedInOn), lastYear],
    percentages: [between(0, zoomedInMin), between(fullMax, zoomedInMax)],
  };
};

/** Starts and ends slowly. */
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

const drawChart = (
  data: Datum[],
  progress: number,
  size: Size,
  finished: boolean,
) => {
  const { years, percentages } = viewAt(data, progress);
  const visible = data.filter((d) => d.year >= years[0]);
  const position = { x: "year", y: "insuredPct" };

  return Plot.plot({
    ...size,
    style: chartStyle,
    marginTop: 24,
    marginRight: 28,
    marginBottom: 56,
    marginLeft: 66,
    x: { domain: years },
    y: { domain: percentages },
    marks: [
      axes(
        size,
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

loadSurveyData().then((data) =>
  play(zoomDuration, (time, size, finished) =>
    drawChart(data, easeInOut(time / zoomDuration), size, finished),
  ),
);
