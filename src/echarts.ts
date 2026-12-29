/** What the charts have in common: the parts of ECharts they use, their styling, and playing their animations. */

import { LineChart, ScatterChart } from "echarts/charts";
import {
  AriaComponent,
  GridComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import * as echarts from "echarts/core";
import { SVGRenderer } from "echarts/renderers";
import { createControls } from "./controls";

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

// ECharts needs a few frames to move things toward each step. In milliseconds.
const shortestStep = 50;

/**
 * Plays an animation by showing each step in turn, taking its duration (in milliseconds, at normal speed) to animate to it. Goes straight to the last step for people who prefer reduced motion, until they restart it.
 *
 * ECharts doesn't animate everything (such as a line's thickness), and skips animating large changes, so many small steps are smoother than a few big ones.
 */
export const playSteps = <Step extends { duration: number }>(
  chart: echarts.EChartsType,
  steps: Step[],
  optionsFor: (step: Step, isLast: boolean) => object,
) => {
  const first = steps[0];
  const last = steps[steps.length - 1];
  let latestRun = 0;

  const show = (step: Step, duration: number) =>
    chart.setOption({
      animationDurationUpdate: duration,
      // Not while animating, so that the mouse doesn't affect recordings.
      tooltip: { show: step === last },
      ...optionsFor(step, step === last),
    });

  const play = async () => {
    const run = ++latestRun;
    let duration = 0;
    for (const step of steps) {
      duration += step.duration / getSpeed();
      // At high speeds, skip steps that would be too short.
      if (duration < shortestStep && step !== first && step !== last) continue;

      // Jump to the first step, rather than animating back to it when restarting.
      show(step, step === first ? 0 : duration);
      await new Promise((resolve) => setTimeout(resolve, duration));
      // Stop if it was restarted in the meantime.
      if (run !== latestRun) return;
      duration = 0;
    }
  };

  const getSpeed = createControls(play);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    show(last, 0);
  } else {
    play();
  }
};
