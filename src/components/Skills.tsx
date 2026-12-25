"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Palette, Code2, Award, Trophy } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const capabilities = [
  {
    index: "01",
    title: "Graphic Design & Identity",
    icon: Palette,
    summary:
      "Visual systems, brand marks, editorial layouts, and high-contrast digital graphics built with clarity and intent.",
    tools: ["Brand Systems", "Typography", "Visual Direction", "Figma"],
  },
  {
    index: "02",
    title: "Web Development",
    icon: Code2,
    summary:
      "Interactive, responsive interfaces engineered with modern React, Next.js, Tailwind CSS, and GSAP motion.",
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
  },
  {
    index: "03",
    title: "Leadership & Strategy",
    icon: Award,
    summary:
      "Coordinating teams, framing product direction, and turning ambiguous ideas into structured, shippable outcomes.",
    tools: ["Team Coordination", "Product Thinking", "Presentations", "Execution"],
  },
  {
    index: "04",
    title: "Sports & Discipline",
    icon: Trophy,
    summary:
      "Competitive mindset, consistency under pressure, and collaborative teamwork carried from the field into creative work.",
    tools: ["Consistency", "Teamwork", "Resilience", "Focus"],
  },
];

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-skill-card]", {
        y: 36,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.12,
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
      id="skills"
      className="relative border-t border-black/10 bg-[#f5f5f5] py-24 text-black md:py-32"
    >
      <div className="container mx-auto">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-12 bg-black" />
              <p className="font-mono text-xs tracking-[0.3em] text-black/70">
                02 / CAPABILITIES &amp; FOCUS
              </p>
            </div>
            <h2 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl md:text-6xl">
              Craft across design,{" "}
              <span className="gradient-text">code &amp; leadership.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-black/70 md:text-base">
            A multidisciplinary toolkit shaped by visual design, frontend
            engineering, and hands-on team leadership.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.index}
                data-skill-card
                className="group flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-black md:p-9"
              >
                <div>
                  <div className="mb-8 flex items-center justify-between">
                    <span className="font-mono text-xs font-medium tracking-[0.2em] text-black/60">
                      {item.index}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0c0c0c] text-[#a3b0bb]">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                  </div>

                  <h3 className="mb-3 text-2xl font-bold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-7 text-black/70 md:text-base">
                    {item.summary}
                  </p>
                </div>

                <ul
                  className="mt-8 flex flex-wrap gap-2"
                  aria-label={`${item.title} focus areas`}
                >
                  {item.tools.map((tool) => (
                    <li
                      key={tool}
                      className="rounded-full border border-black/15 bg-[#f5f5f5] px-3.5 py-1 font-mono text-xs text-black/80"
                    >
                      {tool}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
