"use client";
import { useEffect, useState } from "react";

const LINKS = [["skills", "Exchange"], ["about", "About"], ["projects", "Projects"], ["universe", "Universe"], ["journey", "Journey"], ["contact", "Contact"]];

export default function Nav() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" });
    ["top", ...LINKS.map(([id]) => id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <header className="nav">
      <a href="#top" className="logo">RAYYAN<sup>®</sup></a>
      <nav aria-label="Sections">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  );
}
