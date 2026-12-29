/** What part of the data is visible, and where it sits on the canvas, at each moment of the intro. */

import * as d3 from "d3";
import type { YearCost } from "./data";
import { yearsToReachEdge, type IntroFrame } from "./intro";

export const margin = { top: 28, right: 72, bottom: 32, left: 48 };

export interface Size {
  width: number;
  height: number;
}

/** The data for the years shown so far, ending with a point interpolated between two years. */
export const revealData = (data: YearCost[], yearsShown: number) => {
  const index = Math.floor(yearsShown);
  const revealed = data.slice(0, index + 1);
  if (yearsShown > index && index + 1 < data.length) {
    revealed.push(
      d3.interpolateObject(data[index], data[index + 1])(yearsShown - index),
    );
  }
  return revealed;
};

/**
 * The scales that position the line for a frame.
 *
 * - The latest visible year is always at the right edge, and the highest visible value at the top. Both increase as the line grows, which zooms out.
 * - The first point moves from the middle of the canvas to where it belongs on a full-size chart that starts at $0.
 */
export const createScales = (
  data: YearCost[],
  { width, height }: Size,
  { yearsShown, recentered }: Pick<IntroFrame, "yearsShown" | "recentered">,
) => {
  const first = data[0];
  // Before the line reaches the right edge, the view stays still and leaves room for the years to come.
  const visible = revealData(data, Math.max(yearsShown, yearsToReachEdge));
  const lastYear = visible[visible.length - 1].year;
  const highest = d3.max(visible, (d) => d.real)!;

  const bottom = height - margin.bottom;
  const fullSizeY = d3
    .scaleLinear()
    .domain([0, highest])
    .range([bottom, margin.top]);

  const firstX = d3.interpolateNumber(width / 2, margin.left)(recentered);
  const firstY = d3.interpolateNumber(
    height / 2,
    fullSizeY(first.real),
  )(recentered);

  // Where $0 falls, given the positions of the first and highest values.
  const zeroY = d3
    .scaleLinear()
    .domain([first.real, highest])
    .range([firstY, margin.top])(0);

  return {
    x: d3
      .scaleLinear()
      .domain([first.year, lastYear])
      .range([firstX, width - margin.right]),
    y: d3.scaleLinear().domain([0, highest]).range([zeroY, margin.top]),
  };
};

export type Scales = ReturnType<typeof createScales>;

/** How zoomed in a frame is: how wide a year is compared with the finished chart, where this is 1. */
export const zoomLevel = (data: YearCost[], { width }: Size, { x }: Scales) => {
  const yearWidth = x(1) - x(0);
  const finalYearWidth =
    (width - margin.left - margin.right) / (data.length - 1);
  return yearWidth / finalYearWidth;
};
