"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { RotateCw, Maximize2, Zap, Coins, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { hapticLight } from "@/lib/haptics";

export type CollectorCardAccent = "amber" | "blue" | "red" | "emerald";

export interface CollectorCardStats {
  type: string;
  hp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface CollectorCardProps {
  id: string;
  title: string;
  imageSrc: string;
  unlocked: boolean;
  isFlipped: boolean;
  accent?: CollectorCardAccent;
  priority?: boolean;
  description?: string | undefined;
  conditionLabel?: string | undefined;
  conditionText?: string | undefined;
  discoveryHint?: string | undefined;
  solutionText?: string | undefined;
  solutionRevealed?: boolean | undefined;
  revealCost?: number | undefined;
  onRevealSolution?: (() => Promise<boolean> | void) | undefined;
  progressCurrent?: number | undefined;
  progressTarget?: number | undefined;
  progressLabel?: string | undefined;
  progressSecondaryLabel?: string | undefined;
  alwaysShowProgress?: boolean | undefined;
  xpReward?: number | undefined;
  goldReward?: number | undefined;
  stats?: CollectorCardStats | undefined;
  categoryIcon?: React.ReactNode;
  topOverlay?: React.ReactNode;
  customBackBody?: React.ReactNode;
  onFlip: () => void;
  onInspect?: (() => void) | undefined;
}

const ACCENT_STYLES: Record<
  CollectorCardAccent,
  {
    frontHoverRing: string;
    backBorder: string;
    backInnerBorder: string;
    titleText: string;
    badgeBg: string;
    labelText: string;
  }
> = {
  amber: {
    frontHoverRing: "group-hover:ring-amber-400/75",
    backBorder: "border-amber-500/50",
    backInnerBorder: "border-amber-500/20",
    titleText: "text-amber-300",
    badgeBg: "bg-amber-500/15 text-amber-200 border-amber-500/35",
    labelText: "text-amber-300/80",
  },
  blue: {
    frontHoverRing: "group-hover:ring-blue-400/75",
    backBorder: "border-blue-500/50",
    backInnerBorder: "border-blue-500/20",
    titleText: "text-blue-300",
    badgeBg: "bg-blue-500/15 text-blue-200 border-blue-500/35",
    labelText: "text-blue-300/80",
  },
  red: {
    frontHoverRing: "group-hover:ring-red-400/75",
    backBorder: "border-red-500/50",
    backInnerBorder: "border-red-500/20",
    titleText: "text-red-300",
    badgeBg: "bg-red-500/15 text-red-200 border-red-500/35",
    labelText: "text-red-300/80",
  },
  emerald: {
    frontHoverRing: "group-hover:ring-emerald-400/75",
    backBorder: "border-emerald-500/50",
    backInnerBorder: "border-emerald-500/20",
    titleText: "text-emerald-300",
    badgeBg: "bg-emerald-500/15 text-emerald-200 border-emerald-500/35",
    labelText: "text-emerald-300/80",
  },
};

export function CollectorCard({
  title,
  imageSrc,
  unlocked,
  isFlipped,
  accent = "amber",
  priority = false,
  description,
  conditionLabel = "Condition met",
  conditionText,
  discoveryHint,
  solutionText,
  solutionRevealed = false,
  revealCost,
  onRevealSolution,
  progressCurrent,
  progressTarget,
  progressLabel,
  progressSecondaryLabel,
  alwaysShowProgress = false,
  xpReward,
  goldReward,
  stats,
  categoryIcon,
  topOverlay,
  customBackBody,
  onFlip,
  onInspect,
}: CollectorCardProps) {
  const palette = ACCENT_STYLES[accent];
  const resolvedHint = discoveryHint || conditionText || description;
  const canFlip = unlocked || Boolean(resolvedHint);
  const canSecretReveal = !unlocked && Boolean(solutionText) && !solutionRevealed && Boolean(onRevealSolution) && typeof revealCost === "number";

  const [isHolding, setIsHolding] = useState(false);
  const [showRevealPrompt, setShowRevealPrompt] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const suppressNextClickRef = useRef(false);

  // Reset secret prompt whenever the card flips back to front
  useEffect(() => {
    if (!isFlipped) {
      setShowRevealPrompt(false);
      setIsHolding(false);
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    }
  }, [isFlipped]);

  const cancelHold = () => {
    setIsHolding(false);
    startPosRef.current = null;
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleBackPointerDown = (e: React.PointerEvent) => {
    if (!canSecretReveal || !isFlipped || showRevealPrompt) return;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    setIsHolding(true);
    holdTimerRef.current = setTimeout(() => {
      suppressNextClickRef.current = true;
      setIsHolding(false);
      setShowRevealPrompt(true);
      try { hapticLight(); } catch {}
    }, 650);
  };

  const handleBackPointerMove = (e: React.PointerEvent) => {
    if (!startPosRef.current) return;
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);
    if (dx > 12 || dy > 12) {
      cancelHold();
    }
  };

  const handleCardClick = () => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (showRevealPrompt) return;
    if (canFlip) onFlip();
  };

