"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORDS = ["VISUAL", "IDENTITY"] as const;

export default function VisualIdentity() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef({ progress: 0 });

  // Subtle Three.js architectural backdrop synced to scroll & pointer
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, 7);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Primary architectural wireframe ring
    const torusGeo = new THREE.TorusGeometry(2.1, 0.42, 14, 48);
    const torusEdges = new THREE.EdgesGeometry(torusGeo);
    const torusMat = new THREE.LineBasicMaterial({
      color: 0xa3b0bb,
      transparent: true,
      opacity: 0.14,
    });
    const torusWire = new THREE.LineSegments(torusEdges, torusMat);
    group.add(torusWire);

    // Inner geometric core
    const coreGeo = new THREE.OctahedronGeometry(0.95, 1);
    const coreEdges = new THREE.EdgesGeometry(coreGeo);
    const coreMat = new THREE.LineBasicMaterial({
      color: 0xa3b0bb,
      transparent: true,
      opacity: 0.22,
    });
    const coreWire = new THREE.LineSegments(coreEdges, coreMat);
    group.add(coreWire);

    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      pointer.targetX = ((e.clientX / window.innerWidth) * 2 - 1) * 0.25;
      pointer.targetY = (-(e.clientY / window.innerHeight) * 2 + 1) * 0.2;
    };

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      const elapsed = clock.getElapsedTime();
      const scrollP = scrollStateRef.current.progress;

      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.06;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.06;

      if (!prefersReducedMotion) {
        group.rotation.y =
          elapsed * 0.12 + pointer.currentX + scrollP * Math.PI * 1.1;
        group.rotation.x =
          0.35 + elapsed * 0.06 - pointer.currentY + scrollP * 0.65;
        coreWire.rotation.y = -elapsed * 0.2 - scrollP * 1.3;
        coreWire.rotation.z = elapsed * 0.1;
      }

      camera.position.z = 7 - scrollP * 1.8;
      torusMat.opacity = 0.06 + Math.sin(scrollP * Math.PI) * 0.14;
      coreMat.opacity = 0.1 + Math.sin(scrollP * Math.PI) * 0.18;

      renderer?.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      torusGeo.dispose();
      torusEdges.dispose();
      torusMat.dispose();
      coreGeo.dispose();
      coreEdges.dispose();
      coreMat.dispose();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  // Scroll-scrubbed letter-by-letter drop from top of the screen
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const chars = gsap.utils.toArray<HTMLElement>("[data-vi-char]", section);
      if (chars.length === 0) return;

      if (prefersReducedMotion) {
        gsap.set(chars, { y: 0, autoAlpha: 1, rotation: 0, scale: 1 });
        gsap.set("[data-vi-meta]", { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.set(chars, {
        y: () => -window.innerHeight * 0.65,
        autoAlpha: 0,
        rotation: (i: number) => (i % 2 === 0 ? -7 : 7),
        scale: 1.06,
      });
      gsap.set("[data-vi-meta]", { autoAlpha: 0, y: 16 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=700%",
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollStateRef.current.progress = self.progress;
          },
        },
      });

      // 1. Each alphabet drops from the top one by one with generous scroll per letter
      timeline.to(
        chars,
        {
          y: 0,
          autoAlpha: 1,
          rotation: 0,
          scale: 1,
          duration: 0.55,
          stagger: 0.45,
          ease: "power3.out",
        },
        0
      );

      // 2. Supporting label & scroll cue appear once title lands
      timeline.to(
        "[data-vi-meta]",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.45,
          ease: "power2.out",
        },
        "-=0.35"
      );

      // 3. Subtle hold at the end of the pin
      timeline.to({}, { duration: 0.4 });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="visual-identity"
      className="relative isolate flex h-[100dvh] min-h-[600px] w-full flex-col items-center justify-center overflow-hidden bg-[#0c0c0c] text-[#a3b0bb]"
    >
      {/* THREE.JS ARCHITECTURAL WIREFRAME BACKDROP */}
      <div
        ref={canvasContainerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* TOP SECTION INDEX */}
      <div
        data-vi-meta
        className="pointer-events-none absolute left-6 top-8 z-20 font-mono text-[10px] tracking-[0.3em] text-[#a3b0bb]/65 md:left-12 md:top-12"
      >
        02 / VISUAL IDENTITY
      </div>

      {/* LETTER-BY-LETTER DROP TYPOGRAPHY */}
      <div className="relative z-10 w-full px-6 text-center">
        <h2
          aria-label="VISUAL IDENTITY"
          className="mx-auto flex flex-col items-center justify-center gap-y-2 text-[clamp(2.6rem,10.5vw,9.5rem)] font-black uppercase leading-[0.95] tracking-[0.02em] text-[#a3b0bb] sm:gap-y-3"
        >
          {WORDS.map((word) => (
            <span
              key={word}
              aria-hidden="true"
              className="flex flex-wrap items-center justify-center gap-x-[0.02em]"
            >
              {word.split("").map((char, index) => (
                <span
                  key={`${word}-${index}`}
                  data-vi-char
                  className="inline-block will-change-transform"
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h2>
      </div>

      {/* BOTTOM SCROLL CUE */}
      <div
        data-vi-meta
        className="pointer-events-none absolute bottom-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.3em] text-[#a3b0bb]/60"
      >
        KEEP SCROLLING ↓
      </div>
    </section>
  );
}
