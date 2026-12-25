"use client";

import { ArrowUp } from "lucide-react";

const footerLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black py-10 text-white">
      <div className="container mx-auto flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="text-lg font-bold tracking-tight">
            LAKSHYA<span className="text-[#a3b0bb]">.</span>
          </p>
          <p className="mt-1 font-mono text-xs text-white/60">
            Design · Technology · Leadership
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-6">
          {footerLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-white/75 transition-colors hover:text-[#a3b0bb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3b0bb]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#"
          aria-label="Back to top"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-mono text-xs text-white transition-colors hover:border-[#a3b0bb] hover:text-[#a3b0bb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3b0bb]"
        >
          TOP
          <ArrowUp size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
