"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const WORLDS: Record<string, { bg: string; glow: string; glow2: string }> = {
  obsidian: { bg: "#10110F", glow: "rgba(199,243,107,0.10)", glow2: "rgba(199,243,107,0.02)" },
  sunset: { bg: "#2A0E14", glow: "rgba(255,113,61,0.62)", glow2: "rgba(255,98,92,0.38)" },
  creative: { bg: "#11160B", glow: "rgba(199,243,107,0.24)", glow2: "rgba(255,113,61,0.22)" },
  golden: { bg: "#241206", glow: "rgba(255,180,92,0.55)", glow2: "rgba(255,113,61,0.34)" },
};

/** Scroll orchestration: smooth scrolling, colour worlds and reveals. */
export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    let lenis: Lenis | null = null;
    const raf = (time: number) => lenis?.raf(time * 1000);
    if (!reduce) {
      lenis = new Lenis({ anchors: true, lerp: 0.11 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }
    const ctx = gsap.context(() => {
      let current = "";
      const go = (name: string) => {
        if (name === current) return;
        current = name;
        const w = WORLDS[name];
        gsap.to(root, { "--bg": w.bg, "--glow": w.glow, "--glow2": w.glow2, duration: reduce ? 0 : 1.2, ease: "power2.inOut", overwrite: "auto" });
        root.dataset.world = name;
      };
      gsap.utils.toArray<HTMLElement>("[data-world]").forEach((el) => {
        if (el === root) return;
        ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 60%", onToggle: (s) => s.isActive && go(el.dataset.world!) });
      });
      if (reduce) return;
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, { y: 56, opacity: 0, duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
        gsap.from(el.querySelectorAll(".line > span"), { yPercent: 115, duration: 1.2, stagger: 0.12, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: 14 }, { yPercent: -14, ease: "none", scrollTrigger: { trigger: el.parentElement, scrub: true } });
      });
      gsap.to(".hero-title", { yPercent: 28, opacity: 0.15, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.fromTo(".timeline-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 60%", scrub: true } });
      gsap.fromTo(".contact-sun", { yPercent: 55, scale: 0.8 }, { yPercent: 0, scale: 1, ease: "none", scrollTrigger: { trigger: "#contact", start: "top bottom", end: "bottom bottom", scrub: true } });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); gsap.ticker.remove(raf); lenis?.destroy(); };
  }, []);
  return <div className="atmosphere" aria-hidden />;
}
