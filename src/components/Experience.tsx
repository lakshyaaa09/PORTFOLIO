"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const milestones = [
  {
    period: "2025 — PRESENT",
    role: "Creative Developer & Graphic Designer",
    organization: "Independent Studio & Projects",
    description:
      "Designing brand identities, interactive web experiences, and motion-driven portfolios combining Space Grotesk editorial typography with modern frontend stacks.",
    tag: "Design × Web",
  },
  {
    period: "2024 — PRESENT",
    role: "Leadership & Team Coordination",
    organization: "Design, Tech & Sports Initiatives",
    description:
      "Leading collaborative builds, organizing creative sprints, and applying competitive sports discipline to team execution and delivery.",
    tag: "Leadership",
  },
  {
    period: "2024 — 2026",
    role: "Technical & Design Certifications",
    organization: "Web Engineering, UI/UX & Visual Design",
    description:
      "Completed structured coursework and hands-on certifications across modern JavaScript/TypeScript, responsive UI architecture, and graphic design fundamentals.",
    tag: "Certifications",
  },
];

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-experience-item]", {
        y: 28,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative border-t border-black/10 bg-[#f5f5f5] py-24 text-black md:py-32"
    >
      <div className="container mx-auto">
        <div className="mb-14">
          <div className="mb-5 flex items-center gap-4">
            <span className="h-px w-12 bg-black" />
            <p className="font-mono text-xs tracking-[0.3em] text-black/70">
              04 / JOURNEY &amp; CERTIFICATIONS
            </p>
          </div>
          <h2 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl md:text-6xl">
            Experience, leadership{" "}
            <span className="gradient-text">&amp; milestones.</span>
          </h2>
        </div>

        <div className="divide-y divide-black/10 border-y border-black/10">
          {milestones.map((item) => (
            <article
              key={item.role}
              data-experience-item
              className="grid gap-6 py-8 md:grid-cols-[220px_1fr_auto] md:items-start md:gap-10 md:py-10"
            >
              <p className="font-mono text-xs tracking-[0.2em] text-black/70">
                {item.period}
              </p>

              <div>
                <h3 className="text-2xl font-bold tracking-tight">
                  {item.role}
                </h3>
                <p className="mt-1 font-mono text-xs tracking-[0.15em] text-black/65">
                  {item.organization}
                </p>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-black/75 md:text-base">
                  {item.description}
                </p>
              </div>

              <span className="inline-flex w-fit rounded-full bg-[#0c0c0c] px-4 py-1.5 font-mono text-xs font-semibold text-[#a3b0bb]">
                {item.tag}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
