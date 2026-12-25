import Hero from "@/components/Hero";
import ReadyTransition from "@/components/ReadyTransition";
import Spotlight from "@/components/Spotlight";
import VisualIdentity from "@/components/VisualIdentity";
import SharkReveal from "@/components/SharkReveal";
import Preloader from "@/components/Preloader";

export default function Home() {
  return (
    <>
      <Preloader />
      <main id="main-content" className="overflow-x-clip bg-[#0C0C0C]">
        <Hero />
        <ReadyTransition />
        <Spotlight />
        <VisualIdentity />
        <SharkReveal />
      </main>
    </>
  );
}