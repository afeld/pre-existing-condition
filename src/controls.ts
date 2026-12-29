/** The controls below each chart, for the speed of the animation and restarting it. */

// Change these to adjust the slider. 1 is the normal speed.
const minSpeed = 0.25;
const maxSpeed = 4;

/** Adds the controls to the page's #controls element. Returns a function that gives the current speed. */
export const createControls = (restart: () => void) => {
  const controls = document.querySelector("#controls")!;
  controls.innerHTML = `
    <button type="button">Restart</button>
    <label for="speed">Speed</label>
    <input id="speed" type="range" min="${minSpeed}" max="${maxSpeed}" step="0.25" value="1" />
    <output for="speed"></output>
  `;
  const slider = controls.querySelector("input")!;
  const output = controls.querySelector("output")!;

  const showSpeed = () => {
    output.textContent = `${slider.value}×`;
    slider.setAttribute("aria-valuetext", `${slider.value} times`);
  };
  slider.addEventListener("input", showSpeed);
  showSpeed();

  controls.querySelector("button")!.addEventListener("click", restart);
  return () => slider.valueAsNumber;
};
