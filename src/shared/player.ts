/** Plays the charts' animations, and lets people control them. */

import { gsap } from "gsap";
import { GSDevTools } from "gsap/GSDevTools";
import type { Size } from "./plot";

gsap.registerPlugin(GSDevTools);

/** Plays an animation in the page's #chart element, by drawing the chart as it should look at each moment. The duration and time are in milliseconds, at normal speed. Shows the end for people who prefer reduced motion, until they play it. */
export const play = (
  duration: number,
  draw: (time: number, size: Size, finished: boolean) => Element,
) => {
  const container = document.querySelector("#chart")!;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // This doesn't animate anything itself. It's a clock for GSDevTools to control.
  const clock = gsap.to(
    {},
    { id: "Chart", duration: duration / 1000, ease: "none" },
  );
  let drawn = "";

  GSDevTools.create({
    animation: clock,
    container: "#controls",
    paused: reducedMotion,
    // Starts at normal speed every time, rather than remembering the last one.
    persist: false,
  });
  // GSDevTools goes back to the start just after it's created, so this has to wait.
  if (reducedMotion) gsap.delayedCall(0.1, () => clock.progress(1));

  // GSDevTools plays and pauses with the space bar, which would also scroll the page.
  document.addEventListener("keydown", (event) => {
    if (event.key === " " && event.target === document.body) {
      event.preventDefault();
    }
  });

  // Checks every frame, rather than using the clock's onUpdate, since GSDevTools doesn't trigger that when it restarts. This also covers the page being resized.
  gsap.ticker.add(() => {
    const progress = clock.progress();
    const { clientWidth: width, clientHeight: height } = container;
    const current = [progress, width, height].join();
    if (current === drawn) return;
    container.replaceChildren(
      draw(progress * duration, { width, height }, progress === 1),
    );
    drawn = current;
  });
};
