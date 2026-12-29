/**
 * The animation that plays when the page loads:
 *
 * 1. Hold: only the first point shows, in the middle of the canvas.
 * 2. Grow: the line grows from there to the right edge, covering the first few years.
 * 3. Recenter: the line keeps growing in time, speeding up, while its start moves from the middle to the left until the line is full width.
 * 4. Follow: the axes fade in. The line keeps growing in time, and the view zooms out to keep it full width.
 *
 * This module works out what to show at each moment. chart.ts draws it.
 */

import type { YearCost } from "./data";

// Change these to adjust the chart. Times are in milliseconds.
const holdDuration = 2000;
const growYears = 3;
const growTimePerYear = 3700;
const recenterYears = 10;
const followTimePerYear = 270;
const axesFadeYears = 9;
// How much of the line it takes to get up to speed at the start, and to slow to a stop at the end.
const easeInYears = 0.5;
const easeOutYears = 5;
// Sizes on the finished chart, in pixels. They start larger, since the view starts zoomed in.
const lineWidth = 2;
const pointSize = 9;

const arrivalsPerYear = 100;

export interface View {
  /** How many years the line covers, including a fraction of one. */
  yearsShown: number;
  /** The year and amount at the end of the line, which can be partway between two years. */
  xTip: number;
  yTip: number;
  /** The years at the left and right edges. */
  xMin: number;
  xMax: number;
  /** The amount at the top edge. The bottom is always $0. */
  yMax: number;
  lineWidth: number;
  pointSize: number;
  axesOpacity: number;
}

/** How far a value is from start to start + length, from 0 to 1. */
const progressThrough = (value: number, start: number, length: number) =>
  Math.max(0, Math.min(1, (value - start) / length));

/** The extra time that easing takes, in years at full speed, up to a distance from where the line is stopped. The speed changes at a constant rate. */
const easingTime = (distance: number, easeYears: number) =>
  distance < easeYears
    ? 2 * Math.sqrt(easeYears * Math.max(0, distance)) - distance
    : easeYears;

const recenteredAt = (yearsShown: number) =>
  progressThrough(yearsShown, growYears, recenterYears);

/** When the line gets to a number of years, for every hundredth of a year. */
const createArrivals = (totalYears: number) => {
  const interval = 1 / arrivalsPerYear;
  let time = holdDuration;
  return Array.from({ length: totalYears * arrivalsPerYear + 1 }, (_, i) => {
    if (i === 0) return time;
    const yearsShown = i * interval;
    const previous = yearsShown - interval;
    const easingIn =
      easingTime(yearsShown, easeInYears) - easingTime(previous, easeInYears);
    const easingOut =
      easingTime(totalYears - previous, easeOutYears) -
      easingTime(totalYears - yearsShown, easeOutYears);
    // Goes from the slow pace to the fast one while recentering.
    const timePerYear =
      growTimePerYear *
      (followTimePerYear / growTimePerYear) ** recenteredAt(yearsShown);
    time += timePerYear * (interval + easingIn + easingOut);
    return time;
  });
};

/** Returns the animation's duration, and a function that gives how many years the line covers at a time. */
export const createTimeline = (data: YearCost[]) => {
  const totalYears = data.length - 1;
  const arrivals = createArrivals(totalYears);
  // A whole number so that the end of the timeline slider is exactly the end.
  const duration = Math.ceil(arrivals[arrivals.length - 1]);

  const yearsShownAt = (time: number) => {
    if (time <= holdDuration) return 0;
    const next = arrivals.findIndex((arrival) => arrival >= time);
    if (next === -1) return totalYears;
    const previous = next - 1;
    const partway =
      (time - arrivals[previous]) / (arrivals[next] - arrivals[previous]);
    return (previous + partway) / arrivalsPerYear;
  };
  return { duration, yearsShownAt };
};

export const createView = (data: YearCost[], yearsShown: number): View => {
  const first = data[0];
  const totalYears = data.length - 1;
  const before = data[Math.floor(yearsShown)].real;
  const after = data[Math.ceil(yearsShown)].real;
  const yTip = before + (after - before) * (yearsShown % 1);
  const highest = Math.max(
    yTip,
    ...data.slice(0, Math.floor(yearsShown) + 1).map((d) => d.real),
  );

  // Having as many years before the first point as after it puts it in the middle.
  const xMin = first.year - growYears * (1 - recenteredAt(yearsShown));
  const xMax = first.year + Math.max(yearsShown, growYears);
  // How wide a year is compared with the finished chart.
  const zoom = totalYears / (xMax - xMin);

  return {
    yearsShown,
    xTip: first.year + yearsShown,
    yTip,
    xMin,
    xMax,
    // Likewise, twice the first point's amount puts it halfway up.
    yMax: Math.max(first.real * 2, highest),
    lineWidth: lineWidth * zoom,
    pointSize: pointSize * zoom,
    axesOpacity: progressThrough(
      yearsShown,
      growYears + recenterYears,
      axesFadeYears,
    ),
  };
};
