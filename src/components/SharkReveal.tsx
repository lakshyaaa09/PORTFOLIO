"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  LogoContour,
  SHARK_FIN_A,
  SHARK_RK,
  SHARK_SH,
} from "./sharkLogoPaths";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function buildShapeFromContour(contour: LogoContour): THREE.Shape {
  const shape = new THREE.Shape();
  if (contour.outer.length === 0) return shape;

  shape.moveTo(contour.outer[0][0], contour.outer[0][1]);
  for (let i = 1; i < contour.outer.length; i++) {
    shape.lineTo(contour.outer[i][0], contour.outer[i][1]);
  }
  shape.closePath();

  for (const holePts of contour.holes) {
    if (holePts.length < 3) continue;
    const hole = new THREE.Path();
    hole.moveTo(holePts[0][0], holePts[0][1]);
    for (let i = 1; i < holePts.length; i++) {
      hole.lineTo(holePts[i][0], holePts[i][1]);
    }
    hole.closePath();
    shape.holes.push(hole);
  }

  return shape;
}

// ---------------------------------------------------------------------------
// Procedural Ocean / Horizon Surface Shader
// ---------------------------------------------------------------------------

const OCEAN_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uRipple;
  varying vec2 vWorldXZ;
  varying float vWaveHeight;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    float dist = length(worldPos.xz);

    float wave1 = sin(worldPos.x * 0.85 + uTime * 0.9) * cos(worldPos.z * 0.75 + uTime * 0.65) * 0.06;
    float wave2 = sin(worldPos.x * 2.1 - uTime * 1.2 + worldPos.z * 1.6) * 0.025;

    // Expanding breach ripple centered at the dorsal fin
    float ringDist = abs(dist - uRipple * 6.5);
    float breachWave = exp(-ringDist * 2.2) * sin(ringDist * 8.0) * 0.14 * smoothstep(0.0, 0.15, uRipple) * (1.0 - smoothstep(0.55, 1.0, uRipple));

    float height = wave1 + wave2 + breachWave;
    worldPos.y += height;

    vWorldXZ = worldPos.xz;
    vWaveHeight = height;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const OCEAN_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uRipple;
  varying vec2 vWorldXZ;
  varying float vWaveHeight;

  void main() {
    float dist = length(vWorldXZ);
    float crest = smoothstep(0.02, 0.11, vWaveHeight);

    vec3 abyssal = vec3(0.047, 0.051, 0.059);
    vec3 stageGlow = vec3(0.115, 0.135, 0.160);
    vec3 highlight = vec3(0.639, 0.690, 0.733); // #a3b0bb

    // Subtle breach ring glow at waterline
    float ringDist = abs(dist - uRipple * 6.5);
    float ringGlow = exp(-ringDist * 3.0) * smoothstep(0.0, 0.12, uRipple) * (1.0 - smoothstep(0.5, 1.0, uRipple));

    // Soft studio pool of light under the wordmark so smooth shadows read clearly
    float centerPool = exp(-dist * 0.22);
    vec3 baseSurface = mix(abyssal, stageGlow, centerPool * 0.85);
    vec3 color = mix(baseSurface, highlight * 0.48, crest * 0.55 + ringGlow * 0.9);
    float horizonFade = exp(-dist * 0.11);
    float alpha = clamp(horizonFade * 0.96, 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`;

const PARTICLE_VERTEX_SHADER = `
  uniform float uTime;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.45 + aPhase) * 0.18;
    pos.x += cos(uTime * 0.3 + aPhase * 1.3) * 0.12;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(18.0 / -mvPos.z, 1.5, 4.5);
    vAlpha = 0.25 + 0.25 * sin(uTime * 0.8 + aPhase);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(0.639, 0.690, 0.733, soft * vAlpha);
  }
