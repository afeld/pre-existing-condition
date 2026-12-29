/** The line chart of spending by year, drawn at the container's width so that text stays readable on small screens. */

import * as d3 from "d3";
import { formatDollars, type YearCost } from "./data";
import { addHoverLayer } from "./hover";
import { playIntro, revealData } from "./intro";

const margin = { top: 28, right: 72, bottom: 32, left: 48 };

const createScales = (data: YearCost[], width: number, height: number) => ({
  x: d3
    .scaleLinear()
    .domain(d3.extent(data, (d) => d.year) as [number, number])
    .range([margin.left, width - margin.right]),
  y: d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.real)!])
    .nice()
    .range([height - margin.bottom, margin.top]),
});

export type Scales = ReturnType<typeof createScales>;
export type Svg = d3.Selection<SVGSVGElement, unknown, null, undefined>;

const drawAxes = (
  svg: Svg,
  data: YearCost[],
  { x, y }: Scales,
  width: number,
) => {
  const [bottom] = y.range();
  const axes = svg.append("g");

  axes
    .append("text")
    .attr("class", "unit-label")
    .attr("x", 4)
    .attr("y", 14)
    .text(`${data[0].dollarYear} dollars per person`);

  axes
    .append("g")
    .attr("class", "grid")
    .attr("transform", `translate(${margin.left},0)`)
    .call(
      d3
        .axisLeft(y)
        .ticks(5)
        .tickSize(-(width - margin.left - margin.right))
        .tickFormat(d3.format("$~s")),
    )
    .call((axis) => axis.select(".domain").remove());

  axes
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${bottom})`)
    .call(
      d3
        .axisBottom(x)
        .ticks(width < 500 ? 4 : 8)
        .tickFormat(d3.format("d")),
    );

  return axes;
};

const drawLine = (svg: Svg, data: YearCost[], { x, y }: Scales) => {
  const line = d3
    .line<YearCost>()
    .x((d) => x(d.year))
    .y((d) => y(d.real));

  const path = svg.append("path").attr("class", "series-line");
  const point = svg
    .append("circle")
    .attr("class", "series-point")
    .attr("r", 4.5);

  // Called on each frame of the intro, with the point leading the line.
  return (progress: number) => {
    const revealed = revealData(data, progress);
    const last = revealed[revealed.length - 1];
    path.attr("d", line(revealed));
    point.attr("cx", x(last.year)).attr("cy", y(last.real));
  };
};

const drawEndLabel = (svg: Svg, data: YearCost[], { x, y }: Scales) => {
  const latest = data[data.length - 1];
  svg
    .append("text")
    .attr("class", "end-label")
    .attr("x", x(latest.year) + 8)
    .attr("y", y(latest.real) + 4)
    .text(formatDollars(latest.real));
};

/** Draws the chart, picking up the intro from startTime. Returns a function that stops the intro. */
export const drawChart = (
  container: HTMLElement,
  data: YearCost[],
  startTime: number,
) => {
  const width = container.clientWidth;
  const height = Math.max(300, Math.min(480, width * 0.55));
  const scales = createScales(data, width, height);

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

  const axes = drawAxes(svg, data, scales, width);
  const updateLine = drawLine(svg, data, scales);

  return playIntro(
    startTime,
    ({ lineProgress, axesOpacity }) => {
      updateLine(lineProgress);
      axes.style("opacity", axesOpacity);
    },
    () => {
      drawEndLabel(svg, data, scales);
      // Added last, so that hovering doesn't give away the rest of the line.
      addHoverLayer(container, svg, data, scales);
    },
  );
};
