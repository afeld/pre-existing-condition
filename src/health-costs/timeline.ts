/**
 * The animation that plays when the page loads:
 *
 * 1. Hold: only the first point shows, in the middle of the canvas.
 * 2. Grow: the line grows from there to the right edge, covering the first few years.
 * 3. Recenter: the line keeps growing in time, speeding up, while its start moves from the middle to the left until the line is full width.
 * 4. Follow: the axes fade in. The line keeps growing in time, and the view zooms out to keep it full width.
 *
 * This module lists the steps to go through. chart.ts shows each one, and ECharts animates between them.
 */

import { playSteps, prefersReducedMotion } from "../echarts";
import type { YearCost } from "./data";

// Change these to adjust the animation. Times are in milliseconds.
const holdDuration = 2000;
const growYears = 3;
const growTimePerYear = 3700;
const recenterYears = 10;
const followTimePerYear = 270;
const axesFadeYears = 9;
// ECharts doesn't animate the line's thickness or the axes' opacity, so short steps are needed until the axes have faded in.
const shortStepsPerYear = 5;
const shortStepYears = growYears + recenterYears + axesFadeYears;

export interface Step {
  /** How many years the line covers, including a fraction of one. */
  yearsShown: number;
  /** The year and amount at the end of the line, which can be partway between two years. */
  xTip: number;
  yTip: number;
  /** How long it takes to get here from the previous step. */
  duration: number;
  /** The years at the left and right edges. */
  xMin: number;
  xMax: number;
  /** The amount at the top edge. The bottom is always $0. */
  yMax: number;
  /** How wide a year is compared with the finished chart, where this is 1. */
  zoom: number;
  axesOpacity: number;
  finished: boolean;
}

/** How far a value is from start to start + length, from 0 to 1. */
const progressThrough = (value: number, start: number, length: number) =>
  Math.max(0, Math.min(1, (value - start) / length));

const createStep = (
  data: YearCost[],
  yearsShown: number,
  yearsSincePrevious: number,
): Step => {
  const first = data[0];
  const totalYears = data.length - 1;
  const recentered = progressThrough(yearsShown, growYears, recenterYears);
  const before = data[Math.floor(yearsShown)].real;
  const after = data[Math.ceil(yearsShown)].real;
  const yTip = before + (after - before) * (yearsShown % 1);
  const highest = Math.max(
    yTip,
    ...data.slice(0, Math.floor(yearsShown) + 1).map((d) => d.real),
  );

  // Having as many years before the first point as after it puts it in the middle.
  const xMin = first.year - growYears * (1 - recentered);
  const xMax = first.year + Math.max(yearsShown, growYears);
  // Goes from the slow pace to the fast one while recentering.
  const timePerYear =
    growTimePerYear * (followTimePerYear / growTimePerYear) ** recentered;

  return {
    yearsShown,
    xTip: first.year + yearsShown,
    yTip,
    duration: timePerYear * yearsSincePrevious,
    xMin,
    xMax,
    // Likewise, twice the first point's amount puts it halfway up.
    yMax: Math.max(first.real * 2, highest),
    zoom: totalYears / (xMax - xMin),
    axesOpacity: progressThrough(
      yearsShown,
      growYears + recenterYears,
      axesFadeYears,
    ),
    finished: yearsShown === totalYears,
  };
};

const createSteps = (data: YearCost[]) => {
  const shortSteps = Array.from(
    { length: shortStepYears * shortStepsPerYear + 1 },
    (_, i) => createStep(data, i / shortStepsPerYear, 1 / shortStepsPerYear),
  );
  // ECharts moves gridlines to whole pixels at each step, which looks jittery if the steps are short and the movement is slow.
  const yearlySteps = data
    .map((_, yearsShown) => yearsShown)
    .slice(shortStepYears + 1)
    .map((yearsShown) => createStep(data, yearsShown, 1));

  // Nothing moves on the way to the first step, so its duration is the hold.
  shortSteps[0].duration = holdDuration;
  return [...shortSteps, ...yearlySteps];
};

/** Goes through the steps, or straight to the last one for people who prefer reduced motion. */
export const playTimeline = (data: YearCost[], show: (step: Step) => void) => {
  const steps = createSteps(data);
  if (prefersReducedMotion()) {
    show({ ...steps[steps.length - 1], duration: 0 });
  } else {
    playSteps(steps, show);
  }
};
