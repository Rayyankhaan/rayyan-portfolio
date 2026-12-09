export type Tier = { mode: "photo" | "particles"; count: number; globe: number; dpr: number };

export function detectTier(): Tier {
  const off: Tier = { mode: "photo", count: 0, globe: 0, dpr: 1 };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return off;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return off;
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl || !gl.getExtension("EXT_color_buffer_float") || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 2) return off;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  const w = window.innerWidth;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (w < 700) return { mode: "particles", count: 28000, globe: 2500, dpr: Math.min(dpr, 1.75) };
  if (w < 1100) return { mode: "particles", count: 52000, globe: 5000, dpr: Math.min(dpr, 1.75) };
  return { mode: "particles", count: 90000, globe: 9000, dpr: Math.min(dpr, 1.75) };
}
