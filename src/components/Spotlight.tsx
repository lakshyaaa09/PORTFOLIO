"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const highlights = [
  "GRAPHIC DESIGNER",
  "SPORTS",
  "WEB DEVELOPER",
  "CERTIFICATIONS",
  "LEADERSHIP",
];

export default function Spotlight() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = section?.querySelector<HTMLElement>("[data-spotlight-track]");
      const light = section?.querySelector<HTMLElement>("[data-spotlight-light]");
      const fadeOut = section?.querySelector<HTMLElement>("[data-spotlight-fade]");
      const words = gsap.utils.toArray<HTMLElement>("[data-spotlight-word]");

      if (!section || !track || !light || !fadeOut || words.length === 0) return;

      const getStep = () => words[0].offsetHeight;

      // Center the first word at 50% of the viewport
      gsap.set(track, { y: () => -getStep() * 0.5 });
      gsap.set(light, { autoAlpha: 0, scale: 0.92 });
      gsap.set(fadeOut, { autoAlpha: 0 });
      gsap.set(words, { opacity: 0.45, scale: 0.92 });
      gsap.set(words[0], { opacity: 1, scale: 1 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=500%",
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 1. Spotlight illuminates the first word
      timeline.to(
        light,
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.4,
          ease: "power2.out",
        },
        0
      );

      // 2. Scroll through each subsequent word into the centre spotlight
      highlights.slice(1).forEach((_, index) => {
        const prevIndex = index;
        const nextIndex = index + 1;

        timeline
          .to(
            track,
            {
              y: () => -getStep() * (nextIndex + 0.5),
              duration: 1,
              ease: "power1.inOut",
            },
            `step-${nextIndex}`
          )
          .to(
            words[prevIndex],
            {
              opacity: 0.45,
              scale: 0.92,
              duration: 0.8,
              ease: "power1.inOut",
            },
            `step-${nextIndex}`
          )
          .to(
            words[nextIndex],
            {
              opacity: 1,
              scale: 1,
              duration: 0.8,
              ease: "power1.inOut",
            },
            `step-${nextIndex}`
          )
          .to(
            light,
            {
              scale: 1.06,
              duration: 0.5,
              yoyo: true,
              repeat: 1,
              ease: "sine.inOut",
            },
            `step-${nextIndex}`
          );
      });

      // 3. Hold briefly on final word, then fade spotlight & transition smoothly to About
      timeline
        .to(light, {
          autoAlpha: 0,
          scale: 1.15,
          duration: 0.5,
          ease: "power2.in",
        })
        .to(
          words[words.length - 1],
          {
            opacity: 0,
            y: -24,
            duration: 0.4,
            ease: "power2.in",
          },
          "<"
        )
        .to(
          fadeOut,
          {
            autoAlpha: 1,
            duration: 0.45,
            ease: "none",
          },
          "-=0.15"
        );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="spotlight"
      className="relative flex h-screen min-h-[600px] items-center justify-center overflow-hidden bg-[#0c0c0c] text-[#a3b0bb]"
    >
      {/* SECTION LABEL */}
      <div className="pointer-events-none absolute left-6 top-8 z-30 font-mono text-[10px] tracking-[0.3em] text-[#a3b0bb]/60 md:left-12 md:top-12">
        WHAT DEFINES ME / 01
      </div>

      {/* VERTICALLY STACKED WORDS MOVING THROUGH CENTER */}
      <div className="relative z-10 h-full w-full overflow-hidden">
        <div
          data-spotlight-track
          className="absolute left-0 top-1/2 flex w-full flex-col will-change-transform"
        >
          {highlights.map((word) => (
            <div
              key={word}
              data-spotlight-word
              className="flex h-[30vh] w-full shrink-0 items-center justify-center px-4 md:h-[34vh]"
            >
              <h2 className="whitespace-nowrap text-center text-[clamp(2rem,7.5vw,7rem)] font-black leading-none tracking-[-0.015em] text-[#a3b0bb]">
                {word}
              </h2>
            </div>
          ))}
        </div>
      </div>

      {/* RADIAL-GRADIENT CIRCULAR SPOTLIGHT MASK */}
      <div
        data-spotlight-light
        className="pointer-events-none absolute inset-0 z-20 will-change-transform"
        style={{
          background:
            "radial-gradient(circle calc(clamp(170px, 26vw, 340px) + 5cm) at 50% 50%, rgba(163,176,187,0.06) 0%, rgba(0,0,0,0.22) 48%, rgba(0,0,0,0.78) 76%, rgba(0,0,0,0.96) 100%)",
        }}
      />

      {/* SMOOTH TRANSITION TO NEXT SECTION */}
      <div
        data-spotlight-fade
        className="pointer-events-none absolute inset-0 z-40 bg-[#0c0c0c]"
      />

      {/* BOTTOM SCROLL INDICATOR */}
      <div className="pointer-events-none absolute bottom-8 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.3em] text-[#a3b0bb]/60">
        KEEP SCROLLING ↓
      </div>
    </section>
  );
}
