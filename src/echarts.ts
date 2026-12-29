/** What the charts have in common: the parts of ECharts they use, and their styling. */

import { LineChart, ScatterChart } from "echarts/charts";
import {
  AriaComponent,
  GridComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import * as echarts from "echarts/core";
import { SVGRenderer } from "echarts/renderers";

echarts.use([
  LineChart,
  ScatterChart,
  AriaComponent,
  GridComponent,
  TitleComponent,
  TooltipComponent,
  SVGRenderer,
]);

const cssColor = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Change these in styles.css.
export const colors = {
  ink: cssColor("--ink"),
  muted: cssColor("--muted"),
  line: cssColor("--line"),
  point: cssColor("--point"),
  axis: cssColor("--axis"),
  grid: cssColor("--grid"),
};

export const fade = (color: string, opacity: number) =>
  echarts.color.modifyAlpha(color, opacity);

/** The colors of an axis, which can be faded. */
export const axisColors = (opacity = 1) => ({
  axisLabel: { color: fade(colors.ink, opacity) },
  axisLine: { lineStyle: { color: fade(colors.axis, opacity) } },
  axisTick: { lineStyle: { color: fade(colors.axis, opacity) } },
  splitLine: { lineStyle: { color: fade(colors.grid, opacity) } },
});

/** Creates a chart in the page's #chart element, with years along the bottom. The tooltip gets the index of the year to describe. */
export const createChart = ({
  description,
  tooltip,
}: {
  /** For screen readers. */
  description: string;
  tooltip: (index: number) => string;
}) => {
  const container = document.querySelector<HTMLElement>("#chart")!;
  const chart = echarts.init(container);
  new ResizeObserver(() => chart.resize()).observe(container);

  chart.setOption({
    // Draw the first view right away, rather than animating it in.
    animationDuration: 0,
    animationEasingUpdate: "linear",
    aria: { enabled: true, label: { description } },
    textStyle: { fontFamily: "IBM Plex Sans, sans-serif", fontSize: 13 },
    tooltip: {
      trigger: "axis",
      formatter: ([{ dataIndex }]: { dataIndex: number }[]) =>
        tooltip(dataIndex),
    },
    xAxis: {
      ...axisColors(),
      nameTextStyle: { color: colors.muted },
      type: "value",
      minInterval: 1,
      // Fewer years on phones, so that the labels don't run together.
      splitNumber: container.clientWidth < 500 ? 3 : 5,
      splitLine: { show: false },
    },
    yAxis: {
      ...axisColors(),
      nameTextStyle: { color: colors.muted },
      type: "value",
    },
  });
  return chart;
};
