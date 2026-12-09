import type { Project } from "@/lib/data";
import type { CSSProperties } from "react";

const v = (i: number) => ({ "--i": i }) as CSSProperties;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Abstract concept art for each project (not product screenshots). */
export default function ProjectArt({ kind }: { kind: Project["art"] }) {
  if (kind === "citevy") return (
    <div className="art art-citevy" aria-hidden>
      {range(4).map((i) => <i key={i} className="ring" style={v(i)} />)}
      {range(9).map((i) => <i key={i} className="cite" style={v(i)}><b>[{i + 1}]</b></i>)}
      <strong>ANSWER</strong>
    </div>
  );
  if (kind === "xray") return (
    <div className="art art-xray" aria-hidden>
      <div className="sheet">{range(8).map((i) => <i key={i} style={v(i)}><b /><em /></i>)}</div>
      <div className="beam" />
    </div>
  );
  if (kind === "vidomate") return (
    <div className="art art-vidomate" aria-hidden>
      {range(3).map((r) => <div key={r} className="strip" style={v(r)}>{range(16).map((i) => <i key={i} />)}</div>)}
      <span className="play" />
    </div>
  );
  if (kind === "cleandata") return (
    <div className="art art-cleandata" aria-hidden>{range(48).map((i) => <i key={i} style={{ "--i": i, "--r": `${((i * 47) % 31) - 15}deg`, "--x": `${((i * 29) % 23) - 11}px`, "--y": `${((i * 53) % 19) - 9}px` } as CSSProperties} />)}</div>
  );
  if (kind === "rayix") return (
    <div className="art art-rayix" aria-hidden>{range(7).map((i) => <i key={i} style={v(i)} />)}<span /></div>
  );
  return (
    <div className="art art-gridlock" aria-hidden>
      <div className="board">
        {range(6).map((i) => <i key={i} className={`car car-${i}`}><b /></i>)}
      </div>
    </div>
  );
}
