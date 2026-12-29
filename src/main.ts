import { animateViewport, computeAnimationConfig } from "./animation";
import { drawAxesAndGrid, drawAxisTitles } from "./axes";
import { loadSurveyData, type Datum } from "./data";
import { drawMarks } from "./marks";
import { createScales } from "./scales";

const makeChart = (data: Datum[]) => {
  const { x, y } = createScales(data);
  const updateAxes = drawAxesAndGrid(x, y);
  drawAxisTitles();
  const updateMarks = drawMarks(data, x, y);

  animateViewport({
    x,
    y,
    config: computeAnimationConfig(data),
    redraw: () => {
      updateAxes();
      updateMarks();
    },
  });
};

loadSurveyData().then(makeChart);
