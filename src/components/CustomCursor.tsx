"use client";

import { useEffect, useRef } from "react";

export interface SilkyRibbonProps {
  length?: number;
  width?: number;
  smooth?: number;
  alpha?: number;
}

export function SilkyRibbon({
  length = 26,
  width = 10,
  smooth = 0.6,
  alpha = 0.9,
}: SilkyRibbonProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pts: Array<{ x: number; y: number }> = [];
    let mx = 0;
    let my = 0;
    let hx = 0;
    let hy = 0;
    let initialized = false;
    let id = 0;

    const fit = () => {
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!initialized) {
        hx = mx;
        hy = my;
        initialized = true;
      }
    };

    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("pointermove", move, { passive: true });

    const tint = (a: number) => `rgba(255, 255, 255, ${a})`;

    const loop = () => {
      if (initialized) {
        hx += (mx - hx) * smooth;
        hy += (my - hy) * smooth;
        pts.push({ x: hx, y: hy });
        if (pts.length > length) pts.shift();

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        if (pts.length >= 4) {
          const left: Array<[number, number]> = [];
          const right: Array<[number, number]> = [];

          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1];
            const b = pts[i];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 1;
            const nx = -dy / d;
            const ny = dx / d;
            const t = i / (pts.length - 1);
            const w = Math.sin(t * Math.PI) * width * 0.5 + t * width * 0.18;
            left.push([b.x + nx * w, b.y + ny * w]);
            right.push([b.x - nx * w, b.y - ny * w]);
          }

          ctx.beginPath();
          ctx.moveTo(left[0][0], left[0][1]);
          for (let i = 1; i < left.length; i++) {
            ctx.lineTo(left[i][0], left[i][1]);
          }
          for (let i = right.length - 1; i >= 0; i--) {
            ctx.lineTo(right[i][0], right[i][1]);
          }
          ctx.closePath();

          const g = ctx.createLinearGradient(
            pts[0].x,
            pts[0].y,
            pts[pts.length - 1].x,
            pts[pts.length - 1].y
          );
          g.addColorStop(0, tint(0));
          g.addColorStop(1, tint(alpha));
          ctx.fillStyle = g;
          ctx.fill();
        }
      }

      id = window.requestAnimationFrame(loop);
    };

    id = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", move);
      window.cancelAnimationFrame(id);
    };
  }, [length, width, smooth, alpha]);

  return (
    <canvas
      ref={ref}
      className="ribbon pointer-events-none fixed inset-0 z-[9999] h-full w-full"
      aria-hidden="true"
    />
  );
}

export default SilkyRibbon;
