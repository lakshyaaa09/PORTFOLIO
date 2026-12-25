"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./InteractiveAvatar.module.css";

export type AvatarExpression =
  | "normal"
  | "big-smile"
  | "surprised"
  | "wink-left"
  | "wink-right"
  | "laughing"
  | "sad"
  | "angry";

export type BlinkState = "open" | "half" | "closed";

export interface InteractiveAvatarProps {
  /** Active facial expression */
  expression?: AvatarExpression;
  /** Additional className for sizing/positioning */
  className?: string;
  /** Enable cursor/touch tracking for pupils, magnetic pull, and 3D tilt */
  enableTracking?: boolean;
  /** Enable randomized natural blinking (including occasional double blinks) */
  enableBlinking?: boolean;
  /** Enable gentle idle floating animation */
  enableFloat?: boolean;
  /** Allow clicking/tapping the avatar to cycle expressions */
  interactiveCycle?: boolean;
  /** Callback fired when expression changes via interactiveCycle */
  onExpressionChange?: (expression: AvatarExpression) => void;
  /** Accessible label override */
  ariaLabel?: string;
}

const EXPRESSION_ORDER: AvatarExpression[] = [
  "normal",
  "big-smile",
  "surprised",
  "wink-left",
  "wink-right",
  "laughing",
  "sad",
  "angry",
];

const EXPRESSION_ASSETS: Record<AvatarExpression, string> = {
  normal: "/avatars/expression-normal.png",
  "big-smile": "/avatars/expression-big-smile.png",
  surprised: "/avatars/expression-surprised.png",
  "wink-left": "/avatars/expression-wink-left.png",
  "wink-right": "/avatars/expression-wink-right.png",
  laughing: "/avatars/expression-laughing.png",
  sad: "/avatars/expression-sad.png",
  angry: "/avatars/expression-angry.png",
};

const EYE_STATE_ASSETS: Record<BlinkState, string> = {
  open: "/avatars/eyes-open.png",
  half: "/avatars/eyes-half-closed.png",
  closed: "/avatars/eyes-closed.png",
};

// Expressions where both eyes are closed/squinting or one eye is winking
const SUPPRESS_PUPILS: Record<AvatarExpression, boolean> = {
  normal: false,
  "big-smile": true,
  surprised: false,
  "wink-left": true,
  "wink-right": true,
  laughing: true,
  sad: false,
  angry: false,
};

