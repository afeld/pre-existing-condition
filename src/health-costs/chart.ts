/** The line chart of spending by year. timeline.ts works out what to show at each moment. */

import { axisColors, colors, createChart, fade } from "../shared/echarts";
import { play } from "../shared/player";
import { formatDollars, type YearCost } from "./data";
import { createTimeline, createView } from "./timeline";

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

  const { duration, yearsShownAt } = createTimeline(data);
  play(chart, duration, (time, finished) => {
    const view = createView(data, yearsShownAt(time));
    const tip = [view.xTip, view.yTip];
    const axis = axisColors(view.axesOpacity);
    return {
      title: {
        textStyle: {
          color: fade(colors.muted, view.axesOpacity),
          fontSize: 13,
          fontWeight: "normal",
        },
      },
      xAxis: { ...axis, min: view.xMin, max: view.xMax },
      yAxis: { ...axis, max: view.yMax },
      series: [
        {
          id: "line",
          data: [
            ...data
              .slice(0, Math.ceil(view.yearsShown))
              .map((d) => [d.year, d.real]),
            tip,
          ],
          lineStyle: { width: view.lineWidth },
        },
        {
          id: "tip",
          data: [tip],
          symbolSize: view.pointSize,
          label: { show: finished },
        },
      ],
    };
  });
};
