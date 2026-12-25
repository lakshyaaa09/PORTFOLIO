"use client";

import { ArrowUpRight } from "lucide-react";

interface ContactButtonProps {
  className?: string;
}

export default function ContactButton({ className = "" }: ContactButtonProps) {
  return (
    <a
      href="#contact"
      className={`group inline-flex min-h-11 items-center gap-2.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7E2EA] sm:px-7 sm:py-3.5 sm:text-sm ${className}`}
      style={{
        background:
          "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)",
        boxShadow:
          "inset 0 1px 12px rgba(255, 255, 255, 0.35), inset 0 -4px 16px rgba(182, 0, 168, 0.45), 0 10px 30px rgba(118, 33, 176, 0.35)",
        outline: "2px solid rgba(255, 255, 255, 0.92)",
        outlineOffset: "-3px",
      }}
    >
      <span>Contact Me</span>
      <ArrowUpRight
        size={16}
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
