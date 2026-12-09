import { TICKER } from "@/lib/data";

const DURATION = [78, 96, 66]; // seconds per full loop: slow and cinematic, each row different

function Row({ row, index }: { row: (typeof TICKER)[number]; index: number }) {
  const group = (hidden: boolean) => (
    <ul className="row-group" aria-hidden={hidden || undefined}>
      {row.items.map((s, i) => (
        <li key={s} className={`tone-${(i + index) % 3}`}><span>{s}</span><b>✳</b></li>
      ))}
    </ul>
  );
  return (
    <div className={`row row-${index + 1}`}>
      <div className="row-head"><b><i />{row.no}</b><span>{row.label}</span><em>{row.dir < 0 ? "◀◀" : "▶▶"}</em></div>
      <div className="row-window" tabIndex={0} role="group" aria-label={`${row.label}: ${row.items.join(", ")}`} data-hover>
        <div className={`row-track ${row.dir < 0 ? "to-left" : "to-right"}`} style={{ "--dur": `${DURATION[index]}s` } as React.CSSProperties}>
          {group(false)}
          {group(true)}
        </div>
      </div>
    </div>
  );
}

// Decorative candlesticks only: they carry no data.
const CANDLES = Array.from({ length: 64 }, (_, i) => {
  const mid = 118 - i * 1.15 - Math.sin(i * 0.55) * 18 - Math.sin(i * 1.7) * 7;
  const body = 8 + Math.abs(Math.sin(i * 2.3)) * 22;
  return { x: i * 25 + 6, mid, body, up: Math.cos(i * 0.55) + Math.sin(i * 2.9) * 0.6 > 0 };
});

export default function Exchange() {
  return (
    <section id="skills" className="exchange" data-world="sunset">
      <div className="horizon" aria-hidden><div className="sun" data-parallax /></div>
      <div className="wrap">
        <p className="eyebrow">SUNSET SESSION · TECHNOLOGY STORYTELLING</p>
        <h2 className="display" data-lines>
          <span className="line"><span>THE SKILL</span></span>
          <span className="line"><span>EXCHANGE.</span></span>
        </h2>
        <p className="sub" data-reveal>The technologies I build with and explore, streaming across three floors. Hover a row to hold it.</p>
      </div>
      <svg className="candles" viewBox="0 0 1600 160" preserveAspectRatio="none" aria-hidden>
        {CANDLES.map((c, i) => (
          <g key={i} className={c.up ? "up" : "down"} style={{ animationDelay: `${(i % 16) * -0.27}s` }}>
            <rect x={c.x + 6} y={c.mid - c.body / 2 - 9} width="2" height={c.body + 18} />
            <rect x={c.x} y={c.mid - c.body / 2} width="14" height={c.body} />
          </g>
        ))}
      </svg>
      <div className="terminal-bar" aria-hidden><span><i />RYN:SKILLS</span><span>3 ROWS · 17 LISTINGS</span><span>NO SCORES · NO PRICES · JUST THE STACK</span></div>
      <div className="rows" data-reveal>{TICKER.map((r, i) => <Row key={r.no} row={r} index={i} />)}</div>
    </section>
  );
}
