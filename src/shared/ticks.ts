/** Works out which values to label on the axes, and how visible each is, so that they fade in and out as the view changes. */

import { range, tickStep } from "d3-array";
import type { Size } from "./plot";

// Change this to adjust the fading. In milliseconds.
const fadeDuration = 400;
// How far past the edges of the chart values can be, as a fraction of its size. This gives a value that's right on an edge time to fade.
const edgeMargin = 0.005;
// How far apart to check which values are shown, in milliseconds.
const sampleInterval = 10;

type Domain = [min: number, max: number];

/** How visible each value is, from 0 to 1. */
export type Opacities = Map<number, number>;

export interface Ticks {
  x: Opacities;
  y: Opacities;
}

const tickValues = ([min, max]: Domain, count: number) => {
  const step = tickStep(min, max, count);
  const margin = (max - min) * edgeMargin;
  const first = Math.ceil((min - margin) / step) * step;
  return range(first, max + margin, step);
};

/** Makes each value more visible the further it is in time from a moment when it isn't shown. Values finish fading out just before they're replaced, then the new ones fade in, so that their labels don't overlap. */
const fade = (
  time: number,
  valuesAt: (time: number) => number[],
): Opacities => {
  const opacities = new Map(valuesAt(time).map((value) => [value, 1]));
  for (const offset of range(-fadeDuration, fadeDuration, sampleInterval)) {
    const shown = new Set(valuesAt(time + offset));
    const opacity = Math.abs(offset) / fadeDuration;
    for (const [value, current] of opacities) {
      if (!shown.has(value)) opacities.set(value, Math.min(current, opacity));
    }
  }
  return opacities;
};

/** Returns a function that gives the ticks at a time, based on the years and amounts that are visible throughout the animation. */
export const createTicks =
  (duration: number, domainsAt: (time: number) => { x: Domain; y: Domain }) =>
  (time: number, { width }: Size): Ticks => {
    // Fewer years on phones, so that the labels don't run together.
    const yearCount = width < 500 ? 3 : 5;
    // What's there at the start and end doesn't need to fade.
    const viewAt = (t: number) => domainsAt(Math.max(0, Math.min(duration, t)));
    return {
      // No partial years.
      x: fade(time, (t) =>
        tickValues(viewAt(t).x, yearCount).filter(Number.isInteger),
      ),
      y: fade(time, (t) => tickValues(viewAt(t).y, 5)),
    };
  };
