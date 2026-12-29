/** Plays the charts' animations, and lets people control them. */

import type { EChartsType } from "echarts/core";
import { createControls } from "./controls";

// ECharts needs a few frames to move things toward each step. In milliseconds.
const shortestStep = 50;

/**
 * Plays an animation by showing each step in turn, taking its duration (in milliseconds, at normal speed) to animate to it. Goes straight to the last step for people who prefer reduced motion, until they play it.
 *
 * ECharts doesn't animate everything (such as a line's thickness), and skips animating large changes, so many small steps are smoother than a few big ones.
 */
export const playSteps = <Step extends { duration: number }>(
  chart: EChartsType,
  steps: Step[],
  optionsFor: (step: Step, isLast: boolean) => object,
) => {
  const last = steps.length - 1;
  // When the chart arrives at each step, at normal speed. These are whole numbers so that the end of the timeline is exactly the last step.
  let total = 0;
  const arrivals = steps.map((step) => (total += Math.round(step.duration)));

  const { playButton, restartButton, timeline, speed } = createControls(total);
  const { animation } = chart.getZr();

  let position = 0;
  let playing = false;
  let dragging = false;
  // The step that the chart is at or on the way to, and how fast it's going there.
  let current = 0;
  let currentSpeed = 1;

  const show = (index: number, duration: number) => {
    current = index;
    chart.setOption({
      animationDurationUpdate: duration,
      // Not while animating, so that the mouse doesn't affect recordings.
      tooltip: { show: index === last },
      ...optionsFor(steps[index], index === last),
    });
  };

  const showNext = () => {
    currentSpeed = speed.valueAsNumber;
    // At high speeds, skip steps that would be too short.
    const next = arrivals.findIndex(
      (arrival) => arrival - position >= shortestStep * currentSpeed,
    );
    const index = next === -1 ? last : next;
    show(index, Math.max(0, arrivals[index] - position) / currentSpeed);
  };

  const updateTimeline = () => {
    timeline.valueAsNumber = position;
    const seconds = (time: number) => Math.round(time / 1000);
    timeline.setAttribute(
      "aria-valuetext",
      `${seconds(position)} of ${seconds(total)} seconds`,
    );
  };

  /** Jumps to the latest step at a position in the timeline. */
  const seek = (newPosition: number) => {
    position = newPosition;
    currentSpeed = speed.valueAsNumber;
    const index = Math.max(
      0,
      arrivals.findLastIndex((arrival) => arrival <= position),
    );
    // ECharts wouldn't finish moving the line to a step that it's already on the way to.
    if (index === current) show(index === 0 ? last : 0, 0);
    show(index, 0);
    animation.resume();
    updateTimeline();
  };

  const setPlaying = (newPlaying: boolean) => {
    playing = newPlaying;
    playButton.textContent = playing ? "Pause" : "Play";
    if (playing) animation.resume();
    else animation.pause();
  };

  let previousTime = performance.now();
  const onFrame = (time: number) => {
    if (playing && !dragging) {
      position = Math.min(
        total,
        position + (time - previousTime) * currentSpeed,
      );
      if (position >= arrivals[current] && current !== last) showNext();
      updateTimeline();
      if (position === total) {
        setPlaying(false);
        // The tooltip uses animation too.
        animation.resume();
      }
    }
    previousTime = time;
    requestAnimationFrame(onFrame);
  };

  const restart = () => {
    seek(0);
    setPlaying(true);
  };

  playButton.addEventListener("click", () => {
    if (position === total) restart();
    else setPlaying(!playing);
  });
  restartButton.addEventListener("click", restart);

  timeline.addEventListener("input", () => seek(timeline.valueAsNumber));
  timeline.addEventListener("pointerdown", () => {
    dragging = true;
    animation.pause();
  });
  for (const event of ["pointerup", "pointercancel"]) {
    window.addEventListener(event, () => {
      if (dragging && playing) animation.resume();
      dragging = false;
    });
  }

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    seek(total);
    setPlaying(false);
    animation.resume();
  } else {
    restart();
  }
  requestAnimationFrame(onFrame);
};
