/** The animation that plays when the page loads: the first point in the middle, then the line growing to the right edge, then the line expanding to fill the canvas, then the axes fading in. */

import * as d3 from "d3";
import type { YearCost } from "./data";

// Milliseconds since the start of the animation.
const lineStart = 500;
const lineEnd = 3300;
const expansionEnd = 6300;
const axesEnd = 6900;

const lineProgress = d3.scaleLinear().domain([lineStart, lineEnd]).clamp(true);
const axesOpacity = d3
  .scaleLinear()
  .domain([expansionEnd, axesEnd])
  .clamp(true);
// Starts when the line reaches the right edge.
const expansionProgress = d3
  .scaleLinear()
  .domain([lineEnd, expansionEnd])
  .clamp(true);

export interface IntroFrame {
  /** How much of the time span the line covers, from 0 to 1. */
  lineProgress: number;
  axesOpacity: number;
  /** How far the line has expanded to fill the canvas, from 0 to 1. */
  expansion: number;
}

/** The points up to partway through the time span, ending with one interpolated between years. */
export const revealData = (data: YearCost[], progress: number) => {
  const position = progress * (data.length - 1);
  const index = Math.floor(position);
  const revealed = data.slice(0, index + 1);
  if (position > index) {
    revealed.push(
      d3.interpolateObject(data[index], data[index + 1])(position - index),
    );
  }
  return revealed;
};

/** Draws each frame until the end, then calls onEnd. Returns a function that stops it. */
export const playIntro = (
  startTime: number,
  drawFrame: (frame: IntroFrame) => void,
  onEnd: () => void,
) => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const update = () => {
    const elapsed = reducedMotion ? axesEnd : performance.now() - startTime;
    drawFrame({
      lineProgress: lineProgress(elapsed),
      axesOpacity: axesOpacity(elapsed),
      expansion: d3.easeCubicInOut(expansionProgress(elapsed)),
    });
    if (elapsed < axesEnd) return;
    timer.stop();
    onEnd();
  };

  const timer = d3.timer(update);
  // Draw right away, so that the finished chart doesn't flash first.
  update();
  return () => timer.stop();
};
