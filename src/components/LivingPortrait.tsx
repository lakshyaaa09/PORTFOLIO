"use client";

import { useEffect, useRef } from "react";

interface LivingPortraitProps {
  className?: string;
}

type GazeKey = "rest" | "left" | "right" | "up" | "down";

const GAZE_SOURCES: Record<GazeKey, string> = {
  rest: "/portrait/rest.jpg",
  left: "/portrait/left.png",
  right: "/portrait/right.png",
  up: "/portrait/up.png",
  down: "/portrait/down.png",
};

export default function LivingPortrait({ className = "" }: LivingPortraitProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });
    if (!gl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const OVER = 1.7;
    const N = 72;
    const M = N + 1;
    const SPAN = OVER / N;
    const ORIGIN = 0.5 - OVER / 2;
    const WOBBLE = 2.3 * 2 * Math.PI;
    const REACH = 0.085 / SPAN;
    const C = REACH * WOBBLE;
    const GAMMA = 2 * 0.14 * WOBBLE;
    const NU = 0.2 * C;

    const VS = `
      attribute vec2 a, d;
      attribute float s;
      varying vec2 vUv;
      varying float vS;
      uniform vec2 lean;
      uniform float overS;
      void main() {
        vUv = a;
        vS = s;
        vec2 p = a + d + lean;
        gl_Position = vec4(vec2(p.x - 0.5, 0.5 - p.y) * 2.0 / overS, 0.0, 1.0);
      }
    `;

    const FS = `
      precision highp float;
      varying vec2 vUv;
      varying float vS;
      uniform sampler2D faceA, faceB;
      uniform float fade;
      void main() {
        if (vUv.x < 0.0 || vUv.y < 0.0 || vUv.x > 1.0 || vUv.y > 1.0) {
          gl_FragColor = vec4(0.0);
          return;
        }
        vec4 c = mix(texture2D(faceA, vUv), texture2D(faceB, vUv), fade);
        if (c.a < 0.004) {
          gl_FragColor = vec4(0.0);
          return;
        }
        gl_FragColor = vec4(c.rgb * vS, c.a);
      }
    `;

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const uOver = gl.getUniformLocation(program, "overS");
    const uLean = gl.getUniformLocation(program, "lean");
    const uFaceA = gl.getUniformLocation(program, "faceA");
    const uFaceB = gl.getUniformLocation(program, "faceB");
    const uFade = gl.getUniformLocation(program, "fade");

    gl.uniform1f(uOver, OVER);
    gl.uniform1i(uFaceA, 0);
    gl.uniform1i(uFaceB, 1);

    // 72x72 wave sheet
    const count = M * M;
    const ux = new Float32Array(count);
    const uy = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);
    const rest = new Float32Array(count * 2);
    const dyn = new Float32Array(count * 3);
    const sx = new Float32Array(count);
    const sy = new Float32Array(count);
    const restX = new Float32Array(count);
    const restY = new Float32Array(count);

    for (let j = 0, k = 0; j < M; j++) {
      for (let i = 0; i < M; i++) {
        const rx = ORIGIN + i * SPAN;
        const ry = ORIGIN + j * SPAN;
        rest[k * 2] = rx;
        rest[k * 2 + 1] = ry;
        restX[k] = rx;
        restY[k] = ry;
        k++;
      }
    }

    const idx = new Uint16Array(N * N * 6);
    for (let j = 0, k = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * M + i;
        const b = a + 1;
        const c = a + M;
        const d = c + 1;
        idx[k++] = a;
        idx[k++] = c;
        idx[k++] = b;
        idx[k++] = b;
        idx[k++] = c;
        idx[k++] = d;
      }
    }

    const restBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, restBuf);
    gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
    const aLoc = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(aLoc);
    gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);

    const dynBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
    const dLoc = gl.getAttribLocation(program, "d");
    const sLoc = gl.getAttribLocation(program, "s");
    gl.enableVertexAttribArray(dLoc);
    gl.vertexAttribPointer(dLoc, 2, gl.FLOAT, false, 12, 0);
    gl.enableVertexAttribArray(sLoc);
    gl.vertexAttribPointer(sLoc, 1, gl.FLOAT, false, 12, 8);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    type Brush = {
      u: number;
      v: number;
      list: [number, number, number, number][];
      px: number;
      py: number;
    };
    let brush: Brush | null = null;

    const takeHold = (u: number, v: number, radius = 0.22) => {
      const list: [number, number, number, number][] = [];
      for (let k = 0; k < count; k++) {
        const dx = rest[k * 2] + ux[k] - u;
        const dy = rest[k * 2 + 1] + uy[k] - v;
        const w = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
        if (w > 0.02) list.push([k, w, ux[k], uy[k]]);
      }
      brush = { u, v, list, px: 0, py: 0 };
    };

    const GAP = SPAN * 0.34;
    const lineA = new Float32Array(M);
    const lineB = new Float32Array(M);
    const lineP = new Float32Array(M);

    const order = (
      start: number,
      stride: number,
      field: Float32Array,
      base: Float32Array
    ) => {
      for (let i = 0; i < M; i++) {
        const k = start + i * stride;
        lineP[i] = base[k] + field[k];
      }
      lineA[0] = lineP[0];
      for (let i = 1; i < M; i++) {
        lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP);
      }
      lineB[N] = lineP[N];
      for (let i = N - 1; i >= 0; i--) {
        lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP);
      }
      for (let i = 0; i < M; i++) {
        const k = start + i * stride;
        field[k] = (lineA[i] + lineB[i]) / 2 - base[k];
      }
    };

    const untangle = () => {
      for (let pass = 0; pass < 2; pass++) {
        for (let j = 0; j < M; j++) order(j * M, 1, sx, restX);
        for (let i = 0; i < M; i++) order(i, M, sy, restY);
      }
    };

    const H = 1 / 240;
    let simLeft = 0;

    const step = (dt: number) => {
      const c2 = C * C;
      const wo2 = WOBBLE * WOBBLE;
      for (let j = 1; j < N; j++) {
        for (let i = 1; i < N; i++) {
          const k = j * M + i;
          const l = k - 1;
          const r = k + 1;
          const t = k - M;
          const b = k + M;
          const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k];
          const ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
          const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k];
          const lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k];
          vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt;
          vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt;
        }
      }
      if (brush) {
        for (const [k, w, u0, v0] of brush.list) {
          const K = 3000 * w;
          const D = 90 * w;
          vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
          vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
        }
      }
      for (let k = 0; k < count; k++) {
        ux[k] += vx[k] * dt;
        uy[k] += vy[k] * dt;
      }
    };

    const poke = (u: number, v: number, dx: number, dy: number, radius = 0.08) => {
      for (let k = 0; k < count; k++) {
        const ax = rest[k * 2] - u;
        const ay = rest[k * 2 + 1] - v;
        const w = Math.exp(-(ax * ax + ay * ay) / (radius * radius));
        vx[k] += dx * w;
        vy[k] += dy * w;
      }
    };

    // Texture cache for real gaze pictures
    const tex: Partial<Record<GazeKey, WebGLTexture>> = {};
    let ready = false;
    let disposed = false;
    let alphaMap: Uint8ClampedArray | null = null;
    const mapSize = 128;

    let faceA: GazeKey = "rest";
    let faceB: GazeKey = "rest";
    let fadeT = 0;
    let fadeMs = 1;

    const showFace = (next: GazeKey, ms: number, now: number) => {
      if (!tex[next] || next === faceB) return;
      faceA = (now - fadeT) / fadeMs > 0.5 ? faceB : faceA;
      faceB = next;
      fadeT = now;
      fadeMs = Math.min(70, Math.max(1, ms));
    };

    let pu = 0.5;
    let pv = 0.43;
    let lastX = 0;
    let lastY = 0;
    let onHead = false;
    let pressed = false;
    let awake = false;

    let nextBlink = performance.now() + 2600;
    let blinkEnd = 0;

    let leanX = 0;
    let leanY = 0;
    let lvX = 0;
    let lvY = 0;

    let scrollUntil = 0;
    let lastScroll = window.scrollY;

    const toUv = (x: number, y: number): [number, number] => {
      const r = canvas.getBoundingClientRect();
      return [
        ((x - r.left) / Math.max(r.width, 1) - 0.5) * OVER + 0.5,
        ((y - r.top) / Math.max(r.height, 1) - 0.5) * OVER + 0.5,
      ];
    };

    const solid = (u: number, v: number) => {
      if (!alphaMap || u < 0 || v < 0 || u >= 1 || v >= 1) return false;
      const ix = Math.min(mapSize - 1, Math.max(0, Math.floor(u * mapSize)));
      const iy = Math.min(mapSize - 1, Math.max(0, Math.floor(v * mapSize)));
      return alphaMap[(iy * mapSize + ix) * 4 + 3] > 40;
    };

    const onPointerMove = (e: PointerEvent) => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      awake = true;

      [pu, pv] = toUv(e.clientX, e.clientY);
      onHead = solid(pu, pv);
      wrap.style.cursor = pressed ? "grabbing" : onHead ? "grab" : "";

      if (onHead && !pressed && !prefersReducedMotion) {
        poke(pu, pv, dx * 0.00035, dy * 0.00035, 0.07);
      }

      if (pressed && brush) {
        let px = pu - brush.u;
        let py = pv - brush.v;
        const L = Math.hypot(px, py);
        const lim = 0.24;
        if (L > 0) {
          const k = (lim * (1 - Math.exp(-L / lim))) / L;
          px *= k;
          py *= k;
        }
        brush.px = px;
        brush.py = py;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const [u, v] = toUv(e.clientX, e.clientY);
      if (!solid(u, v)) return;
      awake = true;
      pressed = true;
      takeHold(u, v);
      wrap.setPointerCapture(e.pointerId);
      e.preventDefault();
    };

    const release = () => {
      if (!pressed) return;
      pressed = false;
      brush = null;
      wrap.style.cursor = onHead ? "grab" : "";
    };

    const onScroll = () => {
      const now = performance.now();
      if (Math.abs(window.scrollY - lastScroll) > 2) {
        scrollUntil = now + 500;
        lastScroll = window.scrollY;
      }
      awake = true;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    wrap.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("scroll", onScroll, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const b = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(b.width * dpr));
      canvas.height = Math.max(1, Math.floor(b.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    });
    ro.observe(canvas);

    const pickGaze = (now: number): GazeKey => {
      if (!prefersReducedMotion && now < blinkEnd && tex.down) {
        return "down";
      }
      if (now < scrollUntil && tex.down) {
        return "down";
      }
      if (!awake) {
        return "rest";
      }

      const dx = pu - 0.505;
      const dy = pv - 0.415;
      const dist = Math.hypot(dx, dy);

      // Center deadzone -> looking straight at visitor
      if (dist < 0.14) return "rest";

      // Pick dominant axis among the 4 real directional images
      if (Math.abs(dx) >= Math.abs(dy) * 0.9) {
        return dx < 0 ? (tex.left ? "left" : "rest") : tex.right ? "right" : "rest";
      }
      return dy < 0 ? (tex.up ? "up" : "rest") : tex.down ? "down" : "rest";
    };

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (!ready || !visible) return;

      if (!prefersReducedMotion && awake && now > nextBlink) {
        blinkEnd = now + 140;
        nextBlink = now + 2200 + Math.random() * 3400;
      }

      const targetFace = pickGaze(now);
      showFace(targetFace, targetFace === "down" && now < blinkEnd ? 40 : 65, now);

      // Head lean toward cursor / pull
      const tx =
        (pressed && brush ? brush.px * 0.16 : awake ? (pu - 0.5) * 0.015 : 0) +
        (prefersReducedMotion ? 0 : Math.sin(now * 0.0009) * 0.0015);
      const ty =
        (pressed && brush ? brush.py * 0.16 : awake ? (pv - 0.43) * 0.01 : 0) +
        (prefersReducedMotion ? 0 : Math.sin(now * 0.0013) * 0.0022);
      lvX += ((tx - leanX) * 70 - lvX * 8) * dt;
      lvY += ((ty - leanY) * 70 - lvY * 8) * dt;
      leanX += lvX * dt;
      leanY += lvY * dt;

      // 240Hz wave sheet physics
      simLeft += dt;
      let steps = 0;
      while (simLeft >= H && steps < 9) {
        step(H);
        simLeft -= H;
        steps++;
      }
      if (steps === 9) simLeft = 0;

      for (let j = 0; j < M; j++) {
        for (let i = 0; i < M; i++) {
          const k = j * M + i;
          const edge = i === 0 || j === 0 || i === N || j === N;
          sx[k] = edge
            ? ux[k]
            : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8;
          sy[k] = edge
            ? uy[k]
            : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8;
        }
      }
      untangle();

      for (let k = 0, o = 0; k < count; k++) {
        dyn[o++] = sx[k];
        dyn[o++] = sy[k];
        const r = k % M;
        const c = (k / M) | 0;
        let sh = 1;
        if (r > 0 && r < N && c > 0 && c < N) {
          sh = Math.max(
            0.86,
            Math.min(1.16, 1 - (sx[k + 1] - sx[k - 1] + (sy[k + M] - sy[k - M])) * 1.8)
          );
        }
        dyn[o++] = sh;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex[faceA] || tex.rest || null);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex[faceB] || tex.rest || null);
      gl.uniform1f(uFade, Math.min(1, (now - fadeT) / fadeMs));
      gl.uniform2f(uLean, leanX, leanY);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    };

    const loadAndKeyImage = (src: string, buildHitMap: boolean) =>
      new Promise<WebGLTexture | null>((resolve) => {
        const img = new Image();
        img.src = src;
        img.onload = () => {
          if (disposed) {
            resolve(null);
            return;
          }
          const targetW = window.innerWidth < 760 ? 640 : 960;
          const targetH = Math.round((img.height / img.width) * targetW);
          const off = document.createElement("canvas");
          off.width = targetW;
          off.height = targetH;
          const ctx = off.getContext("2d", { willReadFrequently: true });
          if (!ctx) {
            resolve(null);
            return;
          }

          ctx.drawImage(img, 0, 0, targetW, targetH);
          const imgData = ctx.getImageData(0, 0, targetW, targetH);
          const data = imgData.data;

          // Flood-fill outer white background from edges without touching eyes/teeth
          const visited = new Uint8Array(targetW * targetH);
          const queue = new Int32Array(targetW * targetH);
          let head = 0;
          let tail = 0;

          const isBg = (p: number) => {
            const i4 = p * 4;
            return data[i4] > 228 && data[i4 + 1] > 228 && data[i4 + 2] > 228;
          };

          const push = (x: number, y: number) => {
            if (x < 0 || y < 0 || x >= targetW || y >= targetH) return;
            const p = y * targetW + x;
            if (visited[p] || !isBg(p)) return;
            visited[p] = 1;
            queue[tail++] = p;
          };

          for (let x = 0; x < targetW; x++) {
            push(x, 0);
            push(x, targetH - 1);
          }
          for (let y = 0; y < targetH; y++) {
            push(0, y);
            push(targetW - 1, y);
          }

          while (head < tail) {
            const p = queue[head++];
            data[p * 4 + 3] = 0;
            const x = p % targetW;
            const y = (p / targetW) | 0;
            push(x + 1, y);
            push(x - 1, y);
            push(x, y + 1);
            push(x, y - 1);
          }

          for (let y = 1; y < targetH - 1; y++) {
            for (let x = 1; x < targetW - 1; x++) {
              const p = y * targetW + x;
              if (visited[p]) continue;
              if (
                visited[p - 1] ||
                visited[p + 1] ||
                visited[p - targetW] ||
                visited[p + targetW]
              ) {
                const i4 = p * 4;
                const lum = (data[i4] + data[i4 + 1] + data[i4 + 2]) / 3;
                if (lum > 185) {
                  data[i4 + 3] = Math.round(data[i4 + 3] * 0.45);
                }
              }
            }
          }

          ctx.putImageData(imgData, 0, 0);

          if (buildHitMap) {
            const hitCanvas = document.createElement("canvas");
            hitCanvas.width = mapSize;
            hitCanvas.height = mapSize;
            const hitCtx = hitCanvas.getContext("2d", { willReadFrequently: true });
            if (hitCtx) {
              hitCtx.drawImage(off, 0, 0, mapSize, mapSize);
              alphaMap = hitCtx.getImageData(0, 0, mapSize, mapSize).data;
            }
          }

          const t = gl.createTexture();
          if (!t) {
            resolve(null);
            return;
          }
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.activeTexture(gl.TEXTURE5);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
          resolve(t);
        };
        img.onerror = () => resolve(null);
      });

    (async () => {
      const restTex = await loadAndKeyImage(GAZE_SOURCES.rest, true);
      if (!restTex || disposed) return;
      tex.rest = restTex;
      if (fallbackRef.current) {
        fallbackRef.current.style.visibility = "hidden";
      }
      ready = true;
      last = performance.now();
      rafId = requestAnimationFrame(frame);

      const others: GazeKey[] = ["left", "right", "up", "down"];
      await Promise.all(
        others.map(async (key) => {
          const t = await loadAndKeyImage(GAZE_SOURCES[key], false);
          if (t && !disposed) tex[key] = t;
        })
      );
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      ro.disconnect();

      Object.values(tex).forEach((t) => {
        if (t) gl.deleteTexture(t);
      });
      gl.deleteBuffer(restBuf);
      gl.deleteBuffer(dynBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`relative touch-pan-y select-none ${className}`}
    >
      <img
        ref={fallbackRef}
        src="/portrait/rest.jpg"
        alt="Lakshya illustrated portrait"
        draggable={false}
        className="block h-auto w-full object-contain opacity-0 select-none"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[35%] -left-[35%] h-[170%] w-[170%]"
      />
    </div>
  );
}