"use client";

import React, { useState } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { AlertTriangle, ArrowRight, Crown, Flame, Leaf, RefreshCw, Shield, Snowflake, Sparkles, Star, Swords, Target, Wind, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MedievalOrbIcon } from "@/components/ui/medieval-orb-icon";
import { cn } from "@/lib/utils";
import { KingdomSeason, resolveKingdomSeason } from "@/lib/kingdom-seasons";
import { getCompanionLine } from "@/lib/companion-voice";
import { pickPetDailyNudge } from "@/lib/pet-daily-nudges";

interface PartnerCitizen {
  id: string;
  name: string;
  filename: string;
  affection: number;
  type: string;
}

interface MorningFocusCardProps {
  streakDays: number;
  isAtRisk: boolean;
  activePartner?: PartnerCitizen | undefined;
  completedCount: number;
  isRestDayToday: boolean;
  canTakeRestDay: boolean;
  daysSinceLastRest: number;
  restingTodaySubmitting: boolean;
  onTakeHonestRestDay: () => void;
  isLowEnergyDay?: boolean;
  onToggleLowEnergyDay?: () => void;
  topVirtueToday?: string | undefined;
  season?: KingdomSeason | undefined;
  collectableTaxesCount?: number | undefined;
}

const VIRTUE_CLIMAX_LINES: Record<string, string> = {
  might: "Five habits done, led by Might. Even the barracks dummy looks nervous.",
  knowledge: "Five habits done, led by Knowledge. The royal librarian is quietly impressed.",
  honor: "Five habits done, led by Honor. Word of your steadiness has reached the keep.",
  castle: "Five habits done, led by Castle. The realm runs smoother when you show up.",
  craft: "Five habits done, led by Craft. Tidy work—the guildmasters approve.",
  vitality: "Five habits done, led by Vitality. Plenty of energy left for tomorrow's march.",
  wellness: "Five habits done, led by Wellness. Calm mind, steady hearth—well played.",
};

const ELEMENT_GLOW_CLASSES: Record<string, string> = {
  fire: "border-red-900/60 shadow-[0_0_20px_rgba(239,68,68,0.15)]",
  water: "border-blue-900/60 shadow-[0_0_20px_rgba(59,130,246,0.15)]",
  earth: "border-amber-900/60 shadow-[0_0_20px_rgba(217,119,6,0.15)]",
  nature: "border-emerald-900/60 shadow-[0_0_20px_rgba(16,185,129,0.15)]",
  ice: "border-cyan-900/60 shadow-[0_0_20px_rgba(34,211,238,0.15)]",
  monster: "border-purple-900/60 shadow-[0_0_20px_rgba(147,51,234,0.15)]",
};

