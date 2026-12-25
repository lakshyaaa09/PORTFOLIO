"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ReadyTransition() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      gsap.set("[data-transition-stage]", {
        clipPath: prefersReducedMotion
          ? "circle(150% at 50% 50%)"
          : "circle(0% at 50% 50%)",
      });
      gsap.set("[data-transition-track]", { x: 0 });

      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=220%",
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      scrollTl
        .to(
          "[data-transition-stage]",
          {
            clipPath: "circle(150% at 50% 50%)",
            duration: 0.9,
            ease: "none",
          },
          0
        )
        .to(
          section,
          {
            backgroundColor: "#0c0c0c",
            duration: 0.2,
            ease: "none",
          },
          0.7
        )
        .to(
          "[data-transition-track]",
          {
            x: () => -window.innerWidth,
            duration: 1.7,
            ease: "none",
          },
          0.9
        )
        .to(
          "[data-transition-track]",
          {
            autoAlpha: 0,
            duration: 0.35,
            ease: "none",
          },
          2.65
        );

      if (!prefersReducedMotion) {
        gsap.from("#about .container > *", {
          y: 40,
          autoAlpha: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "#about",
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Explore portfolio transition"
      className="relative isolate flex h-[100dvh] w-full items-center overflow-hidden bg-[#0C0C0C]"
    >
      <div
        data-transition-stage
        className="pointer-events-none absolute inset-0 flex items-center overflow-hidden bg-[#0c0c0c]"
      >
        <div
          data-transition-track
          className="flex h-full w-[200vw] shrink-0 items-center"
        >
          <div className="flex h-full w-screen shrink-0 items-center justify-center px-6">
            <p className="whitespace-nowrap text-[10.5vw] font-black leading-none tracking-[-0.02em] text-[#a3b0bb]">
              ARE YOU READY<span className="text-white">?</span>
            </p>
          </div>

          <div className="flex h-full w-screen shrink-0 items-center justify-center px-6">
            <p className="whitespace-nowrap text-[11.5vw] font-black leading-none tracking-[-0.02em] text-[#a3b0bb]">
              TO EXPLORE<span className="text-white">.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}