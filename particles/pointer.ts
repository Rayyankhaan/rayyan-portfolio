/** Tracks mouse and touch in hero-local pixels without causing React renders. */
export type Pointer = { x: number; y: number; vx: number; vy: number; nx: number; ny: number; active: number };

export function bindPointer(el: HTMLElement) {
  const p: Pointer = { x: -9999, y: -9999, vx: 0, vy: 0, nx: 0, ny: 0, active: 0 };
  let timer = 0;
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (p.active) { p.vx += (x - p.x - p.vx) * 0.5; p.vy += (y - p.y - p.vy) * 0.5; }
    p.x = x; p.y = y; p.nx = (x / r.width) * 2 - 1; p.ny = (y / r.height) * 2 - 1; p.active = 1;
    clearTimeout(timer);
    if (e.pointerType !== "mouse") timer = window.setTimeout(() => (p.active = 0), 500);
  };
  const leave = () => (p.active = 0);
  el.addEventListener("pointermove", move, { passive: true });
  el.addEventListener("pointerdown", move, { passive: true });
  el.addEventListener("pointerleave", leave);
  el.addEventListener("pointercancel", leave);
  return {
    state: p,
    dispose() {
      clearTimeout(timer);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
    },
  };
}
