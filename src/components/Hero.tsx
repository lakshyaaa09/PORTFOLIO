"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import LightRays from "@/components/LightRays";

gsap.registerPlugin(useGSAP);

const HERO_TOKENS = ["HI,", "I’M", "LAKSHYA"] as const;

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.set("[data-hero-char], [data-hero-sub]", {
          yPercent: 0,
          autoAlpha: 1,
        });
        return;
      }

      // React Bits SplitText-style character entrance + subtle role lockup
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        "[data-hero-char]",
        { yPercent: 105, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.65,
          stagger: 0.025,
        },
        0.1
      ).fromTo(
        "[data-hero-sub]",
        { y: 12, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.08,
        },
        0.38
      );
    },
    { scope: heroRef }
  );

  return (
    <section
      ref={heroRef}
      className="relative isolate flex h-[100dvh] min-h-[600px] w-full flex-col items-center justify-center overflow-x-clip overflow-y-hidden bg-[#0C0C0C] text-[#A3B0BB]"
    >
      {/* REACT BITS LIGHT RAYS BACKDROP */}
      <LightRays
        raysColor="#a3b0bb"
        raysSpeed={0.8}
        lightSpread={0.55}
        rayLength={1.25}
        followMouse
        mouseInfluence={0.14}
      />

      {/* CENTERPIECE SPLIT-TEXT DISPLAY HEADING */}
      <div className="relative z-10 w-full px-4 text-center sm:px-6 md:px-10">
        <h1
          aria-label="Hi, i’m lakshya"
          className="mx-auto flex w-full flex-nowrap items-center justify-center gap-x-[0.26em] whitespace-nowrap text-[10.4vw] font-black uppercase leading-none tracking-[-0.01em] sm:text-[10.7vw] md:text-[10.9vw] lg:text-[11.1vw]"
        >
          {HERO_TOKENS.map((word) => (
            <span
              key={word}
              aria-hidden="true"
              className="inline-flex overflow-hidden py-1"
            >
              {word.split("").map((char, idx) => (
                <span
                  key={`${word}-${idx}`}
                  data-hero-char
                  className="hero-heading inline-block will-change-transform"
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p
          data-hero-sub
          className="mx-auto mt-5 font-mono text-[11px] uppercase tracking-[0.28em] text-[#A3B0BB]/75 sm:mt-6 sm:text-xs"
        >
          Creative Developer · Design &amp; Motion
        </p>
      </div>

      {/* SUBTLE BOTTOM SCROLL CUE */}
      <div
        data-hero-sub
        className="pointer-events-none absolute bottom-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.3em] text-[#A3B0BB]/60"
      >
        SCROLL TO EXPLORE ↓
      </div>
    </section>
  );
}
