/** The line chart of spending by year, drawn at the container's width so that text stays readable on small screens. */

import * as d3 from "d3";
import { formatDollars, type YearCost } from "./data";
import { addHoverLayer } from "./hover";
import { playIntro, revealData } from "./intro";

const margin = { top: 28, right: 72, bottom: 32, left: 48 };

/** The scales partway through the intro's expansion, from 0 (the first point is in the middle of the canvas) to 1 (the data fills it). The right and top edges stay put. */
const createScales = (
  data: YearCost[],
  width: number,
  height: number,
  expansion: number,
) => {
  const y = d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.real)!])
    .nice();
  const bottom = height - margin.bottom;
  // Where $0 has to be for the first point to be halfway down.
  const firstShare = data[0].real / y.domain()[1];
  const startBottom = (height / 2 - margin.top * firstShare) / (1 - firstShare);

  return {
    x: d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => d.year) as [number, number])
      .range([
        d3.interpolateNumber(width / 2, margin.left)(expansion),
        width - margin.right,
      ]),
    y: y.range([
      d3.interpolateNumber(startBottom, bottom)(expansion),
      margin.top,
    ]),
  };
};

export type Scales = ReturnType<typeof createScales>;
export type Svg = d3.Selection<SVGSVGElement, unknown, null, undefined>;

/** Few enough years that their labels don't overlap. */
const yearTickCount = (plotWidth: number) => {
  if (plotWidth < 110) return 2;
  if (plotWidth < 330) return 4;
  return 8;
};

const drawAxes = (svg: Svg, data: YearCost[]) => {
  const axes = svg.append("g");
  const unitLabel = axes
    .append("text")
    .attr("class", "unit-label")
    .attr("y", 14)
    .text(`${data[0].dollarYear} dollars per person`);
  const yAxis = axes.append("g").attr("class", "grid");
  const xAxis = axes.append("g").attr("class", "axis");

  // Called on each frame of the intro, as the scales change.
  return ({ x, y }: Scales, opacity: number) => {
    const [left, right] = x.range();
    const [bottom] = y.range();

    axes.style("opacity", opacity);
    unitLabel.attr("x", left - margin.left + 4);
    yAxis
      .attr("transform", `translate(${left},0)`)
      .call(
        d3
          .axisLeft(y)
          .ticks(5)
          .tickSize(left - right)
          .tickFormat(d3.format("$~s")),
      )
      .call((axis) => axis.select(".domain").remove());
    xAxis.attr("transform", `translate(0,${bottom})`).call(
      d3
        .axisBottom(x)
        .ticks(yearTickCount(right - left))
        .tickFormat(d3.format("d")),
    );
  };
};

const drawLine = (svg: Svg, data: YearCost[]) => {
  const path = svg.append("path").attr("class", "series-line");
  const point = svg
    .append("circle")
    .attr("class", "series-point")
    .attr("r", 4.5);
  const endLabel = svg
    .append("text")
    .attr("class", "end-label")
    .text(formatDollars(data[data.length - 1].real));

  // Called on each frame of the intro, with the point leading the line.
  return ({ x, y }: Scales, progress: number) => {
    const line = d3
      .line<YearCost>()
      .x((d) => x(d.year))
      .y((d) => y(d.real));
    const revealed = revealData(data, progress);
    const last = revealed[revealed.length - 1];

    path.attr("d", line(revealed));
    point.attr("cx", x(last.year)).attr("cy", y(last.real));
    endLabel
      .attr("x", x(last.year) + 8)
      .attr("y", y(last.real) + 4)
      .style("opacity", progress === 1 ? 1 : 0);
  };
};

/** Draws the chart, picking up the intro from startTime. Returns a function that stops the intro. */
export const drawChart = (
  container: HTMLElement,
  data: YearCost[],
  startTime: number,
) => {
  const width = container.clientWidth;
  const height = Math.max(300, Math.min(480, width * 0.55));

  container.replaceChildren();
  const svg = d3
    .select(container)
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("tabindex", 0)
    .attr("role", "img")
    .attr(
      "aria-label",
      "Line chart of inflation-adjusted US health spending per person by year. Use the left and right arrow keys to read each year.",
    );

  const updateAxes = drawAxes(svg, data);
  const updateLine = drawLine(svg, data);

  return playIntro(
    startTime,
    ({ lineProgress, axesOpacity, expansion }) => {
      const scales = createScales(data, width, height, expansion);
      updateAxes(scales, axesOpacity);
      updateLine(scales, lineProgress);
    },
    // Added last, so that hovering doesn't give away the rest of the line.
    () =>
      addHoverLayer(container, svg, data, createScales(data, width, height, 1)),
  );
};
