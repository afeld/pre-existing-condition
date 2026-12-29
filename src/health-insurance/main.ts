/** The line chart of NYC adults with health insurance, which slowly zooms in on the latest years. */

import { loadSurveyData, type Datum } from "./data";
import { colors, createChart } from "../shared/echarts";
import { playSteps } from "../shared/player";

// Change these to adjust the chart. Times are in milliseconds, and sizes are in pixels.
const zoomDuration = 12000;
const zoomSteps = 120;
const yearsZoomedInOn = 2;
const percentagePointsZoomedInOn = 15;
const lineWidth = 3;
const pointSize = 9;

interface View {
  yearMin: number;
  percentMin: number;
  percentMax: number;
  duration: number;
}

/** What's visible at each step, starting with all of the data. */
const createViews = (data: Datum[]): View[] => {
  const percentages = data.map((d) => d.insuredPct);
  const firstYear = data[0].year;
  const lastYear = data[data.length - 1].year;
  const fullMax = Math.ceil(Math.max(...percentages) + 1);
  const zoomedInMin = Math.floor(Math.min(...percentages));
  const zoomedInMax = zoomedInMin + percentagePointsZoomedInOn;

  return Array.from({ length: zoomSteps + 1 }, (_, i) => {
    const progress = easeInOut(i / zoomSteps);
    const between = (start: number, end: number) =>
      start + (end - start) * progress;
    return {
      yearMin: between(firstYear, lastYear - yearsZoomedInOn),
      percentMin: between(0, zoomedInMin),
      percentMax: between(fullMax, zoomedInMax),
      duration: zoomDuration / zoomSteps,
    };
  });
};

/** Starts and ends slowly. */
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

// The edges of the view get labels too, but they're between round numbers while zooming.
const labelWholeNumbers = (suffix: string) => (value: number) =>
  Number.isInteger(value) ? `${value}${suffix}` : "";

const drawChart = (data: Datum[]) => {
  const chart = createChart({
    description:
      "Line chart of percent of NYC adults with health insurance by year.",
    tooltip: (index) => {
      const { year, insuredPct } = data[index];
      return `<strong>${year}</strong><br>${insuredPct.toFixed(1)}% insured`;
    },
  });

  // What stays the same throughout.
  chart.setOption({
    grid: { top: 24, right: 28, bottom: 56, left: 66 },
    xAxis: {
      name: "Year",
      nameLocation: "middle",
      max: data[data.length - 1].year,
      axisLabel: { formatter: labelWholeNumbers("") },
    },
    yAxis: {
      name: "Adults with health insurance (%)",
      nameLocation: "middle",
      minInterval: 1,
      axisLabel: { formatter: labelWholeNumbers("%"), showMaxLabel: false },
    },
    series: {
      type: "line",
      data: data.map((d) => [d.year, d.insuredPct]),
      symbol: "circle",
      symbolSize: pointSize,
      itemStyle: { color: colors.point },
      lineStyle: { color: colors.line, width: lineWidth },
    },
  });

  playSteps(chart, createViews(data), (view) => ({
    xAxis: { min: view.yearMin },
    yAxis: { min: view.percentMin, max: view.percentMax },
  }));
};

loadSurveyData().then(drawChart);
