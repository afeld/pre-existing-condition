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

// ECharts moves gridlines and ticks to whole pixels, which looks jittery when they're moving slowly. This moves them back.
echarts.registerPostUpdate((_, api) => {
  const chart = echarts.getInstanceByDom(api.getDom())!;
  chart.getZr().storage.traverse((element) => {
    const [type, value] = String(element.anid).split("_");
    if (!(element instanceof echarts.graphic.Line)) return;
    if (type !== "line" && type !== "ticks") return;
    if (value === undefined) return;
    const { x1, x2 } = element.shape;
    if (x1 === x2) {
      const x = chart.convertToPixel("xAxis", Number(value));
      element.setShape({ x1: x, x2: x });
    } else {
      const y = chart.convertToPixel("yAxis", Number(value));
      element.setShape({ y1: y, y2: y });
    }
  });
});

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
    // player.ts does the animation, by drawing every frame.
    animation: false,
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
