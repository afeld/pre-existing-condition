import { drawChart } from "./chart";
import { formatDollars, loadCosts, type YearCost } from "./data";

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

  const container = document.querySelector<HTMLElement>("#chart")!;
  const startTime = performance.now();
  let drawnWidth = 0;
  let stopIntro = () => {};
  // Also fires once on observe, which does the first draw. Drawing changes the container's height, so only a new width redraws.
  new ResizeObserver(() => {
    if (container.clientWidth === drawnWidth) return;
    drawnWidth = container.clientWidth;
    stopIntro();
    stopIntro = drawChart(container, data, startTime);
  }).observe(container);
});
