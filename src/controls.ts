/** The controls below each chart, for the timeline and speed of the animation. */

// Change these to adjust the speed slider. 1 is the normal speed.
const minSpeed = 0.25;
const maxSpeed = 8;

/** Adds the controls to the page's #controls element. The duration is in milliseconds. */
export const createControls = (duration: number) => {
  const container = document.querySelector("#controls")!;
  container.innerHTML = `
    <div>
      <button type="button" class="play"></button>
      <input class="timeline" type="range" min="0" max="${duration}" step="any" value="0" aria-label="Timeline" />
    </div>
    <div>
      <button type="button" class="restart">Restart</button>
      <label for="speed">Speed</label>
      <input id="speed" type="range" min="${minSpeed}" max="${maxSpeed}" step="0.25" value="1" />
      <output for="speed"></output>
    </div>
  `;
  const speed = container.querySelector<HTMLInputElement>("#speed")!;
  const output = container.querySelector("output")!;

  const showSpeed = () => {
    output.textContent = `${speed.value}×`;
    speed.setAttribute("aria-valuetext", `${speed.value} times`);
  };
  speed.addEventListener("input", showSpeed);
  showSpeed();

  return {
    playButton: container.querySelector<HTMLButtonElement>(".play")!,
    restartButton: container.querySelector<HTMLButtonElement>(".restart")!,
    timeline: container.querySelector<HTMLInputElement>(".timeline")!,
    speed,
  };
};
