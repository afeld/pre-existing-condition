/** The progressive zoom and pan that plays when the page loads. */

import * as d3 from "d3";
// Adds selection.transition() as a side effect, which the build otherwise drops because the d3 package declares "sideEffects": false.
import "d3-transition";
import { svg } from "./canvas";
import type { Datum } from "./data";
import type { LinearScale, TimeScale } from "./scales";

export const computeAnimationConfig = (data: Datum[]) => {
  const msPerYear = 365 * 24 * 60 * 60 * 1000;
  const xWindowMs = 2 * msPerYear;
  const firstDate = data[0].date;
  const lastDate = data[data.length - 1].date;
  const xTravelMs = Math.max(
    0,
    lastDate.getTime() - firstDate.getTime() - xWindowMs,
  );

  const yDataMin = d3.min(data, (d) => d.insuredPct)!;
  const yDataMax = d3.max(data, (d) => d.insuredPct)!;
  const yFullMin = 0;
  const yFullMax = Math.ceil(yDataMax + 1);
  const yWindowMin = Math.floor(yDataMin);
  const yWindowMax = yWindowMin + 15;

  const fullDuration = 12000;

  return {
    firstDate,
    lastDate,
    xTravelMs,
    xWindowMs,
    yFullMin,
    yFullMax,
    yWindowMin,
    yWindowMax,
    fullDuration,
  };
};

export const animateViewport = ({
  x,
  y,
  redraw,
  config,
}: {
  x: TimeScale;
  y: LinearScale;
  redraw: () => void;
  config: ReturnType<typeof computeAnimationConfig>;
}) => {
  const {
    firstDate,
    lastDate,
    xTravelMs,
    xWindowMs,
    yFullMin,
    yFullMax,
    yWindowMin,
    yWindowMax,
    fullDuration,
  } = config;

  svg
    .transition()
    .duration(fullDuration)
    .ease(d3.easeLinear)
    .tween("progressive-zoom", () => {
      return (t) => {
        const zoomT = d3.easeCubicInOut(t);
        const xStart = new Date(firstDate.getTime() + xTravelMs * t);
        const xEnd = new Date(xStart.getTime() + xWindowMs);
        const xDomainStart = new Date(
          firstDate.getTime() +
            (xStart.getTime() - firstDate.getTime()) * zoomT,
        );
        const xDomainEnd = new Date(
          lastDate.getTime() + (xEnd.getTime() - lastDate.getTime()) * zoomT,
        );
        x.domain([xDomainStart, xDomainEnd]);

        const yMinNow = yFullMin + (yWindowMin - yFullMin) * zoomT;
        const yMaxNow = yFullMax + (yWindowMax - yFullMax) * zoomT;
        y.domain([yMinNow, yMaxNow]);

        redraw();
      };
    });
};
