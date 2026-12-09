"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/lib/data";

export type Node = { name: string; group: number; info: string };
export const GROUPS = [
  { name: "AI & machine learning", color: "#C7F36B" },
  { name: "Development tools", color: "#FF713D" },
  { name: "Infrastructure", color: "#FFB45C" },
  { name: "Projects", color: "#FF625C" },
];
const n = (group: number, name: string, info: string): Node => ({ group, name, info });
export const NODES: Node[] = [
  n(0, "Machine Learning", "Exploring, and going further into advanced topics."),
  n(0, "Deep Learning", "Currently learning."),
  n(0, "Data Science", "Currently learning."),
  n(0, "Artificial Intelligence", "The thread running through my studies and experiments."),
  n(1, "Python", "Building with it."), n(1, "JavaScript", "Building with it."), n(1, "React", "Building with it."),
  n(1, "Next.js", "Building with it."), n(1, "Three.js", "Building with it."),
  n(2, "Supabase", "Building with it."), n(2, "Git", "Building with it."), n(2, "Vercel", "Building with it."),
  n(2, "Cloud Engineering", "Currently learning."),
  ...PROJECTS.map((p) => n(3, p.name, p.description)),
];

const Globe = dynamic(() => import("./UniverseGlobe"), { ssr: false });

export default function Universe() {
  const [hover, setHover] = useState<number | null>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [gl, setGl] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = document.createElement("canvas").getContext("webgl2");
    setGl(!!c);
    c?.getExtension("WEBGL_lose_context")?.loseContext();
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    load.observe(box.current!); vis.observe(box.current!);
    return () => { load.disconnect(); vis.disconnect(); };
  }, []);

  const node = hover === null ? null : NODES[hover];
  return (
    <section id="universe" className="universe wrap" data-world="creative">
      <p className="eyebrow">DIGITAL UNIVERSE</p>
      <h2 className="display" data-lines>
        <span className="line"><span>MY TECHNICAL</span></span>
        <span className="line"><span className="accent">WORLD.</span></span>
      </h2>
      <div className="uni">
        <div className="uni-stage" ref={box}>
          {near && gl && <Globe hover={hover} onHover={setHover} running={visible} />}
          {!gl && <p className="nogl">3D view isn&rsquo;t available on this device. Use the list to explore.</p>}
          <div className="uni-card" aria-live="polite">
            {node ? (<><small style={{ color: GROUPS[node.group].color }}>{GROUPS[node.group].name}</small><strong>{node.name}</strong><span>{node.info}</span></>)
              : <span>Drag to spin. Hover or tap a node.</span>}
          </div>
        </div>
        <div className="uni-list">
          {GROUPS.map((g, gi) => (
            <div key={g.name}>
              <h3 style={{ color: g.color }}>{g.name}</h3>
              <ul>
                {NODES.map((nd, i) => nd.group === gi && (
                  <li key={nd.name}>
                    <button className={hover === i ? "on" : ""} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => setHover(i)}>{nd.name}</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
