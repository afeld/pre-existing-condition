/** Plays the charts' animations, and lets people control them. */

import type { EChartsType } from "echarts/core";
import { createControls } from "./controls";

/** Plays an animation by drawing the chart as it should look at each moment. The duration and time are in milliseconds, at normal speed. Shows the end for people who prefer reduced motion, until they play it. */
export const play = (
  chart: EChartsType,
  duration: number,
  optionsAt: (time: number, finished: boolean) => object,
) => {
  const { playButton, restartButton, timeline, speed } =
    createControls(duration);
  // This doesn't animate anything itself. It's a clock that can be paused, moved, and sped up.
  const clock = new Animation(new KeyframeEffect(null, null, duration));
  let drawnTime: number | undefined;

  const update = () => {
    const time = Number(clock.currentTime);
    if (time !== drawnTime) {
      const finished = time === duration;
      chart.setOption({
        // Not while playing, so that the mouse doesn't affect recordings.
        tooltip: { show: finished },
        ...optionsAt(time, finished),
      });
      timeline.valueAsNumber = time;
      timeline.setAttribute(
        "aria-valuetext",
        `${Math.round(time / 1000)} of ${Math.round(duration / 1000)} seconds`,
      );
      drawnTime = time;
    }
    playButton.textContent = clock.playState === "running" ? "Pause" : "Play";
    requestAnimationFrame(update);
  };

  playButton.addEventListener("click", () => {
    if (clock.playState === "running") clock.pause();
    // Starts over if it's at the end.
    else clock.play();
  });
  restartButton.addEventListener("click", () => {
    clock.currentTime = 0;
    clock.play();
  });
  speed.addEventListener("input", () => {
    clock.playbackRate = speed.valueAsNumber;
  });

  timeline.addEventListener("input", () => {
    clock.currentTime = timeline.valueAsNumber;
  });
  timeline.addEventListener("pointerdown", () => {
    if (clock.playState !== "running") return;
    clock.pause();
    window.addEventListener("pointerup", () => clock.play(), { once: true });
  });

  clock.play();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) clock.finish();
  update();
};
