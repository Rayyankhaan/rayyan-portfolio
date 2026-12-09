import { TIMELINE } from "@/lib/data";

export default function Journey() {
  return (
    <section id="journey" className="journey wrap" data-world="golden">
      <p className="eyebrow">JOURNEY</p>
      <h2 className="display" data-lines>
        <span className="line"><span>BUILDING,</span></span>
        <span className="line"><span className="accent">IN ORDER.</span></span>
      </h2>
      <ol className="timeline">
        <span className="timeline-line" aria-hidden><span className="timeline-fill" /></span>
        {TIMELINE.map((t, i) => (
          <li key={t.title} data-reveal>
            <b aria-hidden>{String(i + 1).padStart(2, "0")}</b>
            <h3>{t.title}</h3>
            <p>{t.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
