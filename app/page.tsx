import About from "@/components/About";
import Contact from "@/components/Contact";
import Cursor from "@/components/Cursor";
import Exchange from "@/components/Exchange";
import GitHubLive from "@/components/GitHubLive";
import Hero from "@/components/Hero";
import Journey from "@/components/Journey";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import Projects from "@/components/Projects";
import Terminal from "@/components/Terminal";
import Universe from "@/components/Universe";

export default function Page() {
  return (
    <>
      <a className="skip" href="#skills">Skip to content</a>
      <Nav />
      <main>
        <Hero />
        <Exchange />
        <About />
        <Projects />
        <Universe />
        <Journey />
        <GitHubLive />
        <Terminal />
      </main>
      <Contact />
      <Motion />
      <Cursor />
    </>
  );
}
