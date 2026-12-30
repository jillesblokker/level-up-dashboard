"use client";

import React, { useState, useEffect, useCallback } from "react";
import NextImage from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { unwrapApiResponse } from "@/lib/api-response-unwrapper";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { hapticMedium, hapticHeavy } from "@/lib/haptics";
import { playSFX } from "@/lib/sound-manager";
import { toast } from "sonner";
import { Sparkles, CheckCircle2, Flame, ArrowRight, HelpCircle, Egg, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DRAGON_BREEDS,
  DragonBreedId,
  HATCH_TARGET_DAYS,
  HatcheryStage,
  getHatcheryStage,
  getStageLabel,
  getLocalCalendarDateString,
} from "@/lib/dragon-hatchery";
import { EggStageSprite, WhelpSprite } from "@/components/dragon-hatchery-visual";

interface HatcheryApiData {
  activeBreed: DragonBreedId;
  nurtureDays: number;
  lastNurturedDate: string | null;
  nurtureDates: string[];
  hatched: boolean;
  hatchedBreeds: DragonBreedId[];
  totalHatchedCount: number;
  localDate: string;
  stage: HatcheryStage;
  targetDays: number;
  nurturedToday: boolean;
  canHatch: boolean;
  habitsCompletedToday?: number;
  breedAlignedToday?: boolean;
  growthApplied?: number;
}

const BREED_ORDER: DragonBreedId[] = ["sapphire", "emerald", "ember", "astral"];

interface DragonHatcheryCardProps {
  habitsCompletedTodayHint?: number | undefined;
}

