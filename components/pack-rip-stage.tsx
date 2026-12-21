"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, X } from "lucide-react";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import { playSFX } from "@/lib/sound-manager";
import { cn } from "@/lib/utils";

interface PackRipStageProps {
  packTitle: string;
  packImage: string;
  cardCount: number;
  onRipComplete: () => void;
  onClose: () => void;
}

// 24-tooth zig-zag crimp clip-paths for authentic booster pack foil edges
const TOP_CRIMP_CLIP =
  "polygon(0% 100%, 0% 18%, 4% 0%, 8% 18%, 12% 0%, 16% 18%, 20% 0%, 24% 18%, 28% 0%, 32% 18%, 36% 0%, 40% 18%, 44% 0%, 48% 18%, 52% 0%, 56% 18%, 60% 0%, 64% 18%, 68% 0%, 72% 18%, 76% 0%, 80% 18%, 84% 0%, 88% 18%, 92% 0%, 96% 18%, 100% 0%, 100% 100%)";

const BOTTOM_CRIMP_CLIP =
  "polygon(0% 0%, 100% 0%, 100% 96%, 96% 100%, 92% 96%, 88% 100%, 84% 96%, 80% 100%, 76% 96%, 72% 100%, 68% 96%, 64% 100%, 60% 96%, 56% 100%, 52% 96%, 48% 100%, 44% 96%, 40% 100%, 36% 96%, 32% 100%, 28% 96%, 24% 100%, 20% 96%, 16% 100%, 12% 96%, 8% 100%, 4% 96%, 0% 100%)";

// Jagged horizontal foil tear polyline (x: 0..100, y: 0..24)
const TEAR_POINTS = [
  [0, 12],
  [7, 9],
  [14, 15],
  [22, 10],
  [30, 14],
  [38, 8],
  [46, 15],
  [54, 10],
  [62, 14],
  [70, 9],
  [78, 15],
  [86, 10],
  [93, 14],
  [100, 11],
] as const;

function buildPartialTearPath(progress: number): string {
  if (progress <= 0.01) return "";
  const targetX = Math.min(100, Math.max(0, progress * 100));
  const coords: string[] = [];
  for (let i = 0; i < TEAR_POINTS.length; i++) {
    const [x, y] = TEAR_POINTS[i]!;
    if (x <= targetX) {
      coords.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
    } else {
      const prev = TEAR_POINTS[i - 1] ?? [0, 12];
      const segLen = x - prev[0];
      const t = segLen > 0 ? (targetX - prev[0]) / segLen : 0;
      const interpY = prev[1] + (y - prev[1]) * t;
      coords.push(`L ${targetX.toFixed(1)} ${interpY.toFixed(1)}`);
      break;
    }
  }
  return coords.join(" ");
}

