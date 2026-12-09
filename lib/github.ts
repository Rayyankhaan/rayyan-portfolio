import { GITHUB_USER, PROJECTS } from "./data";

export type Repo = { name: string; url: string; language: string | null; stars: number | null; pushed: string | null };
export type Activity = { repo: string; label: string; when: string; url: string };
export type GitHubData = { live: boolean; total: number | null; repos: Repo[]; activity: Activity[] };

/** Only repository links supplied by Rayyan. No metrics are invented. */
export const FALLBACK: GitHubData = {
  live: false, total: null, activity: [],
  repos: PROJECTS.filter((p) => p.repo).map((p) => ({ name: p.repo!.split("/").pop()!, url: p.repo!, language: null, stars: null, pushed: null })),
};

const LABELS: Record<string, string> = {
  PushEvent: "Pushed code", CreateEvent: "Created a branch or repository", PullRequestEvent: "Pull request",
  IssuesEvent: "Issue", ReleaseEvent: "Published a release", ForkEvent: "Forked", WatchEvent: "Starred",
};
const CACHE = "rayyan-github";
/* eslint-disable @typescript-eslint/no-explicit-any */
export async function loadGitHub(signal: AbortSignal): Promise<GitHubData> {
  try {
    const hit = JSON.parse(sessionStorage.getItem(CACHE) ?? "null");
    if (hit && Date.now() - hit.at < 10 * 60e3) return hit.data;
  } catch {}
  const get = async (path: string) => {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}${path}`, { signal, headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(res.status === 403 || res.status === 429 ? "GitHub rate limit reached" : `GitHub returned ${res.status}`);
    return res.json();
  };
  const [user, repos, events] = await Promise.all([
    get(""), get("/repos?per_page=100&sort=pushed"), get("/events/public?per_page=30").catch(() => []),
  ]);
  const data: GitHubData = {
    live: true,
    total: user.public_repos,
    repos: (repos as any[]).map((r) => ({ name: r.name, url: r.html_url, language: r.language, stars: r.stargazers_count, pushed: r.pushed_at })),
    activity: (events as any[]).slice(0, 6).map((e) => ({
      repo: e.repo.name.split("/").pop(), label: LABELS[e.type] ?? "Activity", when: e.created_at, url: `https://github.com/${e.repo.name}`,
    })),
  };
  try { sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), data })); } catch {}
  return data;
}
