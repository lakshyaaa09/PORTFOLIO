"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, X } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type ProjectCategory = "All" | "Design" | "Development" | "Strategy";

interface ProjectItem {
  id: string;
  number: string;
  title: string;
  category: Exclude<ProjectCategory, "All">;
  year: string;
  summary: string;
  details: string;
  stack: string[];
}

const projects: ProjectItem[] = [
  {
    id: "kinetic-portfolio",
    number: "01",
    title: "Kinetic Studio Portfolio",
    category: "Development",
    year: "2026",
    summary:
      "Scroll-choreographed personal portfolio featuring an orbital hero reveal, horizontal typography stage, and theater spotlight mask.",
    details:
      "Engineered with Next.js App Router, Tailwind CSS v4, and GSAP ScrollTrigger. Built around a high-contrast white, black, and neon-lime visual system with reduced-motion support.",
    stack: ["Next.js", "TypeScript", "GSAP", "Tailwind CSS"],
  },
  {
    id: "editorial-identity",
    number: "02",
    title: "Editorial Brand System",
    category: "Design",
    year: "2026",
    summary:
      "Bold typographic identity system pairing geometric grotesk display scales with modular grid layouts and poster-inspired compositions.",
    details:
      "Developed a cohesive visual language covering color tokens, typographic hierarchy, social templates, and print-ready brand guidelines.",
    stack: ["Brand Identity", "Typography", "Grid Systems", "Figma"],
  },
  {
    id: "campus-tech-initiative",
    number: "03",
    title: "Creative Tech Initiative",
    category: "Strategy",
    year: "2025",
    summary:
      "Student-led design and technology showcase connecting builders, designers, and early-stage product ideas.",
    details:
      "Led event direction, visual branding, and cross-functional coordination for workshops and collaborative build sprints.",
    stack: ["Leadership", "Event Direction", "Visual Design", "Strategy"],
  },
  {
    id: "interactive-motion-lab",
    number: "04",
    title: "Interactive Motion Studies",
    category: "Development",
    year: "2025",
    summary:
      "A collection of micro-interactions, scrubbed scroll transitions, and typographic experiments for modern web experiences.",
    details:
      "Focused on 60fps GPU-friendly transforms, clip-path reveals, and accessible motion fallbacks across desktop and mobile viewports.",
    stack: ["React", "GSAP ScrollTrigger", "CSS Clip-Path", "Accessibility"],
  },
];

const categories: ProjectCategory[] = [
  "All",
  "Development",
  "Design",
  "Strategy",
];

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-project-card]", {
        y: 32,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.1,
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

  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative border-t border-black/10 bg-white py-24 text-black md:py-32"
    >
      <div className="container mx-auto">
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-12 bg-black" />
              <p className="font-mono text-xs tracking-[0.3em] text-black/70">
                03 / SELECTED WORK
              </p>
            </div>
            <h2 className="text-4xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl md:text-6xl">
              Projects &amp;{" "}
              <span className="gradient-text">explorations.</span>
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter projects by category"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`min-h-11 rounded-full px-5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                    isActive
                      ? "bg-[#0c0c0c] text-[#a3b0bb] font-semibold"
                      : "border border-black/15 bg-white text-black/75 hover:border-black hover:text-black"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              data-project-card
              className="group flex flex-col justify-between rounded-2xl border border-black/10 bg-[#f5f5f5] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-black md:p-9"
            >
              <div>
                <div className="mb-8 flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.2em] text-black/65">
                    {project.number} / {project.category.toUpperCase()}
                  </span>
                  <span className="font-mono text-xs text-black/65">
                    {project.year}
                  </span>
                </div>

                <h3 className="mb-3 text-2xl font-bold tracking-tight md:text-3xl">
                  {project.title}
                </h3>

                <p className="text-sm leading-7 text-black/75 md:text-base">
                  {project.summary}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">
                <ul className="flex flex-wrap gap-2">
                  {project.stack.slice(0, 3).map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-white px-3 py-1 font-mono text-xs text-black/80"
                    >
                      {item}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0c0c0c] px-5 py-2 text-xs font-semibold text-[#a3b0bb] transition-colors hover:bg-[#a3b0bb] hover:text-[#0c0c0c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  View Details
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative w-full max-w-xl rounded-2xl border border-black/15 bg-white p-7 text-black shadow-2xl md:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-black transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <p className="mb-3 font-mono text-xs tracking-[0.25em] text-black/65">
              {selectedProject.number} / {selectedProject.category.toUpperCase()}{" "}
              · {selectedProject.year}
            </p>

            <h3
              id="project-modal-title"
              className="mb-4 pr-10 text-3xl font-bold tracking-tight"
            >
              {selectedProject.title}
            </h3>

            <p className="mb-4 text-base leading-7 text-black/80">
              {selectedProject.summary}
            </p>

            <p className="mb-6 text-sm leading-7 text-black/70">
              {selectedProject.details}
            </p>

            <ul className="flex flex-wrap gap-2">
              {selectedProject.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full bg-[#0c0c0c] px-3.5 py-1 font-mono text-xs font-medium text-[#a3b0bb]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
