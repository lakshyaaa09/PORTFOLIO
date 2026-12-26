"use client";

import { useId, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  SHARKS_COMBINED_PATH,
  SHARKS_CONTOURS,
  SHARKS_HEIGHT,
  SHARKS_VIEWBOX,
  SHARKS_WIDTH,
} from "./sharksVectorPaths";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BRAND_STORY =
  "The brand is a modern sportswear and athleisure label focused on bringing together comfort, performance and style. Its product range includes T-shirts, hoodies, jackets, tracksuits, joggers, shorts and other training apparel. The idea is to create clothing that goes beyond the gym and fits naturally into everyday life. By combining functional designs, quality materials and contemporary aesthetics, the brand aims to make sportswear that feels as good as it looks. Whether someone is training, travelling, exploring or simply relaxing, the collection is designed to support an active lifestyle while keeping comfort and personal style at the centre.";

export default function SharkReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const revealRectRef = useRef<SVGRectElement>(null);
  const outlineGroupRef = useRef<SVGGElement>(null);
  const scanBarRef = useRef<SVGRectElement>(null);
  const storyContainerRef = useRef<HTMLParagraphElement>(null);

  const words = useMemo(() => BRAND_STORY.split(" "), []);

  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const revealClipId = `sharks-reveal-clip-${safeId}`;
  const silhouetteClipId = `sharks-silhouette-clip-${safeId}`;

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      const revealRect = revealRectRef.current;
      const outlineGroup = outlineGroupRef.current;
      const scanBar = scanBarRef.current;
      const storyContainer = storyContainerRef.current;

      if (
        !section ||
        !track ||
        !revealRect ||
        !outlineGroup ||
        !scanBar ||
        !storyContainer
      ) {
        return;
      }

      const outlinePaths = gsap.utils.toArray<SVGPathElement>(
        "path",
        outlineGroup
      );
      const pathLengths = outlinePaths.map((path) => path.getTotalLength());
      const lightWords = gsap.utils.toArray<HTMLElement>(
        "[data-story-light]",
        storyContainer
      );
      const boldWords = gsap.utils.toArray<HTMLElement>(
        "[data-story-bold]",
        storyContainer
      );

      const mm = gsap.matchMedia();

      // Reduced motion: static vertical panels with fully settled logo & bold story
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(section, { height: "auto", overflow: "visible" });
        gsap.set(track, {
          display: "flex",
          flexDirection: "column",
          width: "100%",
          xPercent: 0,
        });
        gsap.set("[data-shark-panel]", {
          width: "100%",
          minHeight: "100dvh",
        });
        outlinePaths.forEach((path, i) => {
          gsap.set(path, {
            attr: {
              "stroke-dasharray": pathLengths[i],
              "stroke-dashoffset": 0,
            },
            autoAlpha: 0,
          });
        });
        gsap.set(revealRect, { attr: { width: SHARKS_WIDTH } });
        gsap.set(scanBar, { attr: { x: -40 }, autoAlpha: 0 });
        gsap.set(lightWords, { opacity: 0 });
        gsap.set(boldWords, { opacity: 1 });
      });

      // Full motion: unified pinned horizontal timeline across desktop / tablet / mobile
      mm.add(
        {
          isDesktop:
            "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          isTablet:
            "(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)",
          isMobile:
            "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isDesktop, isTablet } = context.conditions ?? {};
          const multiplier = isDesktop ? 6.8 : isTablet ? 5.8 : 4.6;

          const outerPath = outlinePaths[0];
          const innerPaths = outlinePaths.slice(1);

          // Deterministic initial states (forward & reverse safe)
          gsap.set(section, { clearProps: "height,overflow" });
          gsap.set(track, {
            clearProps: "display,flexDirection,width",
            xPercent: 0,
            force3D: true,
          });
          gsap.set("[data-shark-panel]", { clearProps: "width,minHeight" });
          outlinePaths.forEach((path, i) => {
            const len = pathLengths[i];
            gsap.set(path, {
              attr: {
                "stroke-dasharray": len,
                "stroke-dashoffset": len,
              },
              autoAlpha: 1,
            });
          });
          gsap.set(revealRect, { attr: { width: 0 } });
          gsap.set(scanBar, { attr: { x: -32 }, autoAlpha: 0 });
          gsap.set(lightWords, { opacity: 1 });
          gsap.set(boldWords, { opacity: 0 });

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.round(window.innerHeight * multiplier)}`,
              pin: true,
              pinSpacing: true,
              scrub: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Phase 01: Progressive SVG outline draw from exact traced contours
          if (outerPath) {
            timeline.to(
              outerPath,
              {
                attr: { "stroke-dashoffset": 0 },
                duration: 1.25,
                ease: "none",
              },
              0.1
            );
          }
          innerPaths.forEach((path, idx) => {
            timeline.to(
              path,
              {
                attr: { "stroke-dashoffset": 0 },
                duration: 0.55,
                ease: "none",
              },
              0.6 + idx * 0.08
            );
          });

          // Phase 03: Solid #a3b0bb logo revealed left-to-right through SVG clipPath
          timeline.to(
            revealRect,
            {
              attr: { width: SHARKS_WIDTH },
              duration: 1.65,
              ease: "none",
            },
            1.42
          );

          // Smoothly retire outline strokes once solid fill settles
          timeline.to(
            outlinePaths,
            {
              autoAlpha: 0,
              duration: 0.3,
              ease: "none",
            },
            2.85
          );

          // Phase 04: Restrained white scanning hairline strictly inside the logo silhouette
          timeline
            .set(
              scanBar,
              { autoAlpha: isDesktop || isTablet ? 0.75 : 0.55 },
              3.12
            )
            .to(
              scanBar,
              {
                attr: { x: SHARKS_WIDTH + 32 },
                duration: 0.65,
                ease: "none",
              },
              3.12
            )
            .set(scanBar, { autoAlpha: 0 }, 3.77);

          // Brief settled logo hold before sliding sideways
          timeline.to({}, { duration: 0.45 }, 3.8);

          // Phase 05: Sideways horizontal slide from #0c0c0c logo panel to #ffffff story panel
          timeline.to(
            track,
            {
              xPercent: -50,
              duration: 1.4,
              ease: "power2.inOut",
            },
            4.25
          );

          // Phase 06: Zero-jitter, zero-ghost word-by-word Light (300) -> Bold (700) reveal
          const wordStart = 5.75;
          const totalWordSpan = 3.85;
          const wordDur = 0.035;
          const wordStep =
            words.length > 1 ? totalWordSpan / (words.length - 1) : 0;

          timeline
            .to(
              lightWords,
              {
                opacity: 0,
                duration: wordDur,
                stagger: wordStep,
                ease: "none",
              },
              wordStart
            )
            .to(
              boldWords,
              {
                opacity: 1,
                duration: wordDur,
                stagger: wordStep,
                ease: "none",
              },
              wordStart
            );

          // Phase 07: Short hold at full bold completion before unpin
          timeline.to({}, { duration: 0.55 }, wordStart + totalWordSpan + wordDur);
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="shark-brand"
      aria-label="SHARKS Brand Identity and Story"
      className="relative isolate h-[100dvh] min-h-[540px] w-full touch-pan-y overflow-hidden bg-[#0c0c0c]"
    >
      {/* HORIZONTAL TWO-PANEL TRACK (200% width avoids 100vw scrollbar overflow) */}
      <div
        ref={trackRef}
        className="flex h-full w-[200%] will-change-transform"
      >
        {/* PANEL 1: #0c0c0c SHARKS 2D SVG LOGO REVEAL */}
        <div
          data-shark-panel
          className="relative flex h-full w-1/2 shrink-0 items-center justify-center bg-[#0c0c0c] px-6 py-10 text-[#a3b0bb] md:px-12 md:py-14"
        >
          {/* CENTRAL 2D VECTOR STAGE */}
          <div className="relative flex w-full max-w-6xl items-center justify-center">
            <div className="w-[min(92vw,1040px)]">
              <svg
                viewBox={SHARKS_VIEWBOX}
                preserveAspectRatio="xMidYMid meet"
                shapeRendering="geometricPrecision"
                className="block h-auto w-full overflow-visible"
                role="img"
                aria-label="SHARKS wordmark logo"
              >
                <defs>
                  <clipPath id={revealClipId}>
                    <rect
                      ref={revealRectRef}
                      x="0"
                      y="0"
                      width="0"
                      height={SHARKS_HEIGHT}
                    />
                  </clipPath>
                  <clipPath id={silhouetteClipId}>
                    <path d={SHARKS_COMBINED_PATH} clipRule="evenodd" />
                  </clipPath>
                </defs>

                {/* Phase 02: Accurate Contour Outline (draw-on stroke) */}
                <g
                  ref={outlineGroupRef}
                  fill="none"
                  stroke="#a3b0bb"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {SHARKS_CONTOURS.map((d, index) => (
                    <path key={index} d={d} />
                  ))}
                </g>

                {/* Phase 03: Exact Solid Vector Logo (progressive clipPath wipe) */}
                <path
                  d={SHARKS_COMBINED_PATH}
                  fill="#a3b0bb"
                  fillRule="evenodd"
                  clipPath={`url(#${revealClipId})`}
                />

                {/* Phase 04: Restrained White Scanning Line (clipped to logo ink) */}
                <g clipPath={`url(#${silhouetteClipId})`}>
                  <rect
                    ref={scanBarRef}
                    x="-32"
                    y="0"
                    width="14"
                    height={SHARKS_HEIGHT}
                    fill="#ffffff"
                    opacity="0"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* PANEL 2: #ffffff WHITE EDITORIAL BRAND STORY (Light -> Bold word-by-word) */}
        <div
          data-shark-panel
          className="relative flex h-full w-1/2 shrink-0 items-center justify-center bg-[#ffffff] px-5 py-8 text-[#0c0c0c] sm:px-8 md:px-12 lg:px-16"
        >
          <div className="mx-auto flex w-full max-w-[1320px] flex-col justify-center">
            <p
              ref={storyContainerRef}
              aria-label={BRAND_STORY}
              className="text-[clamp(1.25rem,3.05vw,2.75rem)] leading-[1.18] tracking-[-0.025em] text-[#0c0c0c]"
            >
              {words.map((word, index) => (
                <span key={index}>
                  <span className="relative inline-block align-baseline">
                    {/* Reserves exact bold metrics so zero reflow/jitter occurs */}
                    <span
                      data-story-bold
                      className="font-bold text-[#0c0c0c] opacity-0"
                    >
                      {word}
                    </span>
                    {/* Light initial ghost crossfades smoothly into bold */}
                    <span
                      data-story-light
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-baseline justify-center font-light text-[#0c0c0c]/30"
                    >
                      {word}
                    </span>
                  </span>
                  {index < words.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
