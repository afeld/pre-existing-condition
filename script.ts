import { animateViewport, computeAnimationConfig } from "./src/animation";
import { drawAxesAndGrid, drawAxisTitles } from "./src/axes";
import { loadSurveyData, type Datum } from "./src/data";
import { drawMarks } from "./src/marks";
import { createScales } from "./src/scales";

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
