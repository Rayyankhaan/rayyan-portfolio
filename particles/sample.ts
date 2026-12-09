/** Image-based sampling: every particle is taken from a real pixel of the portrait. */
export type Cloud = { size: number; home: Float32Array; color: Float32Array; meta: Float32Array };

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src;
  });

export async function samplePortrait(src: string, target: number): Promise<Cloud> {
  const img = await loadImage(src);
  const W = 600, H = Math.round((W * img.height) / img.width);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, W, H);
  const px = ctx.getImageData(0, 0, W, H).data;
  const N = W * H;
  const alpha = new Float32Array(N), lum = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    alpha[i] = px[i * 4 + 3] / 255;
    lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
  }
  // Two-pass chamfer distance to the silhouette edge, used for depth and rim light.
  const dist = new Float32Array(N);
  for (let i = 0; i < N; i++) dist[i] = alpha[i] > 0.5 ? 1e4 : 0;
  for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - W] + 1, dist[i - W - 1] + 1.41, dist[i - W + 1] + 1.41);
  }
  for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) {
    const i = y * W + x;
    dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + W] + 1, dist[i + W + 1] + 1.41, dist[i + W - 1] + 1.41);
  }
  const inFace = (x: number, y: number) => {
    const dx = (x / W - 0.405) / 0.17, dy = (y / H - 0.215) / 0.17;
    return Math.max(0, Math.min(1, (1.25 - Math.hypot(dx, dy)) * 2.2));
  };
  const weight = new Float32Array(N);
  let total = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (alpha[i] < 0.5) continue;
    const edge = Math.min(1, (Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + W] - lum[i - W])) * 3);
    weight[i] = 0.35 + lum[i] * 0.9 + edge * 1.1 + inFace(x, y) * 2.4 + (dist[i] < 3 ? 0.9 : 0);
    total += weight[i];
  }
  const size = Math.ceil(Math.sqrt(target));
  const count = size * size;
  const home = new Float32Array(count * 4), color = new Float32Array(count * 3), meta = new Float32Array(count * 3);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const step = total / count;
  let acc = 0, n = 0, next = step * 0.5;
  for (let i = 0; i < N && n < count; i++) {
    if (!weight[i]) continue;
    acc += weight[i];
    while (acc >= next && n < count) {
      const x = (i % W) + rnd() - 0.5, y = Math.floor(i / W) + rnd() - 0.5;
      const face = inFace(x, y);
      const inflate = Math.sqrt(Math.min(dist[i], 70) / 70);
      // Home position in statue-normalised units: x,y in [-0.5,0.5], z as a fraction of height.
      home[n * 4] = x / W - 0.5;
      home[n * 4 + 1] = 0.5 - y / H;
      home[n * 4 + 2] = inflate * 0.07 + lum[i] * 0.025 + face * 0.02 + (rnd() - 0.5) * 0.004;
      home[n * 4 + 3] = rnd();
      color[n * 3] = px[i * 4] / 255; color[n * 3 + 1] = px[i * 4 + 1] / 255; color[n * 3 + 2] = px[i * 4 + 2] / 255;
      meta[n * 3] = lum[i];
      meta[n * 3 + 1] = Math.max(0, 1 - dist[i] / 9); // rim
      meta[n * 3 + 2] = face;
      n++; next += step;
    }
  }
  return { size, home, color, meta };
}
