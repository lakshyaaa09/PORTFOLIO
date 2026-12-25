
"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

const interests = [
  {
    number: "01",
    title: "Creative Thinking",
    description:
      "I enjoy exploring different perspectives, experimenting with ideas and finding creative ways to solve problems.",
  },
  {
    number: "02",
    title: "Design & Branding",
    description:
      "I like turning simple ideas into visual designs, building identities and understanding how design communicates.",
  },
  {
    number: "03",
    title: "Technology & Business",
    description:
      "I'm curious about emerging technologies, AI and how innovative ideas can become meaningful businesses.",
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white py-28 text-black md:py-36"
    >
      <div className="container relative z-10 mx-auto">

        {/* SECTION HEADING */}
        <div className="mb-16 flex items-center gap-4">
          <span className="h-px w-12 bg-[#0c0c0c]" />
          <p className="font-mono text-xs tracking-[0.3em] text-black/50">
            01 / ABOUT ME
          </p>
        </div>

        {/* MAIN INTRO */}
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">

          <div>
            <h2 className="max-w-4xl text-4xl font-bold leading-[1.15] tracking-[-0.02em] sm:text-5xl md:text-6xl lg:text-7xl">
              Curious by nature.
              <br />
              <span className="gradient-text">Creative by choice.</span>
            </h2>

            <p className="mt-10 max-w-2xl text-lg leading-8 text-black/65">
              I&apos;m someone who enjoys exploring ideas and turning them into
              something meaningful. My interests lie across creativity,
              design, technology and business.
            </p>

            <p className="mt-5 max-w-2xl text-base leading-8 text-black/55">
              From experimenting with design tools to learning about new
              technologies and working on business ideas, I enjoy the process
              of discovering something new, trying it out and learning along
              the way.
            </p>

            <a
              href="#projects"
              className="mt-9 inline-flex items-center gap-3 border-b border-black/20 pb-2 text-sm font-semibold transition-colors hover:border-[#0c0c0c] hover:text-black"
            >
              Explore what I do
              <ArrowUpRight size={17} />
            </a>
          </div>

          {/* SIDE NOTE */}
          <div className="relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl bg-[#f5f5f5] p-8 md:p-10">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#a3b0bb]/30 blur-3xl" />

            <div className="relative">
              <span className="font-mono text-xs tracking-[0.25em] text-black/40">
                A LITTLE ABOUT MY APPROACH
              </span>
            </div>

            <div className="relative">
              <p className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                Learn.
                <br />
                Experiment.
                <br />
                <span className="text-[#8bbf19]">Create something new.</span>
              </p>
            </div>

            <div className="relative flex items-center justify-between">
              <span className="font-mono text-xs text-black/40">
                ALWAYS IN PROGRESS_
              </span>
              <ArrowDownRight size={25} />
            </div>
          </div>
        </div>

        {/* INTEREST AREAS */}
        <div className="mt-28">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-3 font-mono text-xs tracking-[0.25em] text-black/40">
                WHAT INTERESTS ME
              </p>
              <h3 className="text-3xl font-bold tracking-tight md:text-4xl">
                Things I enjoy exploring.
              </h3>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {interests.map((item) => (
              <div
                key={item.number}
                className="group rounded-xl border border-black/10 bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-[#0c0c0c] hover:shadow-xl hover:shadow-black/5 md:p-8"
              >
                <div className="mb-12 flex items-center justify-between">
                  <span className="font-mono text-xs text-black/40">
                    {item.number}
                  </span>
                  <ArrowUpRight
                    size={20}
                    className="text-black/30 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-black"
                  />
                </div>

                <h4 className="mb-4 text-xl font-bold">{item.title}</h4>

                <p className="text-sm leading-7 text-black/55">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
