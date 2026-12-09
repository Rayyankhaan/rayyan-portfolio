export const ASPECT = 900 / 1309;
/** Where the statue sits inside the hero, in CSS pixels. Shared by WebGL and the photo fallback. */
export function statueRect(w: number, h: number) {
  const mobile = w < 900;
  let height = mobile ? Math.min(h * 0.6, (w * 1.08) / ASPECT) : h * 0.92;
  if (!mobile) height = Math.min(height, (w * 0.5) / ASPECT);
  const width = height * ASPECT;
  const top = mobile ? 104 : h - height;
  return { width, height, left: (w - width) / 2, top };
}
