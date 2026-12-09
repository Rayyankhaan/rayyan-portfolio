import { ABOUT, EDUCATION, BUILDING_WITH, LEARNING } from "@/lib/data";

export default function About() {
  return (
    <>
      <section id="about" className="about wrap" data-world="sunset">
        <p className="eyebrow">ABOUT</p>
        <h2 className="display" data-lines>
          <span className="line"><span>NOT JUST</span></span>
          <span className="line"><span>WRITING CODE.</span></span>
          <span className="line"><span className="accent">BUILDING</span></span>
          <span className="line"><span className="accent">PRODUCTS.</span></span>
        </h2>
        <div className="about-grid">
          <figure data-reveal data-hover>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/portrait/about.webp" alt="Rayyan Khan standing under palm leaves in a black suit" loading="lazy" width={800} height={1200} />
            <figcaption>RAYYAN KHAN</figcaption>
          </figure>
          <div>
            <p className="big" data-reveal>{ABOUT}</p>
            <dl data-reveal><dt>Education</dt><dd>{EDUCATION}</dd></dl>
          </div>
        </div>
      </section>

      <section id="toolkit" className="toolkit wrap" data-world="sunset">
        <h2 className="mid" data-reveal>The toolkit.</h2>
        <div className="eco">
          <div data-reveal>
            <h3>Building with</h3>
            <ul className="chips">{BUILDING_WITH.map((t, i) => <li key={t} style={{ "--i": i } as React.CSSProperties}>{t}</li>)}</ul>
          </div>
          <div data-reveal>
            <h3>Learning</h3>
            <ul className="chips learning">{LEARNING.map((t, i) => <li key={t} style={{ "--i": i } as React.CSSProperties}>{t}</li>)}</ul>
          </div>
        </div>
      </section>
    </>
  );
}
