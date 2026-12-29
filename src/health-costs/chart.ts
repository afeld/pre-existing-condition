/** The line chart of spending by year. ECharts draws it, and animates between the steps in timeline.ts. */

import { axisColors, colors, createChart, fade } from "../shared/echarts";
import { playSteps } from "../shared/player";
import { formatDollars, type YearCost } from "./data";
import { createSteps } from "./timeline";

export const drawChart = (data: YearCost[]) => {
  const chart = createChart({
    description:
      "Line chart of inflation-adjusted US health spending per person by year. The data is also in the table below.",
    tooltip: (index) => {
      const { year, real, nominal } = data[index];
      return `<strong>${formatDollars(real)}</strong><br>${year}<br>${formatDollars(nominal)} at the time`;
    },
  });

  // What stays the same throughout.
  chart.setOption({
    grid: { top: 40, right: 72, bottom: 32, left: 48 },
    title: { text: `${data[0].dollarYear} dollars per person`, left: 0 },
    xAxis: {
      axisLabel: {
        formatter: String,
        showMinLabel: false,
        showMaxLabel: false,
      },
    },
    yAxis: {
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

  playSteps(chart, createSteps(data), (step, isLast) => {
    const tip = [step.xTip, step.yTip];
    const axis = axisColors(step.axesOpacity);
    return {
      animationEasingUpdate: step.easing,
      title: {
        textStyle: {
          color: fade(colors.muted, step.axesOpacity),
          fontSize: 13,
          fontWeight: "normal",
        },
      },
      xAxis: { ...axis, min: step.xMin, max: step.xMax },
      yAxis: { ...axis, max: step.yMax },
      series: [
        {
          id: "line",
          // Years to come wait at the tip, so that the line grows out of it.
          data: data.map((d, i) =>
            i <= step.yearsShown ? [d.year, d.real] : tip,
          ),
          lineStyle: { width: step.lineWidth },
        },
        {
          id: "tip",
          data: [tip],
          symbolSize: step.pointSize,
          label: { show: isLast },
        },
      ],
    };
  });
};
