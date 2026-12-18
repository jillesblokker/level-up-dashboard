"use client";

import React, { useState, useEffect, useCallback } from "react";
import NextImage from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { unwrapApiResponse } from "@/lib/api-response-unwrapper";
import { hapticMedium, hapticHeavy } from "@/lib/haptics";
import { playSFX } from "@/lib/sound-manager";
import { toast } from "sonner";
import { Flame, Sparkles, MessageSquareQuote, CheckCircle2, Heart, Shield, Users, ArrowRight, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RealmCamper {
  id: string;
  name: string;
  title: string;
  avatar: string;
  companionName: string;
  companionAvatar: string;
  habitsToday: number;
  streakDays: number;
  recentAchievement: string;
  speech: string;
  isRealUser?: boolean;
  hasToastedToday: boolean;
}

interface CampersData {
  date: string;
  campers: RealmCamper[];
  toastedCount: number;
  maxToasts: number;
  goldPerToast: number;
  hearthBuffActive: boolean;
}

export function RealmCampersCard() {
  const [data, setData] = useState<CampersData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastingId, setToastingId] = useState<string | null>(null);
  const [selectedCamper, setSelectedCamper] = useState<RealmCamper | null>(null);
  const [showStoryModal, setShowStoryModal] = useState(false);

  const fetchCampers = useCallback(async () => {
    try {
      const res = await fetch("/api/realm-campers");
      if (res.ok) {
        const json = await res.json();
        const unwrapped = unwrapApiResponse(json) as CampersData;
        if (unwrapped) {
          setData(unwrapped);
        }
      }
    } catch (err) {
      console.warn("Error fetching realm campers status:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampers();
  }, [fetchCampers]);

  const handleToast = async (camper: RealmCamper) => {
    if (toastingId || camper.hasToastedToday) return;
    setToastingId(camper.id);

    try {
      hapticMedium();
      const res = await fetch("/api/realm-campers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toast", camperId: camper.id }),
      });

      if (res.ok) {
        import("canvas-confetti").then((m) =>
          m.default({
            particleCount: 60,
            spread: 60,
            origin: { y: 0.65 },
            colors: ["#f59e0b", "#fbbf24", "#d97706", "#ffffff", "#10b981"],
          })
        ).catch(() => {});

        playSFX("sparkle");

        toast.success("Toast raised!", {
          description: `You shared mead with ${camper.name}! +25 gold added to your treasury.`,
        });

        // Trigger character stats update to refresh gold counter
        window.dispatchEvent(new CustomEvent("character-stats-update"));
        await fetchCampers();
      } else {
        toast.error("Toast failed", {
          description: "Could not raise toast. Please try again.",
        });
      }
    } catch {
      toast.error("Toast failed");
    } finally {
      setToastingId(null);
    }
  };

  if (loading) {
    return (
      <div className="w-full rounded-2xl bg-zinc-950/80 border border-amber-900/30 p-8 flex items-center justify-center animate-pulse">
        <div className="flex items-center gap-3 text-amber-400 font-serif text-sm">
          <Sparkles className="w-4 h-4 animate-spin" />
          <span>Stoking the realm campfire...</span>
        </div>
      </div>
    );
  }

  const campersState = data || {
    date: new Date().toISOString().split("T")[0] || "",
    campers: [
      {
        id: "camper-lyra",
        name: "Lyra Moonwhisper",
        title: "Astral scout",
        avatar: "/images/character/hero-portrait.webp",
        companionName: "Moonlight wolf",
        companionAvatar: "/images/creatures/AstralWolf.webp",
        habitsToday: 6,
        streakDays: 8,
        recentAchievement: "Conquered morning focus",
        speech: "The early morning air clears the mind. Six habits checked off before sunrise!",
        hasToastedToday: false,
      },
      {
        id: "camper-torin",
        name: "Torin Ironheart",
        title: "Vanguard paladin",
        avatar: "/images/character/warrior.webp",
        companionName: "Armored bear",
        companionAvatar: "/images/creatures/ArmoredBear.webp",
        habitsToday: 5,
        streakDays: 14,
        recentAchievement: "Cleared dungeon floor 15",
        speech: "Discipline is armor that never dulls. Rest well by the fire, friend.",
        hasToastedToday: false,
      },
      {
        id: "camper-elena",
        name: "Elena Sunstrider",
        title: "High apothecary",
        avatar: "/images/character/mage.webp",
        companionName: "Golden griffon",
        companionAvatar: "/images/creatures/GoldenGriffon.webp",
        habitsToday: 7,
        streakDays: 9,
        recentAchievement: "Brewed 3 master draughts",
        speech: "Daily persistence compounds like ancient magic. Proud to visit your realm!",
        hasToastedToday: false,
      },
    ],
    toastedCount: 0,
    maxToasts: 3,
    goldPerToast: 25,
    hearthBuffActive: false,
  };

  const { campers, toastedCount, maxToasts } = campersState;
  const toastProgress = maxToasts > 0 ? Math.min(100, Math.round((toastedCount / maxToasts) * 100)) : 0;

  return (
    <div className="w-full space-y-4">
      {/* Main Bento Tile Container */}
      <div className="rounded-2xl bg-zinc-950/95 border border-amber-900/40 shadow-2xl overflow-hidden relative group">
        {/* Subtle Ambient Radial Firelight Glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header Banner with Campers Artwork */}
        <div className="relative h-36 sm:h-44 md:h-48 w-full overflow-hidden border-b border-amber-900/30">
          <NextImage
            src="/images/headers/campers-header.webp"
            alt="Realm campers"
            fill
            priority
            className="object-cover object-center filter brightness-90 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-transparent to-zinc-950/90" />

          {/* Banner Overlays & Live Indicators */}
          <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="relative w-8 h-8 rounded-full overflow-hidden border border-amber-500/40 bg-black/60 shadow-inner flex items-center justify-center shrink-0">
                  <NextImage
                    src="/images/ui/cheer-horn.webp"
                    alt="Cheer horn"
                    width={26}
                    height={26}
                    className="object-contain p-0.5"
                  />
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold font-serif text-amber-300 drop-shadow-md">
                    Realm campers
                  </h3>
                  <p className="text-[11px] text-amber-200/80 font-sans">
                    Visiting allies resting at your kingdom gates
                  </p>
                </div>
              </div>

              {/* Campers Visiting Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-orange-500/40 text-[11px] font-mono text-orange-300 font-bold shadow-lg backdrop-blur-md">
                <Flame className="w-3.5 h-3.5 text-orange-400 animate-bounce" style={{ animationDuration: "2.5s" }} />
                <span>{campers.length} campers resting</span>
              </div>
            </div>

            {/* Sub-banner Motivation */}
            <div className="flex items-baseline gap-2">
              <span className="text-xs sm:text-sm text-zinc-300 font-sans leading-snug">
                Fellow champions visited your realm after conquering their habits today. Raise a toast to earn mutual gold!
              </span>
            </div>
          </div>
        </div>

        {/* Bento Content Grid: Left Campers Roster (8 cols) + Right Hearth & Buff (4 cols) */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column (8 cols): The Visiting Campers Roster */}
          <div className="lg:col-span-8 flex flex-col justify-between gap-3.5">
            {campers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-amber-900/40 bg-zinc-900/50 p-6 text-center space-y-2 flex flex-col items-center justify-center flex-1">
                <span className="text-2xl">🏕️</span>
                <h4 className="text-sm font-serif font-bold text-amber-300">No allies resting at your gates yet</h4>
                <p className="text-xs text-zinc-400 max-w-md">
                  Real players in your realm appear here as they complete daily habits. Invite friends from your social circle to camp together.
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {campers.map((camper) => {
                const isToasting = toastingId === camper.id;
                const initials = (camper.name || 'A').slice(0, 2).toUpperCase();

                return (
                  <div
                    key={camper.id}
                    className={cn(
                      "p-3.5 rounded-xl border flex flex-col justify-between gap-3 transition-all relative overflow-hidden group/camper",
                      camper.hasToastedToday
                        ? "bg-emerald-950/20 border-emerald-500/30 shadow-sm"
                        : "bg-zinc-900/80 border-amber-900/40 hover:border-amber-500/50 shadow-md"
                    )}
                  >
                    {/* Top Identity & Companion Badge */}
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-amber-500/40 bg-amber-950/60 shrink-0 flex items-center justify-center text-xs font-bold text-amber-200">
                            {camper.avatar ? (
                              <img
                                src={camper.avatar}
                                alt={camper.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <span>{initials}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs text-amber-300 font-serif truncate">
                              {camper.name}
                            </h4>
                            <p className="text-[10px] text-zinc-400 truncate font-sans">
                              {camper.title}
                            </p>
                          </div>
                        </div>

                        {/* Companion Avatar */}
                        <div
                          className="relative w-8 h-8 rounded-lg overflow-hidden border border-amber-500/20 bg-black/60 shrink-0 shadow-inner"
                          title={`Companion: ${camper.companionName}`}
                        >
                          <NextImage
                            src={camper.companionAvatar}
                            alt={camper.companionName}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                      </div>

                      {/* Habit Milestone Pill */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-amber-950/60 border border-amber-500/30 text-amber-300 px-2 py-0.5 rounded-full">
                          ⚔️ {camper.habitsToday} habits today
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-orange-950/50 border border-orange-500/30 text-orange-300 px-1.5 py-0.5 rounded-full">
                          🔥 {camper.streakDays}d
                        </span>
                      </div>

                      {/* Speech Bubble */}
                      <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-[11px] text-zinc-300 italic font-sans leading-snug line-clamp-3 relative">
                        <MessageSquareQuote className="w-3 h-3 text-amber-500/50 inline mr-1 -mt-0.5" />
                        &ldquo;{camper.speech}&rdquo;
                      </div>
                    </div>

                    {/* Bottom Action: Raise a Toast Button */}
                    <div className="pt-1">
                      <Button
                        size="sm"
                        onClick={() => handleToast(camper)}
                        disabled={camper.hasToastedToday || isToasting}
                        className={cn(
                          "w-full h-9 text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2",
                          camper.hasToastedToday
                            ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 cursor-default opacity-90"
                            : "btn-primary-cta"
                        )}
                      >
                        {camper.hasToastedToday ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Toasted today (+25g)</span>
                          </>
                        ) : isToasting ? (
                          <span>Raising toast...</span>
                        ) : (
                          <>
                            <div className="relative w-4 h-4 shrink-0">
                              <NextImage
                                src="/images/items/food/wooden-tankard.webp"
                                alt="Tankard"
                                fill
                                className="object-contain"
                              />
                            </div>
                            <span>Raise a toast (+25g)</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
            )}

            {/* Footer Summary note */}
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-400 font-sans">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Campers rotate every midnight based on daily ally and circle completions.</span>
              </span>
              <button
                type="button"
                onClick={() => setShowStoryModal(true)}
                className="text-amber-400 hover:text-amber-300 font-medium inline-flex items-center gap-1 transition-colors shrink-0"
              >
                <span>Campfire stories</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Right Column (4 cols): Campfire Hearth & Kingdom Buff */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-xl bg-zinc-900/60 border border-white/5 p-4 space-y-4">
            {/* Hearth Tile Visual Banner */}
            <div className="relative h-28 w-full rounded-xl overflow-hidden border border-amber-900/40 bg-zinc-950 flex items-center justify-center group/tile shadow-inner">
              <NextImage
                src="/images/kingdom-tiles/TravelerCamp.webp"
                alt="Traveler camp"
                fill
                className="object-contain p-2 group-hover/tile:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[10px] font-mono text-amber-300 font-bold">
                <span>Campfire hearth</span>
                <span className="text-orange-400">🔥 Burning bright</span>
              </div>
            </div>

            {/* Hearth Camaraderie Buff */}
            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-950/40 via-zinc-950 to-zinc-950 border border-amber-500/30 space-y-1.5 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="text-base">🍲</span>
                <h5 className="font-bold text-xs text-amber-200 font-serif">
                  Warm hearth bonus
                </h5>
              </div>
              <p className="text-[11px] text-zinc-300 leading-snug font-sans">
                Visiting allies radiate warmth across the realm: <strong className="text-amber-300">+15% companion bond experience</strong> while campers rest at your gates.
              </p>
            </div>

            {/* Daily Toast Quota Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-sans">
                <span className="font-bold text-white font-serif">
                  Daily toasts raised
                </span>
                <span className="font-mono text-xs font-bold text-amber-400">
                  {toastedCount} / {maxToasts} toasted
                </span>
              </div>

              <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all duration-700 ease-out"
                  style={{ width: `${toastProgress}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                <span>Earned today:</span>
                <span className="text-emerald-400 font-bold">
                  +{toastedCount * campersState.goldPerToast} gold
                </span>
              </div>
            </div>

            {/* Modal Trigger Button */}
            <div className="pt-1">
              <Button
                variant="outline"
                onClick={() => setShowStoryModal(true)}
                className="w-full h-10 text-xs font-serif font-bold rounded-xl bg-zinc-900 hover:bg-zinc-800 border-amber-900/40 text-amber-300 hover:text-amber-200 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Campfire lore & stories</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Campfire Lore & Stories Dialog */}
      <Dialog open={showStoryModal} onOpenChange={setShowStoryModal}>
        <DialogContent className="max-w-lg bg-zinc-950 border border-amber-900/50 text-white p-6 rounded-2xl shadow-2xl">
          <DialogHeader className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-amber-950/40 border border-amber-500/30 flex items-center justify-center shrink-0">
                <NextImage
                  src="/images/items/food/wooden-tankard.webp"
                  alt="Tankard"
                  width={34}
                  height={34}
                  className="object-contain"
                />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold font-serif text-amber-300">
                  Realm campers rules
                </DialogTitle>
                <DialogDescription className="text-xs text-zinc-400">
                  How traveling allies camp outside your kingdom gates
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Illustration Header */}
          <div className="relative h-32 w-full rounded-xl overflow-hidden border border-amber-900/30 bg-black my-2">
            <NextImage
              src="/images/headers/campers-header.webp"
              alt="Campers fire"
              fill
              className="object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
            <div className="absolute bottom-2 left-3 right-3 text-xs text-amber-200/90 font-serif font-bold">
              Allies camp for 24 hours after hitting their daily habit sweet spot
            </div>
          </div>

          <div className="space-y-3 text-xs text-zinc-300 leading-relaxed font-sans">
            <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
              <h5 className="font-bold text-amber-300 font-serif">1. Asynchronous visits</h5>
              <p className="text-[11px] text-zinc-400">
                Whenever your allies or circle companions complete their daily habit targets (5/10), their avatars travel to your realm and set up camp.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
              <h5 className="font-bold text-amber-300 font-serif">2. Mutual cheer toasts</h5>
              <p className="text-[11px] text-zinc-400">
                Raising a toast awards you +25 gold immediately and records a friendly cheer in their action feed. Up to 3 toasts can be raised each calendar day.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
              <h5 className="font-bold text-amber-300 font-serif">3. Warm hearth buff</h5>
              <p className="text-[11px] text-zinc-400">
                While travelers camp near your kingdom, your active pet companion enjoys a +15% bond experience multiplier from daily habit completions.
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              onClick={() => setShowStoryModal(false)}
              className="btn-primary-cta text-xs font-bold rounded-xl px-4 py-2"
            >
              Back to camp
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