export default function InteractiveAvatar({
  expression = "normal",
  className = "",
  enableTracking = true,
  enableBlinking = true,
  enableFloat = true,
  interactiveCycle = false,
  onExpressionChange,
  ariaLabel,
}: InteractiveAvatarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const leftPupilRef = useRef<HTMLImageElement>(null);
  const rightPupilRef = useRef<HTMLImageElement>(null);

  const [cycledExpression, setCycledExpression] =
    useState<AvatarExpression | null>(null);
  const [blinkState, setBlinkState] = useState<BlinkState>("open");
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeExpression =
    interactiveCycle && cycledExpression ? cycledExpression : expression;

  const effectiveBlinkState: BlinkState =
    !enableBlinking || reducedMotion || SUPPRESS_PUPILS[activeExpression]
      ? "open"
      : blinkState;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Randomized natural blinking (open -> half -> closed -> half -> open) with occasional double-blink
  useEffect(() => {
    if (!enableBlinking || reducedMotion || SUPPRESS_PUPILS[activeExpression]) {
      return;
    }

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const runSingleBlink = (onDone?: () => void) => {
      if (cancelled) return;
      setBlinkState("half");
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          setBlinkState("closed");
          timers.push(
            setTimeout(() => {
              if (cancelled) return;
              setBlinkState("half");
              timers.push(
                setTimeout(() => {
                  if (cancelled) return;
                  setBlinkState("open");
                  onDone?.();
                }, 45)
              );
            }, 85)
          );
        }, 45)
      );
    };

    const scheduleNextBlink = () => {
      const interval = 2200 + Math.random() * 3400;
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          const isDoubleBlink = Math.random() < 0.22;
          runSingleBlink(() => {
            if (cancelled) return;
            if (isDoubleBlink) {
              timers.push(
                setTimeout(() => {
                  runSingleBlink(scheduleNextBlink);
                }, 140)
              );
            } else {
              scheduleNextBlink();
            }
          });
        }, interval)
      );
    };

    scheduleNextBlink();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [enableBlinking, reducedMotion, activeExpression]);

  // Smooth cursor & touch tracking for pupils, magnetic pull, and 3D tilt
  useEffect(() => {
    if (!enableTracking || reducedMotion) return;

    let targetNx = 0;
    let targetNy = 0;
    let currentNx = 0;
    let currentNy = 0;
    let rafId = 0;
    let isRunning = false;

    const startLoop = () => {
      if (!isRunning) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updateTargetFromPoint = (clientX: number, clientY: number) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.43;

      const nx = (clientX - centerX) / Math.max(window.innerWidth * 0.45, 1);
      const ny = (clientY - centerY) / Math.max(window.innerHeight * 0.45, 1);

      targetNx = Math.max(-1, Math.min(1, nx));
      targetNy = Math.max(-1, Math.min(1, ny));
      startLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateTargetFromPoint(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateTargetFromPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const resetToIdle = () => {
      targetNx = 0;
      targetNy = 0;
      startLoop();
    };

    function tick() {
      // Natural easing toward target
      currentNx += (targetNx - currentNx) * 0.1;
      currentNy += (targetNy - currentNy) * 0.1;

      const settled =
        Math.abs(targetNx - currentNx) < 0.001 &&
        Math.abs(targetNy - currentNy) < 0.001;
      if (settled) {
        currentNx = targetNx;
        currentNy = targetNy;
      }

      // Subtle magnetic translation + 3D head tilt
      if (tiltRef.current) {
        const magX = currentNx * 10;
        const magY = currentNy * 7;
        const rotY = currentNx * 8;
        const rotX = -currentNy * 6;
        tiltRef.current.style.transform = `perspective(900px) translate3d(${magX.toFixed(2)}px, ${magY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      // Pupils constrained strictly inside eye socket boundaries
      const pupilMaxX = 3.8;
      const pupilMaxY = 2.2;
      const px = (currentNx * pupilMaxX).toFixed(2);
      const py = (currentNy * pupilMaxY).toFixed(2);
      const pupilTransform = `translate3d(${px}px, ${py}px, 0)`;

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = pupilTransform;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = pupilTransform;
      }

      if (settled) {
        isRunning = false;
        rafId = 0;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("mouseleave", resetToIdle);
    window.addEventListener("touchend", resetToIdle, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("mouseleave", resetToIdle);
      window.removeEventListener("touchend", resetToIdle);
    };
  }, [enableTracking, reducedMotion]);

  const handleCycleExpression = () => {
    if (!interactiveCycle) return;
    const nextIndex =
      (EXPRESSION_ORDER.indexOf(activeExpression) + 1) %
      EXPRESSION_ORDER.length;
    const nextExpression = EXPRESSION_ORDER[nextIndex];
    setCycledExpression(nextExpression);
    onExpressionChange?.(nextExpression);
  };

  const showPupils =
    !SUPPRESS_PUPILS[activeExpression] && effectiveBlinkState === "open";

  return (
    <div
      ref={rootRef}
      role={interactiveCycle ? "button" : "img"}
      tabIndex={interactiveCycle ? 0 : undefined}
      onClick={interactiveCycle ? handleCycleExpression : undefined}
      onKeyDown={
        interactiveCycle
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCycleExpression();
              }
            }
          : undefined
      }
      aria-label={
        ariaLabel ??
        `Interactive illustrated avatar (${activeExpression.replace("-", " ")} expression)`
      }
      className={`relative select-none ${
        interactiveCycle
          ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
          : ""
      } ${className}`}
    >
      <div className={enableFloat && !reducedMotion ? styles.floatContainer : ""}>
        <div
          ref={tiltRef}
          className="relative mx-auto aspect-[198/307] w-full will-change-transform"
        >
          {/* Base Expression Illustration (1:1 aspect ratio, top-aligned to prevent vertical jumps) */}
          <img
            src={EXPRESSION_ASSETS[activeExpression]}
            alt=""
            draggable={false}
            className="pointer-events-none block h-full w-full object-contain object-top"
          />

          {/* Constrained Cursor-Tracking Pupils */}
          {showPupils && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[37.7%] top-[42.8%] flex h-[5.2%] w-[12%] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full"
              >
                <img
                  ref={leftPupilRef}
                  src="/avatars/pupil-left.png"
                  alt=""
                  draggable={false}
                  className="h-[85%] w-auto object-contain will-change-transform"
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[72.2%] top-[42.9%] flex h-[5.2%] w-[12%] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full"
              >
                <img
                  ref={rightPupilRef}
                  src="/avatars/pupil-right.png"
                  alt=""
                  draggable={false}
                  className="h-[85%] w-auto object-contain will-change-transform"
                />
              </div>
            </>
          )}

          {/* Blink State Overlay (Half-Closed / Closed) */}
          {!SUPPRESS_PUPILS[activeExpression] && effectiveBlinkState !== "open" && (
            <img
              src={EYE_STATE_ASSETS[effectiveBlinkState]}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute left-[55%] top-[41.8%] w-[68%] -translate-x-1/2 -translate-y-1/2 object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
}
