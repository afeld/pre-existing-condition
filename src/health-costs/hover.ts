/** The crosshair and tooltip that follow the pointer or the arrow keys. */

import * as d3 from "d3";
import type { Svg } from "./chart";
import { formatDollars, type YearCost } from "./data";
import type { Scales } from "./view";

export const addHoverLayer = (
  container: HTMLElement,
  svg: Svg,
  data: YearCost[],
  { x, y }: Scales,
) => {
  const [bottom, top] = y.range();
  const crosshair = svg
    .append("line")
    .attr("class", "crosshair")
    .attr("y1", top)
    .attr("y2", bottom);
  const marker = svg
    .append("circle")
    .attr("class", "series-point")
    .attr("r", 5);
  const tooltip = d3
    .select(container)
    .append("div")
    .attr("class", "tooltip")
    .attr("aria-live", "polite");
  const bisect = d3.bisector((d: YearCost) => d.year).center;
  let index = data.length - 1;

  const setVisible = (visible: boolean) => {
    for (const element of [crosshair, marker, tooltip]) {
      element.style("opacity", visible ? 1 : 0);
    }
  };

  const show = (newIndex: number) => {
    index = Math.max(0, Math.min(data.length - 1, newIndex));
    const d = data[index];
    crosshair.attr("x1", x(d.year)).attr("x2", x(d.year));
    marker.attr("cx", x(d.year)).attr("cy", y(d.real));
    tooltip.html(
      `<strong>${formatDollars(d.real)}</strong><br>${d.year}<br>${formatDollars(d.nominal)} at the time`,
    );
    setVisible(true);
    // Keep the tooltip inside the chart near either edge.
    const half = tooltip.node()!.offsetWidth / 2;
    const left = Math.max(
      half,
      Math.min(container.clientWidth - half, x(d.year)),
    );
    tooltip.style("left", `${left}px`).style("top", `${y(d.real)}px`);
  };

  const showAtPointer = (event: PointerEvent) =>
    show(bisect(data, x.invert(d3.pointer(event)[0])));

  setVisible(false);
  svg
    .on("pointermove pointerdown", showAtPointer)
    .on("pointerleave blur", () => setVisible(false))
    .on("focus", () => show(index))
    .on("keydown", (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      show(index + step);
    });
};
