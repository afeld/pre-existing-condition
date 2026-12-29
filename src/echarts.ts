/** ECharts with only the parts these charts use, to keep the download smaller, and what the charts have in common. */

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

// These match styles.css.
export const colors = {
  ink: "#1e2a39",
  muted: "#4b5d74",
  line: "#c04b35",
  point: "#8c2d1b",
  axis: "#8fa0b6",
  grid: "#cfd8e4",
};

/** Creates an empty chart that resizes with its container. The description is for screen readers. */
export const initChart = (container: HTMLElement, description: string) => {
  const chart = echarts.init(container);
  new ResizeObserver(() => chart.resize()).observe(container);
  chart.setOption({
    // Draw the first view right away, rather than animating it in.
    animationDuration: 0,
    aria: { enabled: true, label: { description } },
    textStyle: { fontFamily: "IBM Plex Sans, sans-serif", fontSize: 13 },
  });
  return chart;
};

export const prefersReducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Shows each step in turn, taking its duration (in milliseconds) to animate to it. ECharts doesn't animate everything (such as a line's thickness), and skips animating large changes, so many small steps are smoother than a few big ones. */
export const playSteps = async <Step extends { duration: number }>(
  steps: Step[],
  show: (step: Step) => void,
) => {
  for (const step of steps) {
    show(step);
    await new Promise((resolve) => setTimeout(resolve, step.duration));
  }
};
