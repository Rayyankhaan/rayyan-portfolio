"use client";
import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { ABOUT, BUILDING_WITH, EDUCATION, GITHUB_URL, LEARNING, PROJECTS } from "@/lib/data";

const Link = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;
const COMMANDS = ["help", "about", "projects", "skills", "github", "contact", "clear"];

function run(cmd: string): ReactNode {
  switch (cmd) {
    case "help": return <>Commands: {COMMANDS.join(" · ")}</>;
    case "about": return <>{ABOUT}<br />Education: {EDUCATION}</>;
    case "projects": return PROJECTS.map((p) => (
      <div key={p.id}>{p.id} {p.name} [{p.status}] {p.site && <Link href={p.site}>site</Link>} {p.repo && <Link href={p.repo}>code</Link>}</div>
    ));
    case "skills": return <>Building with: {BUILDING_WITH.join(", ")}<br />Learning: {LEARNING.join(", ")}</>;
    case "github": return <Link href={GITHUB_URL}>{GITHUB_URL}</Link>;
    case "contact": return <>Reach me through GitHub: <Link href={GITHUB_URL}>{GITHUB_URL}</Link></>;
    default: return <>Command not found: {cmd}. Type “help”.</>;
  }
}

export default function Terminal() {
  const [log, setLog] = useState<{ cmd: string; out: ReactNode }[]>([]);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const at = useRef(0);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { body.current?.scrollTo({ top: body.current.scrollHeight }); }, [log]);

  const exec = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    history.current.push(cmd); at.current = history.current.length;
    setLog((l) => (cmd === "clear" ? [] : [...l, { cmd, out: run(cmd) }]));
    setValue("");
  };

  return (
    <section id="terminal" className="terminal wrap" data-world="golden">
      <h2 className="mid" data-reveal>Ask the terminal.</h2>
      <div className="term" data-reveal>
        <div className="term-bar" aria-hidden><i /><i /><i /><span>rayyan@studio: ~</span></div>
        <div className="term-body" ref={body} data-lenis-prevent role="log" aria-live="polite" onClick={() => input.current?.focus({ preventScroll: true })}>
          <p>RAYYAN® shell. Type “help” to begin.</p>
          {log.map((l, i) => (<div key={i}><p className="cmd">❯ {l.cmd}</p><div className="out">{l.out}</div></div>))}
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); exec(value); }}>
            <label htmlFor="cmd">❯<span className="sr-only">Terminal command</span></label>
            <input id="cmd" ref={input} value={value} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="type a command"
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                e.preventDefault();
                at.current = Math.max(0, Math.min(history.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1)));
                setValue(history.current[at.current] ?? "");
              }} />
          </form>
        </div>
        <div className="term-quick">{COMMANDS.slice(0, 6).map((c) => <button key={c} onClick={() => exec(c)}>{c}</button>)}</div>
      </div>
    </section>
  );
}