export function PackRipStage({
  packTitle,
  packImage,
  cardCount,
  onRipComplete,
  onClose,
}: PackRipStageProps) {
  const [stage, setStage] = useState<"sealed" | "ripping" | "emerging">("sealed");
  const [tearProgress, setTearProgress] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const tearStripRef = useRef<HTMLDivElement>(null);
  const packRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const hapticStepRef = useRef(0);
  const completedRef = useRef(false);

  const triggerCompleteRip = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    draggingRef.current = false;
    setTearProgress(1);
    setStage("emerging");
    playSFX("packRip");
    hapticMedium();
  }, []);

  // Automatically hand off to the scratch screen once the card stack emerges
  useEffect(() => {
    if (stage !== "emerging") return;
    const timer = setTimeout(() => {
      onRipComplete();
    }, 760);
    return () => clearTimeout(timer);
  }, [stage, onRipComplete]);

  const updateProgressFromClientX = useCallback(
    (clientX: number) => {
      const el = tearStripRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const raw = (clientX - rect.left) / Math.max(1, rect.width);
      const clamped = Math.max(0, Math.min(1, raw));
      setTearProgress(clamped);

      // Subtle tactile ticks at 25%, 50%, 75%
      const step = Math.floor(clamped * 4);
      if (step > hapticStepRef.current && step <= 3) {
        hapticStepRef.current = step;
        hapticLight();
      }
      return clamped;
    },
    []
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage === "emerging") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    hapticStepRef.current = 0;
    setStage("ripping");
    updateProgressFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || stage === "emerging") return;
    e.preventDefault();
    const p = updateProgressFromClientX(e.clientX);
    if (p >= 0.88) {
      triggerCompleteRip();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || stage === "emerging") return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    if (tearProgress >= 0.62) {
      triggerCompleteRip();
    } else {
      // Snap smoothly back to sealed
      setTearProgress(0);
      setStage("sealed");
    }
  };

  // Accessible keyboard / double-click fallback
  const handleQuickTear = () => {
    if (stage === "emerging") return;
    setStage("ripping");
    const start = performance.now();
    const duration = 340;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setTearProgress(t);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        triggerCompleteRip();
      }
    };
    requestAnimationFrame(step);
  };

  // Subtle 3D tilt on desktop hover while sealed
  const handlePackMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (stage !== "sealed" || !packRef.current) return;
    const rect = packRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 8, ry: nx * 10 });
  };

  const handlePackMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const tearPath = buildPartialTearPath(tearProgress);
  const topFlapLift = tearProgress * 18;
  const topFlapRotate = -tearProgress * 11;

  return (
    <div className="fixed inset-0 z-[999999] flex flex-col justify-between bg-zinc-950 px-4 select-none min-h-dvh h-dvh max-h-dvh overflow-hidden pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)]">
      {/* Subtle warm ambient backdrop (no flashy particles) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(245,158,11,0.14),transparent_62%)] pointer-events-none" />

      {/* Minimal top bar */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between z-20 shrink-0 min-h-[40px]">
        <span className="text-xs font-serif font-bold text-amber-300/90 tracking-wide">
          {packTitle}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors cursor-pointer w-8 h-8 flex items-center justify-center"
          aria-label="Close pack opening"
          title="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Centered booster pack stage */}
      <div className="relative flex-1 flex flex-col items-center justify-center z-10 min-h-0">
        <div
          ref={packRef}
          onMouseMove={handlePackMouseMove}
          onMouseLeave={handlePackMouseLeave}
          style={{
            perspective: "1000px",
          }}
          className="relative w-[256px] sm:w-[292px] aspect-[2/3] flex items-center justify-center"
        >
          {/* Floating shadow beneath pack */}
          <motion.div
            animate={
              stage === "emerging"
                ? { opacity: 0, scale: 0.7 }
                : { opacity: 0.8, scale: 1 }
            }
            transition={{ duration: 0.45 }}
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[78%] h-7 rounded-full bg-black/80 blur-xl pointer-events-none"
          />

          {/* Emerging Scratch Card Stack (slides up out of the ripped pack) */}
          <AnimatePresence>
            {stage === "emerging" && (
              <motion.div
                initial={{ y: 58, scale: 0.84, opacity: 0 }}
                animate={{ y: -8, scale: 1.02, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 210,
                  damping: 22,
                }}
                className="absolute inset-x-4 top-6 bottom-6 z-20 pointer-events-none"
              >
                {/* Back stacked cards for tactile depth */}
                <div className="absolute inset-0 translate-y-2.5 translate-x-1.5 rotate-2 rounded-2xl bg-zinc-800 border border-amber-700/35 shadow-xl" />
                <div className="absolute inset-0 translate-y-1.5 -translate-x-1 -rotate-1 rounded-2xl bg-zinc-900 border border-amber-600/45 shadow-xl" />
                {/* Front metallic scratch card preview */}
                <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-zinc-200 via-zinc-400 to-zinc-300 border-2 border-amber-400/70 shadow-2xl flex flex-col items-center justify-center p-5 overflow-hidden">
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.22)_0_2px,transparent_2px_10px)] opacity-50" />
                  <div className="relative z-10 text-center space-y-1.5">
                    <div className="text-xs font-serif font-bold text-zinc-800 tracking-wide">
                      {packTitle}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-zinc-600">
                      {cardCount} scratch cards
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Booster Pack Wrapper (tilts gently on hover) */}
          <motion.div
            animate={{
              rotateX: stage === "sealed" ? tilt.rx : 0,
              rotateY: stage === "sealed" ? tilt.ry : 0,
            }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="relative w-full h-full"
          >
            {/* Subtle warm inner glow visible as the seam opens */}
            <div
              style={{ opacity: Math.min(1, tearProgress * 1.15) }}
              className="absolute top-[16%] inset-x-3 h-6 bg-amber-400/40 blur-md rounded-full pointer-events-none z-10 transition-opacity duration-75"
            />

            {/* TOP CRIMPED FOIL FLAP (top 18% of pack) */}
            <motion.div
              animate={
                stage === "emerging"
                  ? { y: -150, x: 70, rotate: -26, opacity: 0 }
                  : {
                      y: -topFlapLift,
                      x: tearProgress * 6,
                      rotate: topFlapRotate,
                      opacity: 1,
                    }
              }
              transition={
                stage === "emerging"
                  ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                  : draggingRef.current
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 320, damping: 26 }
              }
              style={{
                transformOrigin: "100% 100%",
                clipPath: TOP_CRIMP_CLIP,
              }}
              className="absolute top-0 inset-x-0 h-[18%] overflow-hidden z-20 shadow-md"
            >
              {/* Full-size image anchored to top so it aligns seamlessly with bottom pouch */}
              <div className="relative w-full h-[555.55%]">
                <Image
                  src={packImage}
                  alt={packTitle}
                  fill
                  sizes="300px"
                  className="object-cover object-center"
                  priority
                />
              </div>
              {/* Foil crimp ridges along top edge */}
              <div
                className="absolute inset-x-0 top-0 h-[44%] pointer-events-none"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 2px, rgba(0,0,0,0.28) 2px, rgba(0,0,0,0.28) 5px)",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/25 pointer-events-none" />
            </motion.div>

            {/* BOTTOM BOOSTER POUCH (bottom 82% of pack) */}
            <motion.div
              animate={
                stage === "emerging"
                  ? { y: 120, opacity: 0, scale: 0.96 }
                  : { y: 0, opacity: 1, scale: 1 }
              }
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
              style={{
                clipPath: BOTTOM_CRIMP_CLIP,
              }}
              className="absolute top-[18%] bottom-0 inset-x-0 overflow-hidden z-10 shadow-2xl"
            >
              {/* Full-size image offset upward by -18% so artwork is seamless across the tear line */}
              <div className="relative w-full h-[121.95%] -top-[21.95%]">
                <Image
                  src={packImage}
                  alt={packTitle}
                  fill
                  sizes="300px"
                  className="object-cover object-center"
                  priority
                />
              </div>

              {/* Subtle foil edge vignette & framed border */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/75 pointer-events-none" />
              <div className="absolute inset-2.5 bottom-6 rounded-lg border border-amber-200/20 pointer-events-none" />

              {/* Bottom metallic crimp ridges */}
              <div
                className="absolute inset-x-0 bottom-0 h-5 pointer-events-none"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 2px, rgba(0,0,0,0.32) 2px, rgba(0,0,0,0.32) 5px)",
                }}
              />

              {/* Pack footer stamp */}
              <div className="absolute inset-x-4 bottom-6 flex items-center justify-between text-[10px] font-mono text-amber-100/90 drop-shadow pointer-events-none">
                <span>{cardCount} cards</span>
                <span>Valoreth vault</span>
              </div>
            </motion.div>

            {/* INTERACTIVE PERFORATED TEAR SEAM (Pointer Events for touch + mouse) */}
            {stage !== "emerging" && (
              <div
                ref={tearStripRef}
                role="slider"
                tabIndex={0}
                aria-label="Drag across the tear line to open pack"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(tearProgress * 100)}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onDoubleClick={handleQuickTear}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleQuickTear();
                  }
                }}
                style={{ touchAction: "none" }}
                className="absolute top-[18%] -translate-y-1/2 -inset-x-3 h-14 z-30 flex items-center cursor-grab active:cursor-grabbing"
              >
                {/* Dotted perforation line across the pack */}
                <div className="relative w-full mx-3 h-6 flex items-center">
                  <div className="w-full border-t border-dashed border-amber-100/55" />

                  {/* Live jagged foil tear SVG opening behind finger/cursor */}
                  {tearProgress > 0.01 && (
                    <svg
                      viewBox="0 0 100 24"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                    >
                      {/* Dark inner slit */}
                      <path
                        d={tearPath}
                        fill="none"
                        stroke="rgba(9,9,11,0.9)"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Bright torn foil edge */}
                      <path
                        d={tearPath}
                        fill="none"
                        stroke="#fef3c7"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}

                  {/* Left tear notch & gliding pull handle */}
                  <div
                    style={{
                      left: `${tearProgress * 100}%`,
                    }}
                    className={cn(
                      "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center border shadow-lg transition-colors",
                      stage === "ripping"
                        ? "bg-amber-400 border-amber-100 text-zinc-950 scale-110"
                        : "bg-zinc-950/85 border-amber-400/70 text-amber-200 animate-pulse"
                    )}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Minimal quiet whisper prompt at bottom */}
      <div className="w-full max-w-md mx-auto text-center z-20 shrink-0 min-h-[36px] flex flex-col items-center justify-center">
        <p className="text-xs font-serif text-amber-200/80 transition-opacity duration-300">
          {stage === "emerging"
            ? "Opening cards..."
            : "Drag across the dotted line to tear open"}
        </p>
      </div>
    </div>
  );
}
