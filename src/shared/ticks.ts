/** Works out which values to label on the axes, and how visible each is, so that they fade in and out as the view changes. */

import { range, tickStep } from "d3-array";
import type { Size } from "./plot";

// Change this to adjust the fading. In milliseconds.
const fadeDuration = 400;
// How far past the edges of the chart values can be, as a fraction of its size. This gives a value that's right on an edge time to fade.
const edgeMargin = 0.005;
// How often to check which values are shown, in milliseconds.
const sampleInterval = 10;

type Domain = [min: number, max: number];

/** How visible each value is, from 0 to 1. */
export type Opacities = Map<number, number>;

export interface Ticks {
  x: Opacities;
  y: Opacities;
}

/** When a value is shown. */
interface Span {
  value: number;
  start: number;
  end: number;
}

const tickValues = ([min, max]: Domain, count: number) => {
  const step = tickStep(min, max, count);
  const margin = (max - min) * edgeMargin;
  const first = Math.ceil((min - margin) / step) * step;
  return range(first, max + margin, step);
};

/** Goes through the whole animation to find when each value is shown. */
const findSpans = (duration: number, valuesAt: (time: number) => number[]) => {
  const spans: Span[] = [];
  let current = new Map<number, Span>();
  for (const sample of range(0, duration + sampleInterval, sampleInterval)) {
    const time = Math.min(sample, duration);
    const next = new Map<number, Span>();
    for (const value of valuesAt(time)) {
      let span = current.get(value);
      if (!span) {
        // What's there at the start and end doesn't need to fade.
        span = { value, start: time || -Infinity, end: Infinity };
        spans.push(span);
      }
      next.set(value, span);
    }
    for (const [value, span] of current) {
      if (!next.has(value)) span.end = time - sampleInterval;
    }
    current = next;
  }
  return spans;
};

/** Values finish fading out just before they're replaced, then the new ones fade in, so that their labels don't overlap. */
const fadeAt = (spans: Span[], time: number): Opacities =>
  new Map(
    spans
      .filter(({ start, end }) => start < time && time < end)
      .map(({ value, start, end }) => [
        value,
        Math.min(1, (time - start) / fadeDuration, (end - time) / fadeDuration),
      ]),
  );

/** Returns a function that gives the ticks at a time, based on the years and amounts that are visible throughout the animation. */
export const createTicks = (
  duration: number,
  domainsAt: (time: number) => { x: Domain; y: Domain },
) => {
  const findYears = (count: number) =>
    findSpans(duration, (time) =>
      // No partial years.
      tickValues(domainsAt(time).x, count).filter(Number.isInteger),
    );
  const years = findYears(5);
  // Fewer years on phones, so that the labels don't run together.
  const yearsOnPhones = findYears(3);
  const amounts = findSpans(duration, (time) =>
    tickValues(domainsAt(time).y, 5),
  );

  return (time: number, { width }: Size): Ticks => ({
    x: fadeAt(width < 500 ? yearsOnPhones : years, time),
    y: fadeAt(amounts, time),
  });
};
