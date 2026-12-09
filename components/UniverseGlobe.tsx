"use client";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GROUPS, NODES } from "./Universe";

type P = { hover: number | null; onHover: (i: number | null) => void };
const R = 2;

function World({ hover, onHover }: P) {
  const g = useRef<THREE.Group>(null);
  const drag = useRef({ on: false, x: 0, y: 0, vx: 0 });
  const target = useRef<{ x: number; y: number } | null>(null);
  const { gl, viewport } = useThree();

  const { points, dots, links } = useMemo(() => {
    const points = NODES.map((_, i) => {
      const y = 1 - (2 * (i + 0.5)) / NODES.length, r = Math.sqrt(1 - y * y), a = i * 2.399963;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(R);
    });
    const n = 2600, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963;
      pos.set([Math.cos(a) * r * R * 0.97, y * R * 0.97, Math.sin(a) * r * R * 0.97], i * 3);
    }
    const dots = new THREE.BufferGeometry();
    dots.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const verts: number[] = [], cols: number[] = [];
    GROUPS.forEach((grp, gi) => {
      const ids = NODES.map((nd, i) => (nd.group === gi ? i : -1)).filter((i) => i >= 0);
      const c = new THREE.Color(grp.color);
      for (let k = 0; k < ids.length - 1; k++) {
        const a = points[ids[k]], b = points[ids[k + 1]];
        let prev = a;
        for (let s = 1; s <= 20; s++) {
          const t = s / 20;
          const next = a.clone().lerp(b, t).normalize().multiplyScalar(R * (1 + Math.sin(t * Math.PI) * 0.18));
          verts.push(prev.x, prev.y, prev.z, next.x, next.y, next.z);
          cols.push(c.r, c.g, c.b, c.r, c.g, c.b);
          prev = next;
        }
      }
    });
    const links = new THREE.BufferGeometry();
    links.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    links.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return { points, dots, links };
  }, []);
  useEffect(() => () => { dots.dispose(); links.dispose(); }, [dots, links]);

  // Rotate a node chosen from the list round to the front.
  const fromCanvas = useRef(false);
  useEffect(() => {
    if (hover === null || fromCanvas.current) { target.current = null; return; }
    const p = points[hover];
    target.current = { y: -Math.atan2(p.x, p.z), x: Math.asin(p.y / R) * 0.8 };
  }, [hover, points]);

  useEffect(() => {
    const el = gl.domElement, d = drag.current;
    const down = (e: PointerEvent) => { d.on = true; d.x = e.clientX; d.y = e.clientY; target.current = null; };
    const move = (e: PointerEvent) => {
      fromCanvas.current = true;
      if (!d.on || !g.current) return;
      d.vx = (e.clientX - d.x) * 0.006;
      g.current.rotation.y += d.vx;
      g.current.rotation.x = THREE.MathUtils.clamp(g.current.rotation.x + (e.clientY - d.y) * 0.004, -1, 1);
      d.x = e.clientX; d.y = e.clientY;
    };
    const up = () => (d.on = false);
    const leave = () => { fromCanvas.current = false; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    window.addEventListener("pointerup", up);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); window.removeEventListener("pointerup", up); };
  }, [gl]);

  const reduce = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useFrame((_, dt) => {
    const m = g.current!;
    // Keep the universe alive even when the visitor has reduced motion enabled.
    // Reduced-motion mode uses a slower, calmer rotation instead of freezing the globe.
    const spin = Math.min(dt, 0.05) * (reduce ? 0.045 : 0.12);

    if (target.current) {
      const diff = Math.atan2(Math.sin(target.current.y - m.rotation.y), Math.cos(target.current.y - m.rotation.y));
      m.rotation.y += diff * 0.07 + spin * 0.35;
      m.rotation.x += (target.current.x - m.rotation.x) * 0.07;
    } else if (!drag.current.on) {
      m.rotation.y += drag.current.vx + spin;
      drag.current.vx *= 0.93;
    }
  });

  const scale = Math.min(1, viewport.width / (R * 2.5));
  return (
    <group scale={scale}>
      <group ref={g}>
        <points geometry={dots}><pointsMaterial size={0.018} color="#F2F0E8" transparent opacity={0.32} /></points>
        <lineSegments geometry={links}><lineBasicMaterial vertexColors transparent opacity={0.55} /></lineSegments>
        {NODES.map((nd, i) => (
          <group key={nd.name} position={points[i]}>
            <mesh scale={hover === i ? 1.9 : 1}>
              <sphereGeometry args={[0.065, 16, 16]} />
              <meshBasicMaterial color={GROUPS[nd.group].color} />
            </mesh>
            <mesh
              onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); fromCanvas.current = true; onHover(i); }}
              onPointerOut={() => onHover(null)}
              onClick={(e) => { e.stopPropagation(); fromCanvas.current = true; onHover(i); }}>
              <sphereGeometry args={[0.17, 8, 8]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function UniverseGlobe({ running, ...props }: P & { running: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 6.2], fov: 42 }} frameloop={running ? "always" : "never"}
      gl={{ alpha: true }} style={{ touchAction: "pan-y" }} aria-hidden="true">
      <World {...props} />
    </Canvas>
  );
}