export function DragonHatcheryCard({ habitsCompletedTodayHint }: DragonHatcheryCardProps = {}) {
  const [data, setData] = useState<HatcheryApiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isActing, setIsActing] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showEggPickerModal, setShowEggPickerModal] = useState(false);

  const fetchHatchery = useCallback(async () => {
    try {
      const localDate = getLocalCalendarDateString();
      const res = await fetchWithAuth(`/api/dragon-hatchery?localDate=${encodeURIComponent(localDate)}`);
      if (res.ok) {
        const json = await res.json();
        const unwrapped = unwrapApiResponse(json) as HatcheryApiData;
        if (unwrapped) {
          setData(unwrapped);
        }
      }
    } catch (err) {
      console.warn("Error fetching dragon hatchery status:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHatchery();
    const handleHabitCompleted = () => {
      // Refresh silently after completing a quest or challenge so 2x warmth & unlock state reflect immediately
      setTimeout(fetchHatchery, 400);
    };
    window.addEventListener("habit-completed", handleHabitCompleted);
    window.addEventListener("quest-completed", handleHabitCompleted);
    window.addEventListener("challenge-completed", handleHabitCompleted);
    window.addEventListener("character-stats-update", handleHabitCompleted);
    return () => {
      window.removeEventListener("habit-completed", handleHabitCompleted);
      window.removeEventListener("quest-completed", handleHabitCompleted);
      window.removeEventListener("challenge-completed", handleHabitCompleted);
      window.removeEventListener("character-stats-update", handleHabitCompleted);
    };
  }, [fetchHatchery]);

  const effectiveHabitsToday = Math.max(data?.habitsCompletedToday ?? 0, habitsCompletedTodayHint ?? 0);

  const handleNurture = async () => {
    if (isActing || !data || data.nurturedToday || data.hatched || data.canHatch || effectiveHabitsToday < 1) return;
    setIsActing(true);

    try {
      hapticMedium();
      const localDate = getLocalCalendarDateString();
      const res = await fetchWithAuth("/api/dragon-hatchery", {
        method: "POST",
        body: JSON.stringify({ action: "nurture", localDate }),
      });

      const json = await res.json();
      if (res.ok) {
        const updated = unwrapApiResponse(json) as HatcheryApiData;
        if (updated) setData(updated);

        import("canvas-confetti")
          .then((m) =>
            m.default({
              particleCount: 55,
              spread: 60,
              origin: { y: 0.65 },
              colors: ["#f59e0b", "#38bdf8", "#34d399", "#c084fc", "#ffffff"],
            })
          )
          .catch(() => {});

        playSFX("sparkle");
        const nextStage = updated?.stage || getHatcheryStage((data.nurtureDays || 0) + 1, false);
        const stageChanged = nextStage > data.stage;
        const growthGain = updated?.growthApplied || (updated?.breedAlignedToday ? 2 : 1);

        toast.success(stageChanged ? "Egg evolved!" : "Egg nurtured", {
          description: stageChanged
            ? `${DRAGON_BREEDS[data.activeBreed].eggName} reached ${getStageLabel(nextStage, false).toLowerCase()}! +15 gold.`
            : growthGain > 1
              ? `2× breed warmth absorbed (+2 growth days, +15 gold).`
              : "Your egg absorbed today's habit warmth (+15 gold).",
        });

        window.dispatchEvent(new CustomEvent("character-stats-update"));
      } else {
        toast.error("Could not nurture egg", {
          description: json?.error || "Please try again.",
        });
      }
    } catch {
      toast.error("Could not nurture egg");
    } finally {
      setIsActing(false);
    }
  };

  const handleHatch = async () => {
    if (isActing || !data || !data.canHatch) return;
    setIsActing(true);

    try {
      hapticHeavy();
      const localDate = getLocalCalendarDateString();
      const res = await fetchWithAuth("/api/dragon-hatchery", {
        method: "POST",
        body: JSON.stringify({ action: "hatch", localDate }),
      });

      const json = await res.json();
      if (res.ok) {
        const updated = unwrapApiResponse(json) as HatcheryApiData;
        if (updated) setData(updated);

        import("canvas-confetti")
          .then((m) =>
            m.default({
              particleCount: 110,
              spread: 85,
              origin: { y: 0.55 },
              colors: ["#f59e0b", "#fbbf24", "#38bdf8", "#34d399", "#c084fc", "#ffffff"],
            })
          )
          .catch(() => {});

        playSFX("sparkle");
        const breed = DRAGON_BREEDS[data.activeBreed];
        toast.success(`${breed.whelpName} hatched!`, {
          description: `${breed.whelpName} joined your Guardian pets! +100 gold celebration bonus.`,
        });

        window.dispatchEvent(new CustomEvent("character-stats-update"));
        window.dispatchEvent(new CustomEvent("pet-affection-update"));
      } else {
        toast.error("Hatch failed", { description: json?.error || "Please try again." });
      }
    } catch {
      toast.error("Hatch failed");
    } finally {
      setIsActing(false);
    }
  };

  const handleSelectBreed = async (breedId: DragonBreedId) => {
    if (isActing) return;
    setIsActing(true);

    try {
      hapticMedium();
      const localDate = getLocalCalendarDateString();
      const res = await fetchWithAuth("/api/dragon-hatchery", {
        method: "POST",
        body: JSON.stringify({ action: "select_egg", breedId, localDate }),
      });

      const json = await res.json();
      if (res.ok) {
        const updated = unwrapApiResponse(json) as HatcheryApiData;
        if (updated) setData(updated);
        setShowEggPickerModal(false);
        toast.success("Egg placed in nest", {
          description: `Now incubating ${DRAGON_BREEDS[breedId].eggName.toLowerCase()}.`,
        });
      } else {
        toast.error("Could not place egg", { description: json?.error || "Please try again." });
      }
    } catch {
      toast.error("Could not place egg");
    } finally {
      setIsActing(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full rounded-2xl bg-zinc-950/80 border border-amber-900/30 p-8 flex items-center justify-center animate-pulse">
        <div className="flex items-center gap-3 text-amber-400 font-serif text-sm">
          <Sparkles className="w-4 h-4 animate-spin" />
          <span>Warming the sanctuary nest...</span>
        </div>
      </div>
    );
  }

  const state: HatcheryApiData = data || {
    activeBreed: "sapphire",
    nurtureDays: 0,
    lastNurturedDate: null,
    nurtureDates: [],
    hatched: false,
    hatchedBreeds: [],
    totalHatchedCount: 0,
    localDate: getLocalCalendarDateString(),
    stage: 1,
    targetDays: HATCH_TARGET_DAYS,
    nurturedToday: false,
    canHatch: false,
    habitsCompletedToday: 0,
  };

  const breed = DRAGON_BREEDS[state.activeBreed] || DRAGON_BREEDS.sapphire;
  const stageLabel = getStageLabel(state.stage, state.hatched);
  const progressPct = Math.min(100, Math.round((state.nurtureDays / state.targetDays) * 100));

  return (
    <div className="w-full space-y-4">
      <div className="rounded-2xl bg-zinc-950/95 border border-amber-900/40 shadow-2xl overflow-hidden relative group">
        {/* Ambient breed aura glow */}
        <div
          className="absolute top-0 left-1/3 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-25 transition-colors duration-700"
          style={{ backgroundColor: breed.tintHex }}
        />

        {/* Top Atmospheric Header */}
        <div className="relative h-36 sm:h-44 md:h-48 w-full overflow-hidden border-b border-amber-900/30">
          <NextImage
            src="/images/headers/hatchery-header.webp"
            alt="Dragon hatchery"
            fill
            priority
            className="object-cover object-center filter brightness-90 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-transparent to-zinc-950/90" />

          <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="relative w-8 h-8 rounded-full overflow-hidden border border-amber-500/40 bg-black/60 shadow-inner flex items-center justify-center shrink-0">
                  <NextImage
                    src="/images/kingdom-tiles/DragonHatchery.webp"
                    alt="Hatchery altar"
                    width={28}
                    height={28}
                    className="object-cover"
                  />
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold font-serif text-amber-300 drop-shadow-md">
                    Dragon hatchery
                  </h3>
                  <p className="text-[11px] text-amber-200/80 font-sans">
                    Nurture an elemental egg across active habit days
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-amber-500/40 text-[11px] font-mono text-amber-300 font-bold shadow-lg backdrop-blur-md">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {state.hatched
                    ? `${state.hatchedBreeds.length}/4 breeds hatched`
                    : `Day ${state.nurtureDays}/${state.targetDays} • ${stageLabel}`}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm text-zinc-300 font-sans leading-snug">
                {state.hatched
                  ? `${breed.whelpName} has hatched and joined your companions! Incubate another egg anytime.`
                  : "Eggs do not hatch from idle timers—nurture once per active habit day to awaken your whelp."}
              </span>
            </div>
          </div>
        </div>

        {/* Bento Grid: Left Sanctuary Pedestal (5 cols) + Right Progression & Collection (7 cols) */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column (5 cols): Sanctuary Nest / Hatched Whelp Display */}
          <div
            className={cn(
              "lg:col-span-5 flex flex-col justify-between rounded-xl border p-4 relative overflow-hidden bg-gradient-to-b",
              breed.borderClass,
              breed.gradientBgClass
            )}
          >
            <div className="flex items-center justify-between gap-2 relative z-10">
              <Badge variant="outline" className={cn("text-[10px] font-mono px-2 py-0.5", breed.badgeClass)}>
                {state.hatched ? breed.whelpName : breed.eggName}
              </Badge>
              <button
                type="button"
                onClick={() => setShowEggPickerModal(true)}
                className="text-[11px] text-zinc-300 hover:text-amber-300 font-sans underline underline-offset-2 transition-colors"
              >
                {state.hatched ? "New egg" : "Switch egg"}
              </button>
            </div>

            {/* Central Layered Sprite (padded so top never crops and wobble stays inside bounds) */}
            <div className="relative my-2 mx-auto w-48 h-48 sm:w-56 sm:h-56 p-3 flex items-center justify-center overflow-hidden">
              <div
                className="absolute inset-4 rounded-full blur-2xl opacity-35 pointer-events-none transition-all duration-700"
                style={{ backgroundColor: breed.tintHex }}
              />
              {state.hatched ? (
                <WhelpSprite
                  breedId={state.activeBreed}
                  className="drop-shadow-[0_8px_18px_rgba(0,0,0,0.7)] hover-whelp-scale cursor-pointer animate-in fade-in zoom-in-95 duration-500"
                />
              ) : (
                <EggStageSprite
                  breedId={state.activeBreed}
                  stage={state.stage}
                  className={cn(
                    "drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)] hover-egg-wobble cursor-pointer",
                    state.canHatch && "animate-bounce"
                  )}
                />
              )}
            </div>

            {/* Bottom Caption */}
            <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-center space-y-1 relative z-10">
              <p className={cn("text-xs font-bold font-serif", breed.accentTextClass)}>
                {state.hatched ? `${breed.whelpName} • ${breed.title}` : stageLabel}
              </p>
              <p className="text-[11px] text-zinc-400 font-sans leading-snug">
                {breed.bonusText} • Striker: {breed.skillName}
              </p>
            </div>
          </div>

          {/* Right Column (7 cols): Nurturing Milestones, Actions & Companion Collection */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            {/* Breed Info & Rules Quick Row */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-amber-500/20 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-950/40 border border-amber-500/30 flex items-center justify-center shrink-0 overflow-hidden relative">
                  <NextImage
                    src="/images/kingdom-tiles/DragonHatchery.webp"
                    alt="Hatchery tile"
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-300 font-serif text-xs">
                      Active habit incubation
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowGuideModal(true)}
                      className="text-zinc-400 hover:text-amber-300 transition-colors inline-flex items-center"
                      title="View hatchery guide"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-0.5 leading-snug">
                    {breed.description}
                  </p>
                </div>
              </div>
            </div>

            {/* 7-Day Growth Milestones Meter */}
            <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Egg className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-white font-serif">
                    Incubation growth
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {!state.hatched && state.breedAlignedToday && (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border bg-emerald-950/60 text-emerald-300 border-emerald-500/40">
                      2× {breed.focusLabel} warmth
                    </span>
                  )}
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border bg-amber-950/40 text-amber-300 border-amber-500/30">
                    {state.hatched
                      ? "Hatched (7/7 days)"
                      : `${state.nurtureDays} / ${state.targetDays} habit days`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 bg-zinc-950 rounded-full h-2.5 overflow-hidden border border-zinc-800">
                  <div
                    className="h-full transition-all duration-700 ease-out rounded-full"
                    style={{
                      width: `${state.hatched ? 100 : progressPct}%`,
                      backgroundColor: breed.tintHex,
                    }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-amber-400 shrink-0">
                  {state.hatched ? 100 : progressPct}%
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className={cn("font-sans", effectiveHabitsToday >= 1 ? "text-emerald-300" : "text-zinc-400")}>
                  {effectiveHabitsToday >= 1
                    ? `${effectiveHabitsToday} habit${effectiveHabitsToday === 1 ? "" : "s"} logged today • Nest ready to warm`
                    : "0 habits logged today • Complete 1 habit to warm"}
                </span>
                {!state.hatched && (
                  <span className="text-[10px] text-zinc-400 font-mono shrink-0">
                    2× affinity: {breed.focusLabel}
                  </span>
                )}
              </div>

              {/* 4 Stage Steps */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {[
                  { st: 1, label: "Dormant", day: "Day 0" },
                  { st: 2, label: "Runic", day: "Day 2" },
                  { st: 3, label: "Cracking", day: "Day 4" },
                  { st: 4, label: "Hatch", day: "Day 7" },
                ].map((step) => {
                  const reached = state.hatched || state.stage >= step.st;
                  return (
                    <div
                      key={step.st}
                      className={cn(
                        "px-2 py-1.5 rounded-lg border text-center transition-all",
                        reached
                          ? "bg-amber-950/40 border-amber-500/40 text-amber-200"
                          : "bg-zinc-950/60 border-white/5 text-zinc-500"
                      )}
                    >
                      <span className="block text-[10px] font-bold font-serif truncate">
                        {step.label}
                      </span>
                      <span className="block text-[9px] font-mono opacity-80">
                        {step.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Hatched Dragon Breeds Shelf */}
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-zinc-300 font-serif">
                  Sanctuary collection
                </span>
                <Link
                  href="/character?tab=pets"
                  className="text-amber-400 hover:text-amber-300 font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <span>View guardian pets</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {BREED_ORDER.map((bId) => {
                  const bInfo = DRAGON_BREEDS[bId];
                  const unlocked = state.hatchedBreeds.includes(bId);
                  return (
                    <button
                      key={bId}
                      type="button"
                      onClick={() => {
                        if (!unlocked && !state.hatched && state.nurtureDays === 0) {
                          handleSelectBreed(bId);
                        } else {
                          setShowEggPickerModal(true);
                        }
                      }}
                      className={cn(
                        "p-2 rounded-xl border flex flex-col items-center gap-1 transition-all",
                        unlocked
                          ? "bg-zinc-950/90 border-amber-500/40 shadow-sm"
                          : state.activeBreed === bId
                          ? "bg-zinc-950/70 border-white/20"
                          : "bg-zinc-950/40 border-white/5 opacity-55 hover:opacity-85"
                      )}
                      title={`${bInfo.whelpName}: ${bInfo.bonusText}`}
                    >
                      <div className="relative w-12 h-12 p-1 overflow-hidden flex items-center justify-center">
                        {unlocked ? (
                          <WhelpSprite breedId={bId} className="hover-whelp-scale" />
                        ) : (
                          <EggStageSprite breedId={bId} stage={1} className="hover-egg-wobble" />
                        )}
                      </div>
                      <span className="text-[10px] font-serif font-bold text-zinc-200 truncate w-full text-center">
                        {unlocked ? bInfo.whelpName.split(" ")[0] : bInfo.eggName.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA Buttons (Zero-clipping mobile stacking) */}
            <div className="flex flex-col sm:flex-row w-full items-center gap-3 pt-1">
              {state.hatched ? (
                <Button
                  onClick={() => setShowEggPickerModal(true)}
                  className="w-full sm:w-auto flex-1 h-11 text-xs font-bold rounded-xl btn-primary-cta flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Incubate a new egg</span>
                </Button>
              ) : state.canHatch ? (
                <Button
                  onClick={handleHatch}
                  disabled={isActing}
                  className="w-full sm:w-auto flex-1 h-11 text-xs font-bold rounded-xl btn-primary-cta shadow-[0_0_20px_rgba(245,158,11,0.45)] flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: "3s" }} />
                  <span>{isActing ? "Hatching..." : "Hatch dragon whelp (+100g)"}</span>
                </Button>
              ) : (
                <Button
                  onClick={handleNurture}
                  disabled={state.nurturedToday || isActing || effectiveHabitsToday < 1}
                  className={cn(
                    "w-full sm:w-auto flex-1 h-11 text-xs font-bold rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2",
                    state.nurturedToday
                      ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 cursor-default"
                      : effectiveHabitsToday < 1
                        ? "bg-zinc-900 border border-zinc-700/60 text-zinc-400 cursor-not-allowed"
                        : "btn-primary-cta"
                  )}
                >
                  {state.nurturedToday ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Nurtured today • Return tomorrow</span>
                    </>
                  ) : isActing ? (
                    <span>Warming nest...</span>
                  ) : effectiveHabitsToday < 1 ? (
                    <>
                      <Flame className="w-4 h-4 opacity-50" />
                      <span>Complete 1 habit today to warm egg</span>
                    </>
                  ) : (
                    <>
                      <Flame className="w-4 h-4" />
                      <span>
                        {state.breedAlignedToday
                          ? "Nurture egg today (2× warmth, +15g)"
                          : "Nurture egg today (+15g)"}
                      </span>
                    </>
                  )}
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => setShowGuideModal(true)}
                className="w-full sm:w-auto h-11 px-4 text-xs font-serif font-bold rounded-xl bg-zinc-900 hover:bg-zinc-800 border-amber-900/40 text-amber-300 hover:text-amber-200 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Hatchery guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Choose Egg Breed Modal */}
      <Dialog open={showEggPickerModal} onOpenChange={setShowEggPickerModal}>
        <DialogContent className="max-w-lg bg-zinc-950 border border-amber-900/50 text-white p-6 rounded-2xl shadow-2xl">
          <DialogHeader className="space-y-1.5">
            <DialogTitle className="text-lg font-bold font-serif text-amber-300">
              Choose a dragon egg
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-400">
              {state.hatched
                ? "Select your next elemental egg to place in the sanctuary nest."
                : "Switching eggs starts incubation at Day 0 for the newly selected breed."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-2">
            {BREED_ORDER.map((bId) => {
              const bInfo = DRAGON_BREEDS[bId];
              const isCurrent = state.activeBreed === bId && !state.hatched;
              const alreadyHatched = state.hatchedBreeds.includes(bId);

              return (
                <button
                  key={bId}
                  type="button"
                  disabled={isActing || isCurrent}
                  onClick={() => handleSelectBreed(bId)}
                  className={cn(
                    "p-3 rounded-xl border text-left flex items-center gap-3 transition-all",
                    isCurrent
                      ? "bg-amber-950/40 border-amber-500/60 cursor-default"
                      : "bg-zinc-900/80 border-white/10 hover:border-amber-500/50 hover:bg-zinc-900"
                  )}
                >
                  <div className="relative w-14 h-14 shrink-0">
                    <EggStageSprite breedId={bId} stage={1} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className={cn("font-bold text-xs font-serif truncate", bInfo.accentTextClass)}>
                        {bInfo.eggName}
                      </span>
                      {alreadyHatched && (
                        <span className="text-[9px] font-mono bg-emerald-950/70 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded-full shrink-0">
                          Hatched
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-zinc-300 font-sans leading-tight">
                      {bInfo.whelpName} • {bInfo.bonusText}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Hatchery Guide Modal */}
      <Dialog open={showGuideModal} onOpenChange={setShowGuideModal}>
        <DialogContent className="max-w-lg bg-zinc-950 border border-amber-900/50 text-white p-6 rounded-2xl shadow-2xl">
          <DialogHeader className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-amber-950/40 border border-amber-500/30 shrink-0">
                <NextImage
                  src="/images/kingdom-tiles/DragonHatchery.webp"
                  alt="Dragon hatchery"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold font-serif text-amber-300">
                  Dragon hatchery rules
                </DialogTitle>
                <DialogDescription className="text-xs text-zinc-400">
                  How daily habit consistency hatches elemental companions
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="relative h-32 w-full rounded-xl overflow-hidden border border-amber-900/30 bg-black my-2">
            <NextImage
              src="/images/headers/hatchery-header.webp"
              alt="Sanctuary cave"
              fill
              className="object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
            <div className="absolute bottom-2 left-3 right-3 text-xs text-amber-200/90 font-serif font-bold">
              Only active calendar days awaken the dragon inside
            </div>
          </div>

          <div className="space-y-3 text-xs text-zinc-300 leading-relaxed font-sans">
            <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
              <h5 className="font-bold text-amber-300 font-serif">1. Multi-day habit nurturing</h5>
              <p className="text-[11px] text-zinc-400">
                Nurture your egg once per calendar day to earn +15 gold and advance its growth. Your egg evolves at Day 2 (Runic awakening), Day 4 (Cracking shell), and hatches at Day 7.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
              <h5 className="font-bold text-amber-300 font-serif">2. Four elemental breeds</h5>
              <p className="text-[11px] text-zinc-400">
                Collect all four dragon companions—Sapphire whelp, Emerald drake, Ember wyrm, and Astral dragon—each unlocking a +100 gold hatch bonus and Guardian pet perk.
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              onClick={() => setShowGuideModal(false)}
              className="btn-primary-cta text-xs font-bold rounded-xl px-4 py-2"
            >
              Back to hatchery
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
