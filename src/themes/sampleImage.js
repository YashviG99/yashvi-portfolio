// Turns a photo into particle data. Opaque photos get their plain backdrop removed first.
const W = 300;

function removeBackdrop(d, w, h) {
  const seen = new Uint8Array(w * h);
  const stack = [];
  const visit = (i, from) => {
    if (seen[i]) return;
    const p = i * 4, q = from * 4;
    if (Math.abs(d[p] - d[q]) + Math.abs(d[p + 1] - d[q + 1]) + Math.abs(d[p + 2] - d[q + 2]) > 24) return;
    seen[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < w; x++) visit(x, x);
  for (let y = 0; y < h; y++) { visit(y * w, y * w); visit(y * w + w - 1, y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % w;
    if (x > 0) visit(i - 1, i);
    if (x < w - 1) visit(i + 1, i);
    if (i >= w) visit(i - w, i);
    if (i < w * (h - 1)) visit(i + w, i);
  }
  for (let i = 0; i < w * h; i++) if (seen[i]) d[i * 4 + 3] = 0;
}

export default function sampleImage(img, maxPoints) {
  const H = Math.round((W * img.height) / img.width);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  if (d[3] > 100 && d[(W - 1) * 4 + 3] > 100) removeBackdrop(d, W, H);

  const lum = (x, y) => { const p = (y * W + x) * 4; return ((d[p] + d[p + 1] + d[p + 2]) / 765) * (d[p + 3] / 255); };
  const found = [];
  for (let y = 0; y < H - 2; y++) for (let x = 0; x < W - 2; x++) {
    if (d[(y * W + x) * 4 + 3] < 100) continue;
    const l = lum(x, y);
    const edge = Math.abs(l - lum(x + 2, y)) + Math.abs(l - lum(x, y + 2));
    if (Math.random() < 0.12 + l * 0.35 + edge * 3) found.push([x, y, l, edge]);
  }
  const keep = Math.min(1, maxPoints / found.length);
  const pts = found.filter(() => Math.random() < keep);
  const position = new Float32Array(pts.length * 3);
  const color = new Float32Array(pts.length * 3);
  const seed = new Float32Array(pts.length);
  // Fit inside a 6:7 box, two world units tall, anchored to the bottom.
  const scale = Math.min(2 / H, 12 / 7 / W);
  pts.forEach(([x, y, l, edge], i) => {
    const nx = x / W - 0.5;
    const dome = Math.sqrt(Math.max(0, 0.25 - nx * nx));
    position.set([(x - W / 2) * scale, (H - y) * scale - 1, dome * 0.7 + l * 0.25 - 0.3], i * 3);
    const k = Math.min(1, l * 1.2 + edge * 2);
    color.set([0.45 + 0.55 * k, 0.03 + 0.5 * k * k, 0.01 + 0.12 * k * k * k], i * 3);
    seed[i] = Math.random();
  });
  return { position, color, seed };
}
