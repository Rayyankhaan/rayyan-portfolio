// All site copy lives here. Edit this file to update the portfolio.
export const GITHUB_USER = "Rayyankhaan";
export const GITHUB_URL = "https://github.com/Rayyankhaan";

export type Project = {
  id: string; name: string; status: "LIVE PRODUCT" | "EXPERIMENT"; description: string;
  site?: string; repo?: string; art: "citevy" | "xray" | "vidomate" | "cleandata" | "rayix" | "gridlock";
  bg: string; fg: string; accent: string;
};

export const PROJECTS: Project[] = [
  { id: "01", name: "Citevy AI", status: "LIVE PRODUCT", art: "citevy",
    description: "AI-powered SEO/AEO/GEO SaaS platform.",
    site: "https://rankpilotai-mu.vercel.app/", repo: "https://github.com/Rayyankhaan/RankPilot-AI",
    bg: "#C7F36B", fg: "#10110F", accent: "#10110F" },
  { id: "02", name: "Subscription X-Ray", status: "LIVE PRODUCT", art: "xray",
    description: "Privacy-first subscription waste scanner.",
    site: "https://subscription-x-ray.vercel.app/", repo: "https://github.com/Rayyankhaan/subscription-x-ray",
    bg: "#10110F", fg: "#F2F0E8", accent: "#C7F36B" },
  { id: "03", name: "VidoMate", status: "LIVE PRODUCT", art: "vidomate",
    description: "Online video tools platform.",
    site: "https://vidomate.vercel.app/", repo: "https://github.com/Rayyankhaan/VIDOMATE-v2",
    bg: "#FF713D", fg: "#10110F", accent: "#F2F0E8" },
  { id: "04", name: "CleanData Studio", status: "LIVE PRODUCT", art: "cleandata",
    description: "Browser-based spreadsheet cleaning platform.",
    site: "https://cleandata-studio.vercel.app/",
    bg: "#F2F0E8", fg: "#10110F", accent: "#FF625C" },
  { id: "05", name: "Rayix AI", status: "EXPERIMENT", art: "rayix",
    description: "An AI experiment. The source is on GitHub.",
    repo: "https://github.com/Rayyankhaan/Rayix-AI",
    bg: "#FF625C", fg: "#10110F", accent: "#F2F0E8" },
  { id: "06", name: "Gridlock Go 3D", status: "EXPERIMENT", art: "gridlock",
    description: "Experimental 3D traffic puzzle game.",
    bg: "#FFB45C", fg: "#10110F", accent: "#10110F" },
];

export const TICKER = [
  { no: "01", label: "ENGINEERING", dir: -1, speed: 70,
    items: ["PYTHON", "JAVASCRIPT", "HTML", "CSS", "REACT", "NEXT.JS", "THREE.JS"] },
  { no: "02", label: "ARTIFICIAL INTELLIGENCE", dir: 1, speed: 48,
    items: ["ARTIFICIAL INTELLIGENCE", "MACHINE LEARNING", "DEEP LEARNING", "DATA SCIENCE"] },
  { no: "03", label: "INFRASTRUCTURE", dir: -1, speed: 95,
    items: ["SUPABASE", "GIT", "GITHUB", "VERCEL", "LINUX", "CLOUD ENGINEERING"] },
];

export const BUILDING_WITH = ["Python", "JavaScript", "HTML", "CSS", "React", "Next.js", "Three.js", "Supabase", "Git", "Vercel"];
export const LEARNING = ["Advanced Machine Learning", "Deep Learning", "Data Science", "Cloud Engineering"];

export const TIMELINE = [
  { title: "The starting line", text: "Beginning my B.Tech CSE (AI/ML) journey." },
  { title: "Foundations", text: "Exploring programming and machine learning." },
  { title: "Hands on", text: "Developing practical projects." },
  { title: "Intelligence", text: "Building AI-powered applications." },
  { title: "Shipping", text: "Developing live SaaS products." },
  { title: "Next", text: "Experimenting with new technologies." },
];

export const ABOUT = "I'm an independent developer exploring how technology can solve real problems. I enjoy building digital products, experimenting with AI, and turning ambitious ideas into functional experiences.";
export const EDUCATION = "B.Tech CSE (AI/ML), expected 2027.";
