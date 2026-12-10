const readNumber = (el, name, fallback) => {
  const value = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isNaN(value) ? fallback : value;
};

function drawVignette(section) {
  const pixel = readNumber(section, "--vignette-pixel", 20);
  const center = readNumber(section, "--vignette-center", 0.3);
  const edge = readNumber(section, "--vignette-edge", 1);
  const width = section.clientWidth;
  const height = section.clientHeight;
  if (!width || !height) return;

  const cols = Math.ceil(width / pixel);
  const rows = Math.ceil(height / pixel);
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const context = canvas.getContext("2d");
  const image = context.createImageData(cols, rows);
  const radiusX = (width / 2) * Math.SQRT2;
  const radiusY = (height / 2) * Math.SQRT2;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const dx = ((x + 0.5) * pixel - width / 2) / radiusX;
      const dy = ((y + 0.5) * pixel - height / 2) / radiusY;
      const distance = Math.min(1, Math.hypot(dx, dy));
      image.data[(y * cols + x) * 4 + 3] = Math.round((center + (edge - center) * distance) * 255);
    }
  }

  context.putImageData(image, 0, 0);
  section.style.setProperty("--vignette", `url(${canvas.toDataURL()})`);
  section.style.setProperty("--vignette-size", `${cols * pixel}px ${rows * pixel}px`);
}

export function initPixelVignette() {
  if (!("ResizeObserver" in window)) return;
  document.querySelectorAll("[data-vignette-pixel]").forEach((section) => {
    let frame = 0;
    let size = "";
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = `${section.clientWidth}×${section.clientHeight}`;
        if (next === size) return;
        size = next;
        drawVignette(section);
      });
    };
    new ResizeObserver(update).observe(section);
  });
}
