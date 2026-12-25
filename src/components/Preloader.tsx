"use client";

import { useEffect, useState } from "react";

// 5x7 Dot-Matrix patterns for digits 0-9
const DOT_DIGITS: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};

// 7x7 Upright Dot-Matrix Arrow (pointing straight UP)
const DOT_ARROW_UP = [
  "0001000",
  "0011100",
  "0111110",
  "1101011",
  "0001000",
  "0001000",
  "0001000",
];

function DotMatrixGrid({
  rows,
  dotSizeClass,
}: {
  rows: string[];
  dotSizeClass: string;
}) {
  return (
    <div className="flex flex-col gap-[3px] sm:gap-[4px]" aria-hidden="true">
      {rows.map((row, rIdx) => (
        <div key={rIdx} className="flex gap-[3px] sm:gap-[4px]">
          {row.split("").map((cell, cIdx) => {
            const on = cell === "1";
            return (
              <span
                key={cIdx}
                className={`${dotSizeClass} rounded-full ${
                  on
                    ? "bg-[#ff263b] shadow-[0_0_8px_#ff1e34,0_0_16px_rgba(255,30,52,0.75),inset_0_0_3px_#ff9aa4]"
                    : "bg-[#120708]"
                }`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

const KNURLED_STEEL_STYLE = {
  backgroundColor: "#8b928f",
  backgroundImage: [
    "radial-gradient(ellipse 85% 60% at 50% 18%, rgba(242,245,244,0.68) 0%, rgba(165,172,169,0.28) 48%, rgba(56,62,60,0.75) 100%)",
    "repeating-linear-gradient(45deg, rgba(255,255,255,0.13) 0px, rgba(255,255,255,0.13) 1px, transparent 1px, transparent 4px)",
    "repeating-linear-gradient(-45deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 1px, transparent 1px, transparent 4px)",
  ].join(", "),
};

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const duration = prefersReducedMotion ? 500 : 2400;
    const startTime = performance.now();
    let rafId = 0;
    let arriveTimer: ReturnType<typeof setTimeout>;
    let finishTimer: ReturnType<typeof setTimeout>;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const nextValue = Math.min(100, Math.round(eased * 100));

      setProgress(nextValue);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        setArrived(true);

        arriveTimer = setTimeout(() => {
          setDoorsOpen(true);

          finishTimer = setTimeout(() => {
            setFinished(true);
          }, 850);
        }, 280);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      clearTimeout(arriveTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  if (finished) return null;

  const formattedDigits =
    progress === 100
      ? ["1", "0", "0"]
      : String(progress).padStart(2, "0").split("");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio: ${progress} percent`}
      className={`fixed inset-0 z-[100] overflow-hidden ${
        doorsOpen ? "pointer-events-none" : ""
      }`}
    >
      {/* LEFT KNURLED STAINLESS-STEEL ELEVATOR DOOR */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1/2 border-r border-black/35 transition-transform duration-[820ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          ...KNURLED_STEEL_STYLE,
          transform: doorsOpen ? "translateX(-100%)" : "translateX(0)",
        }}
      />

      {/* RIGHT KNURLED STAINLESS-STEEL ELEVATOR DOOR */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-1/2 border-l border-white/20 transition-transform duration-[820ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          ...KNURLED_STEEL_STYLE,
          transform: doorsOpen ? "translateX(100%)" : "translateX(0)",
        }}
      />

      {/* CENTERED VERTICAL GLOSSY BLACK ELEVATOR LED PANEL */}
      <div
        className="relative z-10 flex h-full w-full items-center justify-center px-6 transition-opacity duration-300"
        style={{ opacity: doorsOpen ? 0 : 1 }}
      >
        {/* Top-Left & Top-Right Metallic Mounting Screws */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-6 top-6 flex h-5 w-5 items-center justify-center rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(255,255,255,0.85)] ring-1 ring-black/50 sm:left-10 sm:top-10 sm:h-6 sm:w-6"
          style={{
            background:
              "radial-gradient(circle at 32% 30%, #f1f5f4 0%, #9ca3a0 52%, #3a403e 100%)",
          }}
        >
          <span className="h-[1.5px] w-3 -rotate-[25deg] rounded-full bg-black/65 shadow-[0_1px_0_rgba(255,255,255,0.35)]" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-6 flex h-5 w-5 items-center justify-center rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(255,255,255,0.85)] ring-1 ring-black/50 sm:right-10 sm:top-10 sm:h-6 sm:w-6"
          style={{
            background:
              "radial-gradient(circle at 32% 30%, #f1f5f4 0%, #9ca3a0 52%, #3a403e 100%)",
          }}
        >
          <span className="h-[1.5px] w-3 rotate-[18deg] rounded-full bg-black/65 shadow-[0_1px_0_rgba(255,255,255,0.35)]" />
        </div>

        <div className="relative flex h-[min(74vh,520px)] w-[min(76vw,290px)] flex-col items-center justify-evenly rounded-[4px] border border-black/80 bg-[#050606] px-6 py-10 shadow-[0_28px_70px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.12)] sm:w-[320px]">
          {/* Subtle top glass reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 rounded-t-[4px] bg-gradient-to-b from-white/[0.08] to-transparent"
          />

          {/* Top: Upright Dot-Matrix Red Arrow */}
          <div
            className={`relative z-10 transition-opacity duration-200 ${
              arrived ? "opacity-100" : "animate-pulse"
            }`}
          >
            <DotMatrixGrid
              rows={DOT_ARROW_UP}
              dotSizeClass="h-[9px] w-[9px] sm:h-[11px] sm:w-[11px]"
            />
          </div>

          {/* Center/Bottom: Dot-Matrix Red LED 00 -> 100 */}
          <div className="relative z-10 flex items-center justify-center gap-3 sm:gap-4">
            {formattedDigits.map((digit, index) => (
              <DotMatrixGrid
                key={`${index}-${formattedDigits.length}`}
                rows={DOT_DIGITS[digit] ?? DOT_DIGITS["0"]}
                dotSizeClass="h-[8px] w-[8px] sm:h-[10px] sm:w-[10px]"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
