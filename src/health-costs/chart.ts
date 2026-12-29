/** The line chart of spending by year. ECharts draws it, and animates between the steps in timeline.ts. */

import * as echarts from "echarts/core";
import { colors, initChart } from "../echarts";
import { formatDollars, type YearCost } from "./data";
import type { Step } from "./timeline";

// Sizes on the finished chart, in pixels.
const lineWidth = 2;
const pointSize = 9;

/** Creates the chart. Returns a function that shows a step of the timeline. */
export const createChart = (container: HTMLElement, data: YearCost[]) => {
  const chart = initChart(
    container,
    "Line chart of inflation-adjusted US health spending per person by year. The data is also in the table below.",
  );

  // What stays the same throughout.
  chart.setOption({
    animationEasingUpdate: "linear",
    grid: { top: 40, right: 72, bottom: 32, left: 48 },
    title: { text: `${data[0].dollarYear} dollars per person`, left: 0 },
    tooltip: {
      trigger: "axis",
      formatter: ([{ dataIndex }]: { dataIndex: number }[]) => {
        const { year, real, nominal } = data[dataIndex];
        return `<strong>${formatDollars(real)}</strong><br>${year}<br>${formatDollars(nominal)} at the time`;
      },
    },
    xAxis: {
      type: "value",
      minInterval: 1,
      // Fewer years on phones, so that the labels don't run together.
      splitNumber: container.clientWidth < 500 ? 3 : 5,
      splitLine: { show: false },
      axisLabel: {
        formatter: String,
        showMinLabel: false,
        showMaxLabel: false,
      },
    },
    yAxis: {
      type: "value",
      min: 0,
      axisLabel: {
        formatter: (amount: number) => `$${amount / 1000}k`,
        showMaxLabel: false,
      },
    },
    series: [
      {
        id: "line",
        type: "line",
        showSymbol: false,
        clip: false,
        itemStyle: { color: colors.line },
        lineStyle: { cap: "round", join: "round" },
      },
      {
        id: "tip",
        type: "scatter",
        clip: false,
        // Above the line, which is 2 by default.
        z: 3,
        itemStyle: { color: colors.point, opacity: 1 },
        label: {
          position: "right",
          color: colors.ink,
          fontWeight: 500,
          formatter: formatDollars(data[data.length - 1].real),
        },
        tooltip: { show: false },
      },
    ],
  });

  return (step: Step) => {
    const tip = [step.xTip, step.yTip];
    const fade = (color: string) =>
      echarts.color.modifyAlpha(color, step.axesOpacity);
    const axisStyle = {
      axisLabel: { color: fade(colors.ink) },
      axisLine: { lineStyle: { color: fade(colors.axis) } },
      axisTick: { lineStyle: { color: fade(colors.axis) } },
      splitLine: { lineStyle: { color: fade(colors.grid) } },
    };

    chart.setOption({
      animationDurationUpdate: step.duration,
      title: {
        textStyle: {
          color: fade(colors.muted),
          fontSize: 13,
          fontWeight: "normal",
        },
      },
      tooltip: { show: step.finished },
      xAxis: { ...axisStyle, min: step.xMin, max: step.xMax },
      yAxis: { ...axisStyle, max: step.yMax },
      series: [
        {
          id: "line",
          // Years to come wait at the tip, so that the line grows out of it.
          data: data.map((d, i) =>
            i <= step.yearsShown ? [d.year, d.real] : tip,
          ),
          lineStyle: { width: lineWidth * step.zoom },
        },
        {
          id: "tip",
          data: [tip],
          symbolSize: pointSize * step.zoom,
          label: { show: step.finished },
        },
      ],
    });
  };
};
