/** The line chart of NYC residents with health insurance, which slowly zooms in on the latest years. */

import { loadSurveyData, type Datum } from "./data";
import { colors, initChart, playSteps, prefersReducedMotion } from "./echarts";

const zoomDuration = 12000;
const zoomSteps = 120;
const yearsZoomedInOn = 2;
const percentagePointsZoomedInOn = 15;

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

const createChart = (container: HTMLElement, data: Datum[]) => {
  const chart = initChart(
    container,
    "Line chart of percent of NYC residents with health insurance by year.",
  );

  chart.setOption({
    animationEasingUpdate: "linear",
    grid: { top: 24, right: 28, bottom: 56, left: 66 },
    tooltip: {
      trigger: "axis",
      formatter: ([{ dataIndex }]: { dataIndex: number }[]) => {
        const { year, insuredPct } = data[dataIndex];
        return `<strong>${year}</strong><br>${insuredPct.toFixed(1)}% insured`;
      },
    },
    xAxis: {
      type: "value",
      name: "Year",
      nameLocation: "middle",
      minInterval: 1,
      max: data[data.length - 1].year,
      axisLabel: { formatter: labelWholeNumbers("") },
      splitLine: { show: false },
    },
    yAxis: {
      type: "value",
      name: "Residents with health insurance (%)",
      nameLocation: "middle",
      minInterval: 1,
      axisLabel: { formatter: labelWholeNumbers("%"), showMaxLabel: false },
      splitLine: { lineStyle: { color: colors.grid } },
    },
    series: {
      type: "line",
      data: data.map((d) => [d.year, d.insuredPct]),
      symbol: "circle",
      symbolSize: 9,
      itemStyle: { color: colors.point },
      lineStyle: { color: colors.line, width: 3 },
    },
  });

  return ({ yearMin, percentMin, percentMax, duration }: View) =>
    chart.setOption({
      animationDurationUpdate: duration,
      xAxis: { min: yearMin },
      yAxis: { min: percentMin, max: percentMax },
    });
};

loadSurveyData().then((data) => {
  const container = document.querySelector<HTMLElement>("#chart")!;
  const show = createChart(container, data);
  const views = createViews(data);
  playSteps(prefersReducedMotion() ? views.slice(-1) : views, show);
});
