/** Plays the charts' animations, and lets people control them. */

import { createControls } from "./controls";
import type { Size } from "./plot";

/** Plays an animation in the page's #chart element, by drawing the chart as it should look at each moment. The duration and time are in milliseconds, at normal speed. Shows the end for people who prefer reduced motion, until they play it. */
export const play = (
  duration: number,
  draw: (time: number, size: Size, finished: boolean) => Element,
) => {
  const container = document.querySelector("#chart")!;
  const { playButton, restartButton, timeline, speed } =
    createControls(duration);
  // This doesn't animate anything itself. It's a clock that can be paused, moved, and sped up.
  const clock = new Animation(new KeyframeEffect(null, null, duration));
  let drawn = "";

  const update = () => {
    const time = Number(clock.currentTime);
    const { clientWidth: width, clientHeight: height } = container;
    const current = [time, width, height].join();
    if (current !== drawn) {
      container.replaceChildren(
        draw(time, { width, height }, time === duration),
      );
      drawn = current;
      timeline.valueAsNumber = time;
      timeline.setAttribute(
        "aria-valuetext",
        `${Math.round(time / 1000)} of ${Math.round(duration / 1000)} seconds`,
      );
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
