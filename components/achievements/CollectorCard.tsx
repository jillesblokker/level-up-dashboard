"use client";

import React from "react";
import Image from "next/image";
import { RotateCw, Maximize2, Zap, Coins, Lock, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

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
  xpReward?: number | undefined;
  goldReward?: number | undefined;
  stats?: CollectorCardStats | undefined;
  categoryIcon?: React.ReactNode;
  onFlip: () => void;
  onInspect?: () => void;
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
  xpReward,
  goldReward,
  stats,
  categoryIcon,
  onFlip,
  onInspect,
}: CollectorCardProps) {
  const palette = ACCENT_STYLES[accent];
  const resolvedHint = discoveryHint || conditionText || description;
  const canFlip = unlocked || Boolean(resolvedHint);

  return (
    <div
      role="listitem"
      aria-label={`${title} - ${unlocked ? "Unlocked" : canFlip ? "Locked discovery, tap for hint" : "Locked"}`}
      onClick={() => canFlip && onFlip()}
      className={cn(
        "relative w-full aspect-[768/1106] [perspective:1000px] group select-none",
        canFlip ? "cursor-pointer" : "cursor-default"
      )}
    >
      <div
        className={cn(
          "relative w-full h-full transition-transform duration-600 [transform-style:preserve-3d]",
          isFlipped && "[transform:rotateY(180deg)]"
        )}
      >
        {/* FRONT FACE — Pure, unobstructed playing card artwork (or clean empty binder slot) */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-xl overflow-hidden transition-all duration-300",
            unlocked
              ? cn(
                  "bg-zinc-950 shadow-[0_10px_28px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/25 group-hover:-translate-y-1 group-hover:shadow-[0_16px_34px_rgba(0,0,0,0.85)]",
                  palette.frontHoverRing
                )
              : "bg-zinc-950/90 border border-dashed border-amber-900/35 shadow-inner"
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
                {canFlip && (
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-amber-300/80 bg-amber-950/40 border border-amber-600/30 px-2 py-0.5 rounded-full group-hover:border-amber-400/60 group-hover:text-amber-200 transition-colors">
                    <HelpCircle className="w-3 h-3" />
                    Tap for hint
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* BACK FACE — Clean Valoreth Playing-Card Back (or Discovery Hint for locked cards) */}
        {canFlip && (
          <div
            className={cn(
              "absolute inset-0 w-full h-full [transform:rotateY(180deg)] [backface-visibility:hidden] rounded-xl bg-zinc-950 border-2 shadow-2xl overflow-hidden flex flex-col",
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
              <div className="relative z-10 flex flex-col justify-between h-full p-3.5 sm:p-4 gap-2.5 overflow-y-auto custom-scrollbar text-center">
                <div className="flex flex-col items-center gap-1.5 border-b border-white/10 pb-2.5 shrink-0">
                  <div className="w-8 h-8 rounded-full bg-amber-950/60 border border-amber-500/35 flex items-center justify-center text-amber-300">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono text-amber-300/85">Discovery hint</span>
                  <h3 className="text-xs sm:text-sm font-serif font-bold text-amber-100 leading-tight">
                    {title}
                  </h3>
                </div>

                <div className="flex-1 flex flex-col justify-center gap-2 min-h-0">
                  <div className="rounded-lg bg-amber-950/30 border border-amber-700/30 p-2.5">
                    <p className="text-[10px] font-mono text-amber-300/80 mb-1">How to unlock</p>
                    <p className="text-xs text-amber-50 leading-relaxed font-medium">
                      {discoveryHint || conditionText}
                    </p>
                  </div>
                  {description && description !== (discoveryHint || conditionText) && (
                    <p className="text-[11px] text-zinc-400 italic font-serif leading-relaxed px-1 line-clamp-3">
                      &ldquo;{description}&rdquo;
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-white/10 shrink-0">
                  <span className="text-[9px] font-mono text-zinc-500">Tap to flip back</span>
                </div>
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

              {/* Body: Creature stats OR unlock condition + lore */}
              <div className="flex-1 flex flex-col justify-center gap-2 min-h-0">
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
              </div>

              {/* Footer: Rewards & flip hint */}
              <div className="pt-2 border-t border-white/10 flex flex-col items-center gap-1.5 shrink-0">
                {(xpReward || goldReward) ? (
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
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
                <span className="text-[9px] font-mono text-zinc-500">Tap to flip back</span>
              </div>
            </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