`;

export default function SharkReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      progressRef.current = 1;
    }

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x0c0c0c, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0c0c);
    scene.fog = new THREE.FogExp2(0x0c0c0c, 0.058);

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    );

    // Rich Multi-Softbox Studio IBL via PMREMGenerator for realistic metallic reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0e1217);

    const envTop = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 8),
      new THREE.MeshBasicMaterial({ color: 0xe2eaf0, side: THREE.DoubleSide })
    );
    envTop.position.set(0, 7, 2);
    envTop.rotation.x = Math.PI / 2;
    envScene.add(envTop);

    const envLeft = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 8),
      new THREE.MeshBasicMaterial({ color: 0xa3b0bb, side: THREE.DoubleSide })
    );
    envLeft.position.set(-8, 2.5, 2);
    envLeft.rotation.y = Math.PI / 2;
    envScene.add(envLeft);

    const envRight = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 8),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })
    );
    envRight.position.set(8, 2.5, 2);
    envRight.rotation.y = -Math.PI / 2;
    envScene.add(envRight);

    const envBack = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 6),
      new THREE.MeshBasicMaterial({ color: 0xd7e2ea, side: THREE.DoubleSide })
    );
    envBack.position.set(0, 3, -7);
    envScene.add(envBack);

    const envFront = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 10),
      new THREE.MeshBasicMaterial({ color: 0x9fb0bf, side: THREE.DoubleSide })
    );
    envFront.position.set(0, 2.5, 8);
    envScene.add(envFront);

    const envTarget = pmrem.fromScene(envScene, 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Lighting with smooth PCFSoftShadowMap key light
    const ambient = new THREE.AmbientLight(0x3a4654, 1.1);
    scene.add(ambient);

    const hemiLight = new THREE.HemisphereLight(0xe2eaf0, 0x11161c, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 3.4);
    keyLight.position.set(2.6, 5.8, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 10;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd7e2ea, 3.8);
    rimLight.position.set(-5, 3.2, -3.5);
    scene.add(rimLight);

    const underFill = new THREE.PointLight(0xa3b0bb, 2.4, 16);
    underFill.position.set(0, 0.8, 3.8);
    scene.add(underFill);

    // Realistic Brushed Titanium-Steel Material (clearly visible & reflective)
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x8e9aa6,
      metalness: 0.82,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      ior: 1.55,
      reflectivity: 0.92,
      envMapIntensity: 2.0,
    });

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.54,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.038,
      bevelSegments: 8,
      curveSegments: 48,
    };

    // Wordmark Root Group
    const wordmarkGroup = new THREE.Group();
    scene.add(wordmarkGroup);

    const buildContourMesh = (contour: LogoContour) => {
      const shape = buildShapeFromContour(contour);
      const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      geo.translate(0, 0, -extrudeSettings.depth! / 2);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, obsidianMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const holder = new THREE.Group();
      holder.add(mesh);
      return { holder, geo };
    };

    const groupSH = buildContourMesh(SHARK_SH);
    const dorsalA = buildContourMesh(SHARK_FIN_A);
    const groupRK = buildContourMesh(SHARK_RK);

    const baselineLetters = [groupSH, groupRK];
    baselineLetters.forEach((l) => wordmarkGroup.add(l.holder));
    wordmarkGroup.add(dorsalA.holder);

    // Dark Rippling Ocean Plane
    const oceanGeo = new THREE.PlaneGeometry(34, 34, 96, 96);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanUniforms = {
      uTime: { value: 0 },
      uRipple: { value: 0 },
    };
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERTEX_SHADER,
      fragmentShader: OCEAN_FRAGMENT_SHADER,
      uniforms: oceanUniforms,
      transparent: true,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.y = -0.02;
    scene.add(oceanMesh);

    // Smooth Soft Shadow-Catcher Plane on the Waterline
    const shadowPlaneGeo = new THREE.PlaneGeometry(18, 12);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = new THREE.ShadowMaterial({
      color: 0x000000,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.position.y = -0.015;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Atmospheric Backlight Halo behind the Dorsal Fin
    const haloGeo = new THREE.PlaneGeometry(10, 5.5);
    const haloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {},
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          vec2 d = (vUv - vec2(0.5)) * vec2(1.0, 1.35);
          float glow = exp(-dot(d, d) * 7.5);
          gl_FragColor = vec4(0.639, 0.690, 0.733, glow * 0.16);
        }
      `,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 1.1, -1.6);
    scene.add(haloMesh);

    // Subtle Abyssal Depth Particles
    const particleCount = 140;
    const particlePositions = new Float32Array(particleCount * 3);
    const particlePhases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 1] = Math.random() * 4.2 - 0.4;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
      particlePhases[i] = Math.random() * Math.PI * 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    particleGeo.setAttribute(
      "aPhase",
      new THREE.BufferAttribute(particlePhases, 1)
    );
    const particleUniforms = { uTime: { value: 0 } };
    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      const aspect = w / h;
      camera.aspect = aspect;
      // Adapt FOV / scale cleanly on mobile so the full SHARK mark stays framed
      camera.fov = aspect < 0.85 ? 52 : aspect < 1.2 ? 44 : 38;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderScene = () => {
      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const p = prefersReducedMotion ? 1 : progressRef.current;

      oceanUniforms.uTime.value = elapsed;
      particleUniforms.uTime.value = elapsed;

      // Act II (0.25 - 0.55): Dorsal-fin A breaches through surface
      const breachT = smoothstep(0.24, 0.54, p);
      dorsalA.holder.position.y = THREE.MathUtils.lerp(-2.15, 0, breachT);
      dorsalA.holder.rotation.x = THREE.MathUtils.lerp(0.28, 0, breachT);
      oceanUniforms.uRipple.value = smoothstep(0.26, 0.65, p);

      // Act III (0.55 - 0.80): SH & RK lock flush onto baseline + rim light sweep
      baselineLetters.forEach((l, idx) => {
        const staggerOffset = idx * 0.04;
        const localT = smoothstep(0.52 + staggerOffset, 0.76 + staggerOffset, p);
        l.holder.position.y = THREE.MathUtils.lerp(-1.65, 0, localT);
      });

      const sweepT = smoothstep(0.62, 0.88, p);
      rimLight.position.x = THREE.MathUtils.lerp(-7.5, 7.5, sweepT);

      // Act IV (0.80 - 1.00): Logo settles slightly upward/back for caption
      const settleT = smoothstep(0.8, 1.0, p);
      wordmarkGroup.position.y = THREE.MathUtils.lerp(0, 0.28, settleT);

      // Responsive wordmark scale
      const isNarrow = container.clientWidth < 768;
      const baseScale = isNarrow ? 0.62 : 0.92;
      wordmarkGroup.scale.setScalar(
        THREE.MathUtils.lerp(baseScale, baseScale * 0.9, settleT)
      );

      // Camera choreography across Acts I - IV
      const arcT = smoothstep(0.15, 0.62, p);
      const camX = THREE.MathUtils.lerp(-2.4, 0, arcT);
      const camY =
        THREE.MathUtils.lerp(0.55, 1.05, smoothstep(0.0, 0.6, p)) +
        settleT * 0.12;
      const camZ =
        (isNarrow ? 9.4 : 7.4) -
        smoothstep(0.0, 0.55, p) * 0.9 +
        settleT * 0.75;

      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0.55 + settleT * 0.1, 0);

      renderer?.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderScene);
      }
    };

    renderScene();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);

      [...baselineLetters, dorsalA].forEach((l) => {
        l.geo.dispose();
      });
      obsidianMat.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      [envTop, envLeft, envRight, envBack, envFront].forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      envTarget.dispose();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.set("[data-shark-index], [data-shark-caption]", {
          autoAlpha: 1,
          y: 0,
        });
        return;
      }

      gsap.set("[data-shark-index]", { autoAlpha: 0, y: 12 });
      gsap.set("[data-shark-caption]", { autoAlpha: 0, y: 20 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=340%",
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        },
      });

      // Act I: Mono index fades in
      tl.to(
        "[data-shark-index]",
        { autoAlpha: 1, y: 0, duration: 0.18, ease: "power2.out" },
        0.04
      )
        // Act IV: Editorial caption fades in cleanly below
        .to(
          "[data-shark-caption]",
          { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" },
          0.78
        )
        // Keep timeline span normalized 0 -> 1
        .to({}, { duration: 0.02 }, 0.98);
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="shark-brand"
      aria-label="SHARK Brand Identity 3D Showcase"
      className="relative isolate flex h-[100dvh] min-h-[600px] w-full flex-col justify-between overflow-hidden bg-[#0c0c0c] text-[#a3b0bb]"
    >
      {/* THREE.JS PROCEDURAL SHARK SCENE */}
      <div
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* ACT I: TOP MONO INDEX */}
      <div
        data-shark-index
        className="pointer-events-none relative z-10 px-6 pt-8 font-mono text-[10px] uppercase tracking-[0.3em] text-[#a3b0bb]/65 md:px-12 md:pt-12"
      >
        03 / SHARK — BRAND IDENTITY
      </div>

      {/* ACT IV: MINIMAL EDITORIAL CAPTION */}
      <div
        data-shark-caption
        className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center justify-between gap-4 px-6 pb-8 text-center sm:flex-row sm:text-left md:px-12 md:pb-12"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#a3b0bb]/70">
            BRAND MARK &amp; 3D DIRECTION · 2026
          </p>
          <p className="mt-1.5 max-w-md text-sm font-light text-[#d7e2ea]/85 sm:text-base">
            Sharp dorsal-fin geometry sculpted for high-contrast kinetic
            identity systems.
          </p>
        </div>

        <a
          href="#visual-identity"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#a3b0bb]/30 bg-[#0c0c0c]/70 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#d7e2ea] backdrop-blur-sm transition-colors duration-200 hover:border-[#a3b0bb] hover:bg-[#a3b0bb] hover:text-[#0c0c0c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3b0bb]"
        >
          VIEW CASE STUDY →
        </a>
      </div>
    </section>
  );
}
