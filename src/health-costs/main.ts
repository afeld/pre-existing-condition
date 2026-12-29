import { drawChart } from "./chart";
import { formatDollars, loadCosts, type YearCost } from "./data";
import { createTimeline, createView } from "./timeline";
import { play } from "../shared/player";
import { createTicks } from "../shared/ticks";

const writeSummary = (data: YearCost[]) => {
  const first = data[0];
  const latest = data[data.length - 1];
  document.querySelector("#summary")!.textContent =
    `National health expenditure per person rose from ${formatDollars(first.real)} in ${first.year} to ${formatDollars(latest.real)} in ${latest.year}, ${(latest.real / first.real).toFixed(1)} times as much after adjusting for inflation (${latest.dollarYear} dollars).`;
};

const fillTable = (data: YearCost[]) => {
  const body = document.querySelector("tbody")!;
  for (const d of [...data].reverse()) {
    const row = body.insertRow();
    for (const value of [
      String(d.year),
      formatDollars(d.real),
      formatDollars(d.nominal),
    ]) {
      row.insertCell().textContent = value;
    }
  }
};

loadCosts().then((data) => {
  writeSummary(data);
  fillTable(data);

  const { duration, yearsShownAt } = createTimeline(data);
  const viewAt = (time: number) => createView(data, yearsShownAt(time));
  const ticksAt = createTicks(duration, (time) => {
    const { xMin, xMax, yMax } = viewAt(time);
    return { x: [xMin, xMax], y: [0, yMax] };
  });
  play(duration, (time, size, finished) =>
    drawChart(data, viewAt(time), ticksAt(time, size), size, finished),
  );
});
