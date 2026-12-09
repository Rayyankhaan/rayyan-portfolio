"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Intro from "./Intro";
import Magnetic from "./Magnetic";
import { GITHUB_URL } from "@/lib/data";
import { Tier, detectTier } from "@/particles/device";
import { statueRect } from "@/particles/layout";

const ParticleHero = dynamic(() => import("@/particles/ParticleHero"), { ssr: false });

export default function Hero() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [box, setBox] = useState<ReturnType<typeof statueRect> | null>(null);

  useEffect(() => {
    const t = detectTier();
    setTier(t);
    let seen = false;
    try { seen = sessionStorage.getItem("rayyan-intro") === "1"; } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.scrollY > 40 || location.hash) setIntro(false);
  }, []);

  useEffect(() => {
    if (!host) return;
    const ro = new ResizeObserver(() => setBox(statueRect(host.clientWidth, host.clientHeight)));
    ro.observe(host);
    return () => ro.disconnect();
  }, [host]);

  useEffect(() => { document.documentElement.classList.toggle("intro-on", intro); }, [intro]);

  const done = useCallback(() => {
    setIntro(false);
    try { sessionStorage.setItem("rayyan-intro", "1"); } catch {}
  }, []);
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setTier((t) => t && { ...t, mode: "photo" }), []);
  const particles = tier?.mode === "particles";

  return (
    <section id="top" className={`hero ${intro ? "" : "hero-in"}`} ref={setHost} data-world="obsidian">
      <AnimatePresence>{intro && <Intro onDone={done} />}</AnimatePresence>

      <h1 className="hero-title">
        <span className="line"><span>BUILDING</span></span>
        <span className="line"><span>WHAT&rsquo;S NEXT.</span></span>
      </h1>

      {/* Hairline echo of the headline, layered over the statue so the words stay readable. */}
      <div className="hero-title echo" aria-hidden>
        <span className="line"><span>BUILDING</span></span>
        <span className="line"><span>WHAT&rsquo;S NEXT.</span></span>
      </div>

      <div className="statue" role="img" aria-label="Portrait of Rayyan Khan in a black suit">
        {/* Static portrait: fallback, and placeholder until WebGL is ready. */}
        {box && (!particles || !ready) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={`fallback ${!particles && photo ? "is-photo" : ""} ${particles ? "is-loading" : ""}`}
            src={!particles && photo ? "/portrait/photo.webp" : "/portrait/cutout.webp"}
            alt="" style={box}
          />
        )}
        {particles && host && (
          <ParticleHero tier={tier} showPhoto={photo} start={!intro || ready} host={host} onReady={onReady} onFail={onFail} />
        )}
      </div>

      <div className="hero-left">
        <p className="brand">RAYYAN<sup>®</sup></p>
        <p className="role">Independent Developer · AI/ML Enthusiast · Product Builder</p>
        <p className="lede">I turn ambitious ideas into useful digital products. Exploring the intersection of artificial intelligence, engineering, design, and entrepreneurship.</p>
        <div className="actions">
          <Magnetic><a className="btn btn-lime" href="#projects">EXPLORE PROJECTS</a></Magnetic>
          <Magnetic><a className="btn" href={GITHUB_URL} target="_blank" rel="noreferrer">GITHUB ↗</a></Magnetic>
        </div>
      </div>

      <div className="hero-right">
        <p className="status"><i />AVAILABLE FOR OPPORTUNITIES</p>
        <button className="toggle" role="switch" aria-checked={photo} onClick={() => setPhoto((v) => !v)}>
          <span className="knob" />Show Photo
        </button>
        {particles && <p className="hint">Move through the portrait</p>}
      </div>
    </section>
  );
}
