// Keyboard and mouse: WASD/arrows to move, Shift to run or boost,
// E to interact, M for the valley map, click to drop a waypoint.

export function createInput(canvas, camera) {
  const keys = new Set();
  const input = {
    interactPressed: false,
    mapPressed: false,
    hopPressed: false,
    restartPressed: false,
    waypoint: null,
    run: false,
    boost: false,
    axis() {
      let x = 0;
      let y = 0;
      if (keys.has("a") || keys.has("arrowleft")) x -= 1;
      if (keys.has("d") || keys.has("arrowright")) x += 1;
      if (keys.has("w") || keys.has("arrowup")) y -= 1;
      if (keys.has("s") || keys.has("arrowdown")) y += 1;
      return { x, y };
    },
    consume() {
      const pressed = {
        interact: input.interactPressed,
        map: input.mapPressed,
        hop: input.hopPressed,
        restart: input.restartPressed,
      };
      input.interactPressed = false;
      input.mapPressed = false;
      input.hopPressed = false;
      input.restartPressed = false;
      return pressed;
    },
  };

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(key);
    if (key === "e") input.interactPressed = true;
    if (key === "m") input.mapPressed = true;
    if (key === " ") input.hopPressed = true;
    if (key === "r") input.restartPressed = true;
    input.run = keys.has("shift");
    input.boost = keys.has("shift");
  });

  window.addEventListener("keyup", (event) => {
    keys.delete(event.key.toLowerCase());
    input.run = keys.has("shift");
    input.boost = keys.has("shift");
  });

  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const sx = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((event.clientY - rect.top) / rect.height) * canvas.height;
    input.waypoint = {
      x: camera.x + sx - canvas.width / 2,
      y: camera.y + sy - canvas.height / 2,
      born: performance.now(),
    };
  });

  return input;
}
