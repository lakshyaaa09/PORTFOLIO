"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!prefersReducedMotion) {
        gsap.fromTo(
          "[data-hero-heading]",
          { y: 40, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, ease: "power2.out", delay: 0.15 }
        );
      }
    },
    { scope: heroRef }
  );

  return (
    <section
      ref={heroRef}
      className="relative isolate flex h-[100dvh] min-h-[600px] w-full flex-col items-center justify-center overflow-x-clip overflow-y-hidden bg-[#0C0C0C]"
    >
      {/* Massive Gradient Display Heading */}
      <div className="relative z-0 w-full overflow-hidden px-4 sm:px-6 md:px-10">
        <h1
          data-hero-heading
          className="hero-heading w-full whitespace-nowrap text-center text-[10.6vw] font-black uppercase leading-none tracking-[-0.01em] sm:text-[10.9vw] md:text-[11.1vw] lg:text-[11.3vw]"
        >
          Hi, i&apos;m lakshya
        </h1>
      </div>
    </section>
  );
}