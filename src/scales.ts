/** The scales that map data to pixels. */

import * as d3 from "d3";
import { plotHeight, plotWidth } from "./canvas";
import type { Datum } from "./data";

export type LinearScale = d3.ScaleLinear<number, number>;
export type TimeScale = d3.ScaleTime<number, number>;

export const createScales = (data: Datum[]) => {
  const xBase = d3
    .scaleTime()
    .domain(d3.extent(data, (d) => d.date) as [Date, Date])
    .range([0, plotWidth]);

  const yMax = d3.max(data, (d) => d.insuredPct)!;
  const yBase = d3
    .scaleLinear()
    .domain([0, Math.ceil(yMax + 1)])
    .nice()
    .range([plotHeight, 0]);

  return { x: xBase.copy(), y: yBase.copy() };
};
