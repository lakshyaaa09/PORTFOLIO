
"use client";

import { useEffect, useState } from "react";

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [zooming, setZooming] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const duration = 2400;
    const startTime = Date.now();

    let zoomTimer: ReturnType<typeof setTimeout>;
    let finishTimer: ReturnType<typeof setTimeout>;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const percentage = Math.min(elapsed / duration, 1);

      // Smooth loading progression
      const eased = 1 - Math.pow(1 - percentage, 3);
      const value = Math.floor(eased * 100);

      setProgress(value);

      if (percentage >= 1) {
        clearInterval(interval);
        setProgress(100);

        zoomTimer = setTimeout(() => {
          setZooming(true);

          finishTimer = setTimeout(() => {
            setFinished(true);
          }, 1050);
        }, 350);
      }
    }, 20);

    return () => {
      clearInterval(interval);
      clearTimeout(zoomTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  if (finished) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#08090d] ${
        zooming
          ? "pointer-events-none"
          : ""
      }`}
      style={{
        opacity: zooming ? 0 : 1,
        transition: "opacity 550ms ease 650ms",
      }}
    >
      {/* PERCENTAGE */}
      <div
        className="flex items-center justify-center whitespace-nowrap font-bold tracking-[-0.07em] text-white"
        style={{
          transform: zooming ? "scale(35)" : "scale(1)",
          transition: zooming
            ? "transform 950ms cubic-bezier(0.76, 0, 0.24, 1)"
            : "transform 300ms ease",
          transformOrigin: "center center",
        }}
      >
        <span className="text-[clamp(5rem,15vw,12rem)]">
          {String(progress).padStart(2, "0")}
        </span>

        <span className="ml-2 text-[clamp(2rem,5vw,4rem)] text-[#a3b0bb]">
          %
        </span>
      </div>

      {/* SUBTLE LABEL */}
      <div
        className="absolute bottom-12 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.3em] text-white/40"
      >
        LOADING
      </div>
    </div>
  );
}
