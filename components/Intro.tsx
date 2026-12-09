"use client";
import { useEffect } from "react";
import { motion } from "framer-motion";

export default function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 1900);
    const key = (e: KeyboardEvent) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", key);
    return () => { clearTimeout(t); window.removeEventListener("keydown", key); };
  }, [onDone]);
  return (
    <motion.div className="intro" exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: "easeInOut" }}>
      <motion.div className="intro-light" initial={{ opacity: 0, scale: 0.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 1.5 }} />
      <motion.p className="intro-mark" initial={{ opacity: 0, letterSpacing: "0.6em" }} animate={{ opacity: 1, letterSpacing: "0.18em" }} transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}>
        RAYYAN<sup>®</sup>
      </motion.p>
      <button className="intro-skip" onClick={onDone}>Skip intro</button>
    </motion.div>
  );
}
