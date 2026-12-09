import Magnetic from "./Magnetic";
import { GITHUB_URL } from "@/lib/data";

export default function Contact() {
  return (
    <footer id="contact" className="contact" data-world="golden">
      <div className="contact-sky" aria-hidden><div className="contact-sun" /><div className="contact-sea">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</div></div>
      <div className="contact-copy">
        <p className="eyebrow">CONTACT</p>
        <h2 className="display" data-lines>
          <span className="line"><span>HAVE AN IDEA?</span></span>
          <span className="line"><span className="glow">LET&rsquo;S BUILD IT.</span></span>
        </h2>
        <Magnetic><a className="btn btn-dark" href={GITHUB_URL} target="_blank" rel="noreferrer">FIND ME ON GITHUB ↗</a></Magnetic>
      </div>
      <div className="foot"><span>RAYYAN<sup>®</sup> · Rayyan Khan</span><a href="#top">Back to top ↑</a></div>
    </footer>
  );
}
