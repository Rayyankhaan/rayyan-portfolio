import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "./globals.css";
import SmoothScroll from "../components/smooth-scroll";

export const metadata: Metadata = {
  title: "RAYYAN® — Rayyan Khan, Developer & Product Builder",
  description: "Independent developer, AI/ML enthusiast and product builder. I turn ambitious ideas into useful digital products.",
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#10110F" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><SmoothScroll>{children}</SmoothScroll></body></html>;
}