export function MorningFocusCard({
  streakDays,
  isAtRisk,
  activePartner,
  completedCount,
  isRestDayToday,
  canTakeRestDay,
  daysSinceLastRest,
  restingTodaySubmitting,
  onTakeHonestRestDay,
  isLowEnergyDay = false,
  onToggleLowEnergyDay,
  topVirtueToday,
  season,
  collectableTaxesCount,
}: MorningFocusCardProps) {
  const [speechOffset, setSpeechOffset] = useState(0);
  const activeSeason = season ?? resolveKingdomSeason(
    typeof window !== "undefined" ? localStorage.getItem("active-seasonal-event-override") : null
  );
  const companionLine = getCompanionLine({
    companionName: activePartner?.name,
    companionType: activePartner?.type,
    season: activeSeason,
    completedCount,
    streakDays,
    isAtRisk,
    isRestDayToday,
    collectableTaxesCount,
    topVirtueToday,
    variantOffset: speechOffset,
  });
  const showActionNudge = !isAtRisk && !isRestDayToday && speechOffset % 2 === 1;
  const activeNudge = showActionNudge
    ? pickPetDailyNudge(
        {
          speakerName: activePartner?.name,
          collectableTaxesCount,
        },
        Math.floor(speechOffset / 2)
      )
    : null;
  const dailyGoal = isLowEnergyDay ? 1 : 5;
  const endowedSteps = 1 + completedCount;
  const targetProgress = isRestDayToday
    ? 100
    : isLowEnergyDay
      ? Math.min(100, Math.round((completedCount / 1) * 100))
      : Math.min(100, Math.round((endowedSteps / 6) * 100));

  let tier: { title: string; icon: React.ReactNode; desc: string } | null = null;
  if (completedCount >= 20) {
    tier = {
      title: "Dedication",
      icon: <Crown className="w-4 h-4 text-amber-300" />,
      desc: "Turtoisy slowly nods with deep respect: 20 habits mastered. Even mountains bow to such patience.",
    };
  } else if (completedCount >= 15) {
    tier = {
      title: "Supercharged progress",
      icon: <Zap className="w-4 h-4 text-amber-300" />,
      desc: "Sparky zaps with excitement: 15 habits finished! Electric momentum across the realm.",
    };
  } else if (completedCount >= 10) {
    tier = {
      title: "Awesome momentum",
      icon: <Flame className="w-4 h-4 text-orange-400" />,
      desc: "Flamio tosses firecrackers in the air: 10 habits glowing hot! You're on a roll.",
    };
  } else if (completedCount >= 5) {
    const virtueKey = (topVirtueToday || "").toLowerCase();
    tier = {
      title: "Great start (5/5 target!)",
      icon: <Target className="w-4 h-4 text-amber-300" />,
      desc: VIRTUE_CLIMAX_LINES[virtueKey] || "Five habits done! Today's sweet spot is achieved and the hearth is lit.",
    };
  }

  const gateIcon = isRestDayToday ? (
    <Leaf className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
  ) : completedCount < 5 ? (
    <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
  ) : (
    <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
  );

  const gateStatus = isRestDayToday
    ? "Honest rest day · Streak ember held calmly"
    : isLowEnergyDay
      ? completedCount >= 1
        ? "Low-energy win · Hearth held gently"
        : "Low-energy mode · Just 1 habit wins today"
      : completedCount === 0
        ? "1st habit holds the gate · 5th lights the hearth"
        : completedCount < 5
          ? `Streak gate held · ${5 - completedCount} more to light hearth`
          : "Hearth lit · Sweet-spot momentum active";

  return (
    <div className="lg:col-span-5 flex flex-col gap-3.5 rounded-2xl bg-gradient-to-b from-zinc-950 via-zinc-950/95 to-amber-950/20 border border-amber-900/35 p-5 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top banner: Streak badge */}
      <div className="flex items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-serif text-amber-300">Companion</h3>
            <p className="text-[11px] text-zinc-400">Morning focus</p>
          </div>
        </div>
        {streakDays > 0 ? (() => {
          let badgeClass = "bg-orange-950/40 border-orange-500/30 text-orange-400 shadow-[0_0_8px_rgba(249,115,22,0.25)]";
          let flameClass = "text-orange-500";
          let streakTitle = "Streak";

          if (streakDays >= 10) {
            badgeClass = "bg-cyan-950/60 border-cyan-400/40 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.4)]";
            flameClass = "text-cyan-400 drop-shadow-[0_0_4px_rgba(34,211,238,0.6)]";
            streakTitle = "Celestial streak";
          } else if (streakDays >= 4) {
            badgeClass = "bg-amber-950/50 border-amber-400/40 text-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.4)]";
            flameClass = "text-amber-400 drop-shadow-[0_0_3px_rgba(251,191,36,0.5)]";
            streakTitle = "Golden streak";
          }

          return (
            <Link
              href="/quests?tab=recovery"
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold font-mono transition-all hover:scale-105 active:scale-95 cursor-pointer",
                badgeClass
              )}
              title={`${streakTitle}: ${streakDays} days • Streak recovery`}
            >
              <Flame className={cn("w-3.5 h-3.5", flameClass)} />
              <span className="tabular-nums">Day {streakDays} streak</span>
              <Shield className="w-3 h-3 ml-0.5 opacity-80" />
            </Link>
          );
        })() : (
          <Link
            href="/quests?tab=recovery"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300 text-xs font-bold font-mono transition-all hover:scale-105"
            title="Streak recovery"
          >
            <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
            <span>Streak save</span>
          </Link>
        )}
      </div>

      {/* Streak warning if at risk */}
      {isAtRisk && (
        <div className="border border-red-500/30 bg-red-950/30 rounded-xl p-3 flex items-center justify-between gap-3 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-red-400" />
            </div>
            <div>
              <h4 className="font-bold text-red-400 text-xs">Streak warning</h4>
              <p className="text-[10px] text-zinc-300">Complete 1 quest before midnight.</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => {
              const element = document.getElementById("favorites-section");
              if (element) element.scrollIntoView({ behavior: "smooth" });
            }}
            className="bg-red-700 hover:bg-red-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-lg shrink-0"
          >
            View quests
          </Button>
        </div>
      )}

      {/* Active partner creature */}
      {!activePartner ? (
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-amber-900/30 flex items-center gap-3 relative z-10">
          <div className="w-12 h-12 rounded-full bg-zinc-950 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div className="flex-1">
            <h4 className="text-xs font-bold text-zinc-300">No companion assigned</h4>
            <p className="text-[10px] text-zinc-500">Visit kingdom citizens to set an active companion.</p>
          </div>
          <Link href="/kingdom">
            <Button size="sm" variant="ghost" className="text-amber-400 text-xs hover:bg-amber-950/30">
              Assign
            </Button>
          </Link>
        </div>
      ) : (() => {
        const bondLevel = Math.floor(activePartner.affection / 100) + 1;
        const bondProgress = activePartner.affection % 100;
        const glowClass = ELEMENT_GLOW_CLASSES[activePartner.type] || "border-amber-700/50 shadow-md";

        return (
          <div className={`p-3.5 rounded-xl bg-zinc-950/90 border flex flex-col gap-3 relative z-10 transition-all ${glowClass}`}>
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-amber-500/50 bg-black shrink-0">
                <NextImage src={`/images/creatures/${activePartner.filename}`} alt={activePartner.name} fill className="object-contain p-1" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-amber-300 truncate">{activePartner.name}</h4>
                  <span className="flex text-yellow-400">
                    {Array.from({ length: Math.min(5, bondLevel) }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-400">Level {bondLevel} companion</p>
              </div>
            </div>
            <div className="bg-zinc-900/80 rounded-lg p-2 border border-white/5">
              <div className="flex justify-between text-[10px] font-bold mb-1">
                <span className="text-zinc-400 font-serif">Bond progress</span>
                <span className="text-amber-400 font-mono tabular-nums">{bondProgress} / 100</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all duration-700" style={{ width: `${bondProgress}%` }} />
              </div>
            </div>
            {/* Living Companion Dispatch (reacts to season, time, streak, taxes & daily nudges) */}
            <div className="flex items-start justify-between gap-2 rounded-lg bg-zinc-900/60 border border-amber-900/30 px-2.5 py-2">
              <div className="min-w-0 space-y-1.5">
                <p className="text-[11px] text-zinc-300 italic leading-snug">
                  &ldquo;{activeNudge ? activeNudge.text : companionLine}&rdquo;
                </p>
                {activeNudge && (
                  <Link
                    href={activeNudge.href}
                    className="inline-flex items-center gap-1 text-[10px] font-sans font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                  >
                    <span>{activeNudge.ctaLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSpeechOffset((n) => n + 1)}
                title="Hear another remark"
                aria-label="Hear another companion remark"
                className="text-zinc-500 hover:text-amber-300 p-0.5 rounded transition-colors shrink-0 mt-0.5"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          </div>
        );
      })()}

      {/* Morning focus target progress */}
      <div className="mt-auto space-y-2.5 relative z-10">
        <div className="rounded-xl border border-amber-500/30 bg-zinc-900/80 p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MedievalOrbIcon color={completedCount >= 5 || isRestDayToday ? "gold" : "green"} size="sm">
                {isRestDayToday ? <Leaf className="w-3.5 h-3.5 text-emerald-200" /> : <Target className="w-3.5 h-3.5 text-amber-200" />}
              </MedievalOrbIcon>
              <span className="font-bold text-xs text-white font-serif">Morning focus target</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] bg-amber-500/20 border border-amber-400/40 text-amber-300 px-2 py-0.5 rounded-full font-mono tabular-nums font-bold">
              {isRestDayToday ? (
                <>
                  <Leaf className="w-3 h-3 text-emerald-300" />
                  <span>Rest day</span>
                </>
              ) : completedCount >= dailyGoal ? (
                <>
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>{isLowEnergyDay ? 'Gentle win!' : 'Target achieved!'}</span>
                </>
              ) : (
                <span>{completedCount}/{dailyGoal} {dailyGoal === 1 ? 'habit' : 'habits'}</span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-zinc-950 rounded-full h-2 overflow-hidden border border-zinc-800">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-emerald-400 to-amber-300 transition-all duration-700 ease-out"
                style={{ width: `${targetProgress}%` }}
              />
            </div>
            <span className="font-mono tabular-nums text-xs font-bold text-amber-400 shrink-0">{targetProgress}%</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-400 pt-0.5">
            <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
              {gateIcon}
              <span className="truncate">{gateStatus}</span>
            </span>
            {!isRestDayToday && (
              <div className="flex items-center gap-2.5 shrink-0">
                {onToggleLowEnergyDay && (
                  <button
                    type="button"
                    onClick={onToggleLowEnergyDay}
                    className="shrink-0 text-amber-300/90 hover:text-amber-200 underline underline-offset-2"
                  >
                    {isLowEnergyDay ? 'Back to 5' : 'Low-energy (1)'}
                  </button>
                )}
                {canTakeRestDay ? (
                  <button
                    type="button"
                    onClick={onTakeHonestRestDay}
                    disabled={restingTodaySubmitting}
                    className="shrink-0 text-emerald-300/90 hover:text-emerald-200 underline underline-offset-2 disabled:opacity-50"
                  >
                    {restingTodaySubmitting ? "Saving..." : "Honest rest day"}
                  </button>
                ) : (
                  <span className="shrink-0 text-zinc-500 font-mono tabular-nums">
                    Rest in {Math.max(1, 7 - daysSinceLastRest)}d
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {tier && (
          <div className="p-3 rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-950/60 to-zinc-900 text-amber-200 flex flex-col gap-2.5 text-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  {tier.icon}
                </div>
                <div className="min-w-0">
                  <h5 className="font-bold text-xs text-white">{tier.title}</h5>
                  <p className="text-[11px] text-zinc-300 leading-snug mt-0.5">{tier.desc}</p>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-black/40 rounded-full text-[10px] font-mono tabular-nums shrink-0 mt-0.5">
                {completedCount} done
              </span>
            </div>
            {/* Unified daily world impact summary */}
            <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-amber-500/20 text-[10px] font-mono text-zinc-200">
              <span className="inline-flex items-center justify-center gap-1 rounded-md bg-zinc-950/70 border border-amber-900/40 px-1.5 py-1 truncate">
                <Flame className="w-3 h-3 text-orange-400 shrink-0" />
                <span className="truncate">Egg warmed</span>
              </span>
              <span className="inline-flex items-center justify-center gap-1 rounded-md bg-zinc-950/70 border border-amber-900/40 px-1.5 py-1 truncate">
                <Wind className="w-3 h-3 text-sky-300 shrink-0" />
                <span className="truncate">Ether +{completedCount}</span>
              </span>
              <span className="inline-flex items-center justify-center gap-1 rounded-md bg-zinc-950/70 border border-amber-900/40 px-1.5 py-1 truncate">
                <Swords className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="truncate">Titan struck</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
