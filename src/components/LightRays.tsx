"use client";

import { useEffect, useRef } from "react";

export interface LightRaysProps {
  raysColor?: string;
  raysSpeed?: number;
  lightSpread?: number;
  rayLength?: number;
  followMouse?: boolean;
  mouseInfluence?: number;
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec3 uColor;
  uniform float uSpeed;
  uniform float uSpread;
  uniform float uLength;
  uniform float uMouseInfluence;
  varying vec2 vUv;

  float rayStrength(vec2 origin, vec2 dir, vec2 coord, float seedA, float seedB, float speed) {
    vec2 toCoord = coord - origin;
    float dist = length(toCoord);
    vec2 nDir = toCoord / max(dist, 0.0001);
    float cosAngle = dot(nDir, dir);
    float spreadFactor = pow(max(cosAngle, 0.0), 1.0 / max(uSpread, 0.05));
    float maxDist = uResolution.y * uLength;
    float lengthFalloff = clamp((maxDist - dist) / maxDist, 0.0, 1.0);
    float pulse = 0.5 + 0.5 * sin(cosAngle * seedA + uTime * speed + seedB);
    float shimmer = 0.5 + 0.5 * cos(-cosAngle * seedB * 0.7 + uTime * speed * 0.65);
    return spreadFactor * lengthFalloff * (0.45 + 0.55 * pulse * shimmer);
  }

  void main() {
    vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
    vec2 origin = vec2(uResolution.x * 0.5, -uResolution.y * 0.14);

    vec2 baseDir = vec2(0.0, 1.0);
    vec2 mouseDir = normalize(uMouse * uResolution - origin);
    vec2 rayDir = normalize(mix(baseDir, mouseDir, uMouseInfluence));

    float r1 = rayStrength(origin, rayDir, coord, 28.0, 14.0, uSpeed);
    float r2 = rayStrength(origin, normalize(rayDir + vec2(0.08, 0.0)), coord, 20.0, 9.0, uSpeed * 0.8);
    float r3 = rayStrength(origin, normalize(rayDir - vec2(0.08, 0.0)), coord, 34.0, 19.0, uSpeed * 1.15);

    float intensity = (r1 * 0.45 + r2 * 0.3 + r3 * 0.25);
    float verticalFade = smoothstep(1.0, 0.15, coord.y / uResolution.y);
    float alpha = clamp(intensity * verticalFade * 0.38, 0.0, 0.45);

    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  if (Number.isNaN(num)) return [0.64, 0.69, 0.73];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function LightRays({
  raysColor = "#a3b0bb",
  raysSpeed = 0.85,
  lightSpread = 0.55,
  rayLength = 1.25,
  followMouse = true,
  mouseInfluence = 0.16,
  className = "",
}: LightRaysProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full pointer-events-none";
    container.appendChild(canvas);

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
    });
    if (!gl) {
      if (canvas.parentNode === container) container.removeChild(canvas);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uColor = gl.getUniformLocation(program, "uColor");
    const uSpeed = gl.getUniformLocation(program, "uSpeed");
    const uSpread = gl.getUniformLocation(program, "uSpread");
    const uLength = gl.getUniformLocation(program, "uLength");
    const uMouseInfluence = gl.getUniformLocation(program, "uMouseInfluence");

    const [r, g, b] = hexToRgb(raysColor);
    gl.uniform3f(uColor, r, g, b);
    gl.uniform1f(uSpeed, raysSpeed);
    gl.uniform1f(uSpread, lightSpread);
    gl.uniform1f(uLength, rayLength);
    gl.uniform1f(uMouseInfluence, followMouse ? mouseInfluence : 0);

    const mouse = { tx: 0.5, ty: 0.35, cx: 0.5, cy: 0.35 };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (!followMouse || prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      mouse.tx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      mouse.ty = (e.clientY - rect.top) / Math.max(rect.height, 1);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let isVisible = true;
    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      rafId = 0;
      if (!isVisible && !prefersReducedMotion) return;
      const elapsed = (now - start) / 1000;
      mouse.cx += (mouse.tx - mouse.cx) * 0.06;
      mouse.cy += (mouse.ty - mouse.cy) * 0.06;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, prefersReducedMotion ? 0 : elapsed);
      gl.uniform2f(uMouse, mouse.cx, mouse.cy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!prefersReducedMotion && isVisible) {
        const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !rafId && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    }, { threshold: 0.01 });
    observer.observe(container);
    rafId = window.requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !rafId && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    }, { threshold: 0.01 });
    observer.observe(container);
    rafId = window.requestAnimationFrame(render);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [raysColor, raysSpeed, lightSpread, rayLength, followMouse, mouseInfluence]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(ellipse 65% 48% at 50% 0%, rgba(163, 176, 187, 0.14), transparent 72%)",
        maskImage:
          "linear-gradient(to bottom, #000 68%, rgba(0,0,0,0.6) 84%, transparent 100%)",
      }}
    />
  );
}
