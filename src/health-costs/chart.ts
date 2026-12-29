/** The line chart of spending by year, drawn at the container's width so that text stays readable on small screens. */

import * as d3 from "d3";
import { formatDollars, type YearCost } from "./data";
import { addHoverLayer } from "./hover";
import { playIntro } from "./intro";
import {
  createScales,
  margin,
  revealData,
  type Scales,
  type Size,
  zoomLevel,
} from "./view";

export type Svg = d3.Selection<SVGSVGElement, unknown, null, undefined>;

const createSvg = (container: HTMLElement, { width, height }: Size): Svg =>
  d3
    .select(container)
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("tabindex", 0)
    .attr("role", "img")
    .attr(
      "aria-label",
      "Line chart of inflation-adjusted US health spending per person by year. Use the left and right arrow keys to read each year.",
    );

const drawAxes = (svg: Svg, data: YearCost[], { width, height }: Size) => {
  const bottom = height - margin.bottom;
  const axes = svg.append("g");
  axes
    .append("text")
    .attr("class", "unit-label")
    .attr("x", 4)
    .attr("y", 14)
    .text(`${data[0].dollarYear} dollars per person`);
  const yAxis = axes
    .append("g")
    .attr("class", "grid")
    .attr("transform", `translate(${margin.left},0)`);
  const xAxis = axes
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${bottom})`);

  // Called on each frame, since the visible years and values change.
  return ({ x, y }: Scales, opacity: number) => {
    axes.style("opacity", opacity);
    // They only appear once the line is full width, so there's nothing to position before that.
    if (opacity === 0) return;

    yAxis
      .call(
        d3
          .axisLeft(y)
          .ticks(5)
          .tickSize(-(width - margin.left - margin.right))
          .tickFormat(d3.format("$~s")),
      )
      .call((axis) => axis.select(".domain").remove());
    xAxis.call(
      d3
        .axisBottom(x)
        .ticks(width < 500 ? 3 : 8)
        .tickFormat(d3.format("d")),
    );
  };
};

// Sizes on the finished chart, in pixels.
const lineWidth = 2;
const pointRadius = 4.5;

const drawLine = (svg: Svg, data: YearCost[]) => {
  const path = svg.append("path").attr("class", "series-line");
  const point = svg.append("circle").attr("class", "leading-point");

  // Called on each frame, with the point leading the line. Both get thinner as the view zooms out, as if they were physical objects.
  return ({ x, y }: Scales, yearsShown: number, zoom: number) => {
    const line = d3
      .line<YearCost>()
      .x((d) => x(d.year))
      .y((d) => y(d.real));
    const revealed = revealData(data, yearsShown);
    const latest = revealed[revealed.length - 1];

    path.attr("d", line(revealed)).style("stroke-width", lineWidth * zoom);
    point
      .attr("cx", x(latest.year))
      .attr("cy", y(latest.real))
      .attr("r", pointRadius * zoom);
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
  const size = { width, height };
  const totalYears = data.length - 1;

  container.replaceChildren();
  const svg = createSvg(container, size);
  const updateAxes = drawAxes(svg, data, size);
  const updateLine = drawLine(svg, data);

  return playIntro({
    startTime,
    totalYears,
    drawFrame: (frame) => {
      const scales = createScales(data, size, frame);
      updateAxes(scales, frame.axesOpacity);
      updateLine(scales, frame.yearsShown, zoomLevel(data, size, scales));
    },
    // Added last, so that they don't give away the rest of the line.
    onEnd: () => {
      const scales = createScales(data, size, {
        yearsShown: totalYears,
        recentered: 1,
      });
      drawEndLabel(svg, data, scales);
      addHoverLayer(container, svg, data, scales);
    },
  });
};
