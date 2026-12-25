"use client";

import { FormEvent, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

const EMAIL_ADDRESS = "hello@lakshya.studio";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorText, setErrorText] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus("error");
      setErrorText("Please fill in your name, email, and message.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("error");
      setErrorText("Please enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setErrorText("");

    setTimeout(() => {
      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
    }, 450);
  };

  return (
    <section
      id="contact"
      className="relative bg-[#111111] py-24 text-white md:py-32"
    >
      <div className="container mx-auto grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <div className="mb-5 flex items-center gap-4">
            <span className="h-px w-12 bg-[#a3b0bb]" />
            <p className="font-mono text-xs tracking-[0.3em] text-white/75">
              05 / LET&apos;S CONNECT
            </p>
          </div>

          <h2 className="text-4xl font-bold leading-[1.06] tracking-[-0.04em] sm:text-5xl md:text-6xl">
            Have an idea?
            <br />
            <span className="text-[#a3b0bb]">Let&apos;s build it.</span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-7 text-white/75">
            Open to creative collaborations, web development projects, brand
            design work, and new opportunities.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${EMAIL_ADDRESS}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0c0c0c] px-6 py-3 text-sm font-semibold text-[#a3b0bb] ring-1 ring-[#a3b0bb]/30 transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3b0bb]"
            >
              {EMAIL_ADDRESS}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm text-white transition-colors hover:border-[#a3b0bb] hover:text-[#a3b0bb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3b0bb]"
            >
              {copied ? (
                <>
                  <Check size={15} aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={15} aria-hidden="true" />
                  Copy Email
                </>
              )}
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-white/15 bg-white/5 p-7 md:p-9"
        >
          <div className="space-y-5">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-2 block font-mono text-xs tracking-[0.2em] text-white/80"
              >
                NAME
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
                className="w-full rounded-xl border border-white/20 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/45 focus-visible:border-[#a3b0bb] focus-visible:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-2 block font-mono text-xs tracking-[0.2em] text-white/80"
              >
                EMAIL
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-white/20 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/45 focus-visible:border-[#a3b0bb] focus-visible:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-2 block font-mono text-xs tracking-[0.2em] text-white/80"
              >
                MESSAGE
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your project or idea..."
                required
                className="w-full resize-y rounded-xl border border-white/20 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/45 focus-visible:border-[#a3b0bb] focus-visible:outline-none"
              />
            </div>

            {status === "error" && (
              <p role="alert" className="text-sm text-[#ff8a8a]">
                {errorText}
              </p>
            )}

            {status === "success" && (
              <p role="status" className="text-sm text-[#a3b0bb]">
                Thanks for reaching out — your message has been noted.
              </p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0c0c0c] px-6 py-3.5 text-sm font-semibold text-[#a3b0bb] ring-1 ring-[#a3b0bb]/30 transition-transform hover:scale-[1.01] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3b0bb]"
            >
              {status === "submitting" ? "Sending..." : "Send Message"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
