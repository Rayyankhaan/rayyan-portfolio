"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { GITHUB_URL } from "@/lib/data";
import { FALLBACK, GitHubData, loadGitHub } from "@/lib/github";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function GitHubLive() {
  const [data, setData] = useState<GitHubData | null>(null);
  const [error, setError] = useState("");
  const [all, setAll] = useState(false);
  const ctrl = useRef<AbortController>(null);

  const load = useCallback(() => {
    ctrl.current?.abort();
    const c = (ctrl.current = new AbortController());
    const timer = setTimeout(() => c.abort("timeout"), 8000);
    setData(null); setError("");
    loadGitHub(c.signal).then(setData).catch((e) => {
      if (c.signal.aborted && c.signal.reason !== "timeout") return;
      setError(e instanceof Error && e.message.startsWith("GitHub") ? e.message : "Couldn’t reach GitHub");
      setData(FALLBACK);
    }).finally(() => clearTimeout(timer));
  }, []);
  useEffect(() => { load(); return () => ctrl.current?.abort(); }, [load]);

  const repos = data ? (all ? data.repos : data.repos.slice(0, 8)) : [];
  return (
    <section id="github" className="github wrap" data-world="golden">
      <p className="eyebrow">GITHUB LIVE</p>
      <div className="gh-head">
        <h2 className="mid" data-reveal>Open source,<br />in real time.</h2>
        {data?.live && <p className="gh-count"><strong>{data.total}</strong>public repositories</p>}
      </div>
      {!data && <div className="gh-loading" role="status">Fetching from GitHub…<div>{[0, 1, 2, 3].map((i) => <i key={i} />)}</div></div>}
      {error && (
        <p className="gh-error" role="alert">{error}. Showing saved repository links without metrics. <button onClick={load}>Try again</button></p>
      )}
      {data && (
        <>
          <ul className="gh-repos">
            {repos.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noreferrer">
                  <strong>{r.name}</strong>
                  <span>{r.language ?? (data.live ? "—" : "View on GitHub")}</span>
                  <span>{r.stars !== null ? `★ ${r.stars}` : ""}</span>
                  <span>{r.pushed ? day(r.pushed) : ""}</span>
                  <b>↗</b>
                </a>
              </li>
            ))}
          </ul>
          {data.repos.length > 8 && <button className="btn" onClick={() => setAll((v) => !v)}>{all ? "Show fewer" : `Show all ${data.repos.length}`}</button>}
          {data.activity.length > 0 && (
            <div className="gh-activity">
              <h3>Recent public activity</h3>
              <ul>{data.activity.map((a, i) => <li key={i}><a href={a.url} target="_blank" rel="noreferrer"><b>{a.label}</b> · {a.repo}</a><time dateTime={a.when}>{day(a.when)}</time></li>)}</ul>
            </div>
          )}
        </>
      )}
      <p className="gh-profile"><a href={GITHUB_URL} target="_blank" rel="noreferrer">github.com/Rayyankhaan ↗</a></p>
    </section>
  );
}