  const handleConfirmReveal = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onRevealSolution || isRevealing) return;
    setIsRevealing(true);
    try {
      const ok = await onRevealSolution();
      if (ok !== false) {
        setShowRevealPrompt(false);
      }
    } finally {
      setIsRevealing(false);
    }
  };

  return (
    <div
      role="listitem"
      aria-label={`${title} - ${unlocked ? "Unlocked" : "Locked"}`}
      onClick={handleCardClick}
      className={cn(
        "relative w-full aspect-[768/1106] [perspective:1000px] group select-none",
        canFlip ? "cursor-pointer" : "cursor-default"
      )}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          WebkitTransformStyle: "preserve-3d",
        }}
        className={cn(
          "relative w-full h-full transition-transform duration-500",
          isFlipped && "[transform:rotateY(180deg)]"
        )}
      >
        {/* FRONT FACE — Pure, unobstructed playing card artwork (or clean empty binder slot) */}
        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(0deg) translateZ(1px)",
          }}
          className={cn(
            "absolute inset-0 w-full h-full rounded-xl overflow-hidden transition-all duration-300",
            isFlipped && "opacity-0 pointer-events-none",
            unlocked
              ? cn(
                  "bg-zinc-950 shadow-[0_10px_28px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/25 group-hover:-translate-y-1 group-hover:shadow-[0_16px_34px_rgba(0,0,0,0.85)]",
                  palette.frontHoverRing
                )
              : "bg-zinc-950/90 border border-dashed border-amber-900/35 shadow-inner hover:border-amber-700/55"
          )}
        >
          {unlocked ? (
            <>
              <Image
                src={imageSrc}
                alt={title}
                fill
                priority={priority}
                sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                unoptimized
              />

              {/* Subtle metallic sheen on hover */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-100/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Optional swappable top crest / tier overlay */}
              {topOverlay ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center pt-2 sm:pt-2.5">
                  {topOverlay}
                </div>
              ) : null}

              {/* Tiny non-intrusive flip cue in top-right corner */}
              <div
                aria-hidden="true"
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 backdrop-blur-sm border border-amber-400/40 flex items-center justify-center text-amber-200/90 opacity-75 group-hover:opacity-100 transition-opacity pointer-events-none"
              >
                <RotateCw className="w-3 h-3" />
              </div>
            </>
          ) : (
            /* Empty Binder Slot (Locked) */
            <div className="relative w-full h-full flex flex-col items-center justify-center p-3 sm:p-4 text-center">
              <Image
                src="/images/placeholders/undiscovered.webp"
                alt=""
                fill
                sizes="(max-width: 640px) 48vw, 24vw"
                className="object-cover opacity-10 grayscale pointer-events-none"
              />
              <div className="relative z-10 flex flex-col items-center gap-2 max-w-full">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-zinc-900/90 border border-zinc-800 flex items-center justify-center text-zinc-500">
                  {categoryIcon || <Lock className="w-4 h-4" />}
                </div>
                <h3 className="text-xs sm:text-sm font-serif font-bold text-zinc-400 leading-snug line-clamp-2">
                  {title}
                </h3>
                {conditionText ? (
                  <p className="text-[10px] sm:text-[11px] text-zinc-500 leading-snug line-clamp-3">
                    {conditionText}
                  </p>
                ) : (
                  <p className="text-[10px] font-mono text-zinc-500">Locked discovery</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* BACK FACE — Clean Valoreth Playing-Card Back (or minimal hint for locked cards) */}
        {canFlip && (
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className={cn(
              "absolute inset-0 w-full h-full rounded-xl bg-zinc-950 border-2 shadow-2xl overflow-hidden flex flex-col",
              !isFlipped && "pointer-events-none",
              unlocked ? palette.backBorder : "border-amber-700/45"
            )}
          >
            {/* Inner filigree border */}
            <div
              className={cn(
                "absolute inset-1.5 rounded-lg border pointer-events-none",
                unlocked ? palette.backInnerBorder : "border-amber-500/15"
              )}
            />

            {!unlocked ? (
              <div
                onPointerDown={handleBackPointerDown}
                onPointerMove={handleBackPointerMove}
                onPointerUp={cancelHold}
                onPointerLeave={cancelHold}
                onPointerCancel={cancelHold}
                onContextMenu={(e) => {
                  if (canSecretReveal) e.preventDefault();
                }}
                className={cn(
                  "relative z-10 flex flex-col items-center justify-center h-full p-4 sm:p-5 gap-3 text-center transition-all duration-500",
                  isHolding && "bg-amber-500/10"
                )}
              >
                {showRevealPrompt ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex flex-col items-center gap-3 w-full"
                  >
                    <h3 className="text-sm font-serif font-bold text-amber-200 leading-snug">
                      {title}
                    </h3>
                    <button
                      type="button"
                      disabled={isRevealing}
                      onClick={handleConfirmReveal}
                      className="w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-zinc-950 font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      {isRevealing ? "Revealing..." : `Reveal (${revealCost}g)`}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowRevealPrompt(false);
                      }}
                      className="text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-sm sm:text-base font-serif font-bold text-amber-200 leading-snug">
                      {title}
                    </h3>
                    <p className={cn(
                      "text-xs sm:text-sm leading-relaxed",
                      solutionRevealed ? "text-amber-100 font-medium" : "text-zinc-200"
                    )}>
                      {solutionRevealed && solutionText
                        ? solutionText
                        : (discoveryHint || conditionText || description)}
                    </p>
                    {(solutionRevealed || alwaysShowProgress) &&
                      typeof progressCurrent === "number" &&
                      typeof progressTarget === "number" &&
                      progressTarget > 0 && (
                        <div className="w-full mt-1 pt-2 border-t border-amber-500/20 space-y-1.5">
                          <div className="text-[11px] font-mono text-amber-300 font-semibold">
                            {progressCurrent.toLocaleString()} / {progressTarget.toLocaleString()}{" "}
                            {progressLabel || "completed"}
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-zinc-900 border border-amber-500/25 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-500"
                              style={{
                                width: `${Math.min(100, Math.round((progressCurrent / progressTarget) * 100))}%`,
                              }}
                            />
                          </div>
                          {progressSecondaryLabel && (
                            <div className="text-[10px] font-mono text-zinc-400">
                              {progressSecondaryLabel}
                            </div>
                          )}
                        </div>
                      )}
                  </>
                )}
              </div>
            ) : (
            <div className="relative z-10 flex flex-col justify-between h-full p-3 sm:p-4 gap-2 overflow-y-auto custom-scrollbar">
              {/* Header */}
              <div className="flex items-start justify-between gap-1.5 border-b border-white/10 pb-2 shrink-0">
                <div className="min-w-0">
                  <h3 className={cn("text-xs sm:text-sm font-serif font-bold leading-tight truncate", palette.titleText)}>
                    {title}
                  </h3>
                  {stats?.type && (
                    <span className={cn("inline-block mt-1 text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded border", palette.badgeBg)}>
                      {stats.type}
                    </span>
                  )}
                </div>
                {onInspect && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect();
                    }}
                    title="Inspect card full size"
                    aria-label={`Inspect ${title} full size`}
                    className="p-1 rounded-lg bg-zinc-900/90 border border-white/10 text-zinc-400 hover:text-amber-300 hover:border-amber-500/40 transition-colors shrink-0"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Body: Custom back content OR Creature stats / unlock condition + lore */}
              <div className="flex-1 flex flex-col justify-center gap-2 min-h-0">
                {customBackBody ? (
                  customBackBody
                ) : (
                  <>
                {stats && (
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] sm:text-xs font-mono">
                    <div className="rounded-lg bg-zinc-900/80 border border-white/5 px-2 py-1.5 flex items-center justify-between">
                      <span className="text-zinc-400">HP</span>
                      <span className="text-white font-bold">{stats.hp}</span>
                    </div>
                    <div className="rounded-lg bg-zinc-900/80 border border-white/5 px-2 py-1.5 flex items-center justify-between">
                      <span className="text-zinc-400">ATK</span>
                      <span className="text-white font-bold">{stats.attack}</span>
                    </div>
                    <div className="rounded-lg bg-zinc-900/80 border border-white/5 px-2 py-1.5 flex items-center justify-between">
                      <span className="text-zinc-400">DEF</span>
                      <span className="text-white font-bold">{stats.defense}</span>
                    </div>
                    <div className="rounded-lg bg-zinc-900/80 border border-white/5 px-2 py-1.5 flex items-center justify-between">
                      <span className="text-zinc-400">SPD</span>
                      <span className="text-white font-bold">{stats.speed}</span>
                    </div>
                  </div>
                )}

                {conditionText && (
                  <div className="rounded-lg bg-zinc-900/80 border border-white/5 p-2 sm:p-2.5">
                    <p className={cn("text-[9px] sm:text-[10px] font-mono font-bold mb-0.5", palette.labelText)}>
                      {conditionLabel}
                    </p>
                    <p className="text-[11px] sm:text-xs text-zinc-100 leading-snug">
                      {conditionText}
                    </p>
                  </div>
                )}

                {description && (
                  <p className="text-[11px] sm:text-xs text-zinc-300 italic font-serif leading-relaxed text-center px-1 line-clamp-4">
                    &ldquo;{description}&rdquo;
                  </p>
                )}
                  </>
                )}
              </div>

              {/* Footer: Rewards */}
              {(xpReward || goldReward) ? (
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-center gap-1.5 shrink-0">
                  {xpReward ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-300 bg-amber-950/50 border border-amber-500/30 px-2 py-0.5 rounded-full">
                      <Zap className="w-2.5 h-2.5" />+{xpReward} XP
                    </span>
                  ) : null}
                  {goldReward ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-yellow-300 bg-amber-950/50 border border-yellow-500/30 px-2 py-0.5 rounded-full">
                      <Coins className="w-2.5 h-2.5" />+{goldReward}g
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
