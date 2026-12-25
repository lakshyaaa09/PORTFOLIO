
"use client";

import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

const navLinks = [
  { name: "About", href: "#about" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-white/10 bg-black text-white">
      <nav className="container mx-auto flex h-20 items-center justify-between">
        {/* Logo */}
        <a href="#" className="text-2xl font-bold tracking-tight text-white">
          LS<span className="text-[#b7ff38]">.</span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm text-white transition-colors duration-300 hover:text-[#b7ff38]"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Contact Button */}
        <a
          href="#contact"
          className="hidden items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-sm text-white transition-all duration-300 hover:border-[#b7ff38] hover:bg-[#b7ff38] hover:text-black md:flex"
        >
          Let&apos;s Talk
          <ArrowUpRight size={16} />
        </a>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-white md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-black px-6 py-8 md:hidden">
          <div className="flex flex-col gap-7">
            {[...navLinks, { name: "Contact", href: "#contact" }].map(
              (link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-lg text-white transition-colors hover:text-[#b7ff38]"
                >
                  {link.name}
                </a>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}