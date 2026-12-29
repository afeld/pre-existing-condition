/**
 * The timeline of the animation that plays when the page loads. The steps:
 *
 * 1. Hold: only the first point shows, in the middle of the canvas.
 * 2. Grow: the line grows from there to the right edge, covering the first few years.
 * 3. Recenter: the line keeps growing in time, with its tip staying at the right edge, while its start moves from the middle to the left until the line is full width.
 * 4. Follow: the axes fade in. The line keeps growing in time, and the view zooms out to keep it full width.
 *
 * This module decides what should be happening at each moment. view.ts turns that into positions, and chart.ts draws it.
 */

import * as d3 from "d3";

// How long each step takes, in milliseconds. Change these to adjust the speed.
const holdDuration = 2000;
const growDuration = 11200;
const recenterDuration = 12000;
const followDuration = 14000;
// Happens at the start of the follow step, rather than adding to it.
const axesFadeDuration = 2400;

// When each step starts.
const growStart = holdDuration;
const recenterStart = growStart + growDuration;
const followStart = recenterStart + recenterDuration;
const end = followStart + followDuration;

/** How many years the line covers by the time it reaches the right edge. */
export const yearsToReachEdge = 3;

export interface IntroFrame {
  /** How many years the line covers, including a fraction of one. */
  yearsShown: number;
  /** How far the line's start has moved from the middle to the left, from 0 to 1. */
  recentered: number;
  axesOpacity: number;
  finished: boolean;
}

/** How far through a period the animation is, from 0 (not started) to 1 (done). */
const progressThrough = (elapsed: number, start: number, duration: number) =>
  Math.max(0, Math.min(1, (elapsed - start) / duration));

/**
 * How many years the line covers at a given moment. The first years go by slowly, since they fill half the canvas on their own. The pace picks up while recentering, then stays constant while the axes are visible.
 */
const yearsShownAt = (elapsed: number, totalYears: number) => {
  const growing = progressThrough(elapsed, growStart, growDuration);
  const recentering = progressThrough(elapsed, recenterStart, recenterDuration);
  const following = progressThrough(elapsed, followStart, followDuration);

  // Paces are in years per millisecond.
  const slowPace = yearsToReachEdge / growDuration;
  // The pace that gets to the last year right at the end. While speeding up steadily, the average is halfway between the two paces.
  const fastPace =
    (totalYears - yearsToReachEdge - (slowPace * recenterDuration) / 2) /
    (recenterDuration / 2 + followDuration);

  const yearsFromGrowing = yearsToReachEdge * growing;
  const yearsFromRecentering =
    recenterDuration *
    (slowPace * recentering + ((fastPace - slowPace) * recentering ** 2) / 2);
  const yearsFromFollowing = fastPace * followDuration * following;

  // Avoids going past the last year from rounding.
  return Math.min(
    totalYears,
    yearsFromGrowing + yearsFromRecentering + yearsFromFollowing,
  );
};

/** What the chart should show at a given moment. */
const frameAt = (elapsed: number, totalYears: number): IntroFrame => {
  const finished = elapsed >= end;
  return {
    yearsShown: finished ? totalYears : yearsShownAt(elapsed, totalYears),
    recentered: d3.easeCubicInOut(
      progressThrough(elapsed, recenterStart, recenterDuration),
    ),
    axesOpacity: progressThrough(elapsed, followStart, axesFadeDuration),
    finished,
  };
};

/** Draws each frame until the end, then calls onEnd. Returns a function that stops it. */
export const playIntro = ({
  startTime,
  totalYears,
  drawFrame,
  onEnd,
}: {
  startTime: number;
  totalYears: number;
  drawFrame: (frame: IntroFrame) => void;
  onEnd: () => void;
}) => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const update = () => {
    // Skip to the end for people who prefer reduced motion.
    const elapsed = reducedMotion ? end : performance.now() - startTime;
    const frame = frameAt(elapsed, totalYears);
    drawFrame(frame);
    if (!frame.finished) return;
    timer.stop();
    onEnd();
  };

  const timer = d3.timer(update);
  // Draw right away, so that the finished chart doesn't flash first.
  update();
  return () => timer.stop();
};
