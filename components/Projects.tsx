"use client";
import { PROJECTS } from "@/lib/data";
import ProjectArt from "./ProjectArt";
import Magnetic from "./Magnetic";

export default function Projects() {
  return (
    <section id="projects" className="projects" data-world="creative">
      <div className="wrap">
        <p className="eyebrow">SELECTED WORK</p>
        <h2 className="display" data-lines>
          <span className="line"><span>PROJECT</span></span>
          <span className="line"><span className="accent">WORLDS.</span></span>
        </h2>
      </div>
      <div className="worlds">
        {PROJECTS.map((p, i) => (
          <div className="slot" key={p.id} style={{ top: `calc(84px + ${i * 10}px)` }}>
            <article
              className={`world ${i === 0 ? "flagship" : ""} ${i % 2 ? "flip" : ""}`}
              style={{ "--pbg": p.bg, "--pfg": p.fg, "--pac": p.accent } as React.CSSProperties}
              data-reveal
              onPointerMove={(e) => {
                const el = e.currentTarget, r = el.getBoundingClientRect();
                el.style.setProperty("--mx", String((e.clientX - r.left) / r.width - 0.5));
                el.style.setProperty("--my", String((e.clientY - r.top) / r.height - 0.5));
              }}
              onPointerLeave={(e) => { e.currentTarget.style.setProperty("--mx", "0"); e.currentTarget.style.setProperty("--my", "0"); }}
            >
              <div className="info">
                <p className="num" aria-hidden>{p.id}</p>
                <p className="tag"><i className={p.status === "LIVE PRODUCT" ? "live" : ""} />{p.status}{i === 0 && " · FLAGSHIP"}</p>
                <h3>{p.name.replace("-", "\u2011")}</h3>
                <p className="desc">{p.description}</p>
                <div className="actions">
                  {p.site && <Magnetic><a className="pbtn solid" href={p.site} target="_blank" rel="noreferrer" aria-label={`${p.name} website`}>Visit website ↗</a></Magnetic>}
                  {p.repo && <Magnetic><a className="pbtn" href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.name} on GitHub`}>GitHub ↗</a></Magnetic>}
                  {!p.site && !p.repo && <span className="soon">No public link yet</span>}
                </div>
              </div>
              <div className="stage"><ProjectArt kind={p.art} /></div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
