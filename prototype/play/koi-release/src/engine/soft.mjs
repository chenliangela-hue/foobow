// Drawing out of focus. Safari has no blur for canvas drawings, so there the same softness is worked out by hand:
// three passes of a running average, which come very close to a true Gaussian.
export function blurPixels(data, w, h, sigma) {
  const n = w * h, a = new Float32Array(n * 4), b = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i += 4) { const k = data[i + 3] / 255; a[i] = data[i] * k; a[i + 1] = data[i + 1] * k; a[i + 2] = data[i + 2] * k; a[i + 3] = data[i + 3]; }
  const r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2)), size = 2 * r + 1;
  const run = (from, to, lines, length, line, step) => { for (let l = 0; l < lines; l++) for (let c = 0; c < 4; c++) { const at = l * line + c; let sum = 0; for (let i = 0; i < r && i < length; i++) sum += from[at + i * step]; for (let i = 0; i < length; i++) { if (i + r < length) sum += from[at + (i + r) * step]; if (i - r - 1 >= 0) sum -= from[at + (i - r - 1) * step]; to[at + i * step] = sum / size; } } };
  for (let i = 0; i < 3; i++) { run(a, b, h, w, w * 4, 4); run(b, a, w, h, 4, w * 4); }
  for (let i = 0; i < n * 4; i += 4) { const k = a[i + 3] > .01 ? 255 / a[i + 3] : 0; data[i] = a[i] * k; data[i + 1] = a[i + 1] * k; data[i + 2] = a[i + 2] * k; data[i + 3] = a[i + 3]; }
  return data;
}
export function softly(g, sigma, paint) {
  if ('filter' in g) { g.filter = `blur(${sigma}px)`; paint(g); g.filter = 'none'; return; }
  const { width: w, height: h } = g.canvas, c = document.createElement('canvas'); c.width = w; c.height = h; const own = c.getContext('2d'); paint(own);
  const image = own.getImageData(0, 0, w, h); blurPixels(image.data, w, h, sigma); own.putImageData(image, 0, 0); g.drawImage(c, 0, 0);
}
