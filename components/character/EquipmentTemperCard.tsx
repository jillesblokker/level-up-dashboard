"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Flame, Shield, Sword, Sparkles, Coins, Loader2, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { unwrapApiResponse } from "@/lib/api-response-unwrapper";
import {
  EQUIPMENT_SLOTS,
  EquipmentSlotId,
  MAX_TEMPER_LEVEL,
  TEMPER_BONUS_STORAGE_KEY,
  calculateTemperCombatBonus,
  getNextTemperConfig,
  getTemperSealTitle,
} from "@/lib/economy-scaling";
import { playSFX, SOUNDS } from "@/lib/sound-manager";
import { hapticMedium, hapticHeavy } from "@/lib/haptics";
import { toast } from "sonner";

interface SlotState {
  level: number;
  failedAttempts: number;
}

type TemperSlotsMap = Record<EquipmentSlotId, SlotState>;

const SLOT_ICONS: Record<EquipmentSlotId, React.ReactNode> = {
  weapon: <Sword className="w-4 h-4 text-amber-300" />,
  shield: <Shield className="w-4 h-4 text-sky-300" />,
  armor: <Shield className="w-4 h-4 text-emerald-300" />,
  mount: <Flame className="w-4 h-4 text-orange-300" />,
  artifact: <Sparkles className="w-4 h-4 text-purple-300" />,
};

export function EquipmentTemperCard() {
  const [slots, setSlots] = useState<TemperSlotsMap | null>(null);
  const [gold, setGold] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [temperingSlot, setTemperingSlot] = useState<EquipmentSlotId | null>(null);

  const loadState = useCallback(async () => {
    try {
      const res = await fetchWithAuth("/api/economy/temper");
      if (!res.ok) return;
      const raw = await res.json();
      const unwrapped = unwrapApiResponse<{ slots: TemperSlotsMap; gold: number }>(raw);
      if (unwrapped) {
        setSlots(unwrapped.slots);
        setGold(unwrapped.gold);
        try {
          localStorage.setItem(
            TEMPER_BONUS_STORAGE_KEY,
            JSON.stringify(calculateTemperCombatBonus(unwrapped.slots))
          );
        } catch {}
      }
    } catch {
      // Quiet fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleTemper = async (slotId: EquipmentSlotId) => {
    setTemperingSlot(slotId);
    try {
      const res = await fetchWithAuth("/api/economy/temper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId }),
      });
      const raw = await res.json();
      if (!res.ok) {
        toast.error(raw?.error || "Tempering failed.");
        return;
      }
      const result = unwrapApiResponse<any>(raw);
      if (result?.slots) {
        setSlots(result.slots);
        try {
          localStorage.setItem(
            TEMPER_BONUS_STORAGE_KEY,
            JSON.stringify(calculateTemperCombatBonus(result.slots))
          );
        } catch {}
      }
      if (typeof result?.remainingGold === "number") setGold(result.remainingGold);
      if (result?.succeeded) {
        playSFX(SOUNDS.SUCCESS);
        hapticHeavy();
        toast.success(result.message || "Tempering succeeded!");
      } else {
        playSFX(SOUNDS.ERROR);
        hapticMedium();
        toast.message(result?.message || "Item kept safely; forge luck increased.");
      }
      window.dispatchEvent(new Event("character-stats-update"));
    } catch {
      toast.error("Network error at the forge.");
    } finally {
      setTemperingSlot(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-amber-900/40 bg-zinc-950/90 p-5 flex items-center justify-center gap-2 text-xs text-zinc-400">
        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
        Heating the tempering anvil...
      </div>
    );
  }

  if (!slots) return null;

  const combatBonus = calculateTemperCombatBonus(slots);

  return (
    <div className="rounded-2xl border border-amber-800/45 bg-gradient-to-b from-zinc-950 via-zinc-950 to-amber-950/20 p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div>
            <h3 className="text-base font-bold font-serif text-amber-300">
              Blacksmith astral tempering
            </h3>
            <p className="text-xs text-zinc-400">
              Temper slots from +1 to +9 for real Dungeon ATK/DEF boosts and Seal crests. Items never break on miss.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
          {combatBonus.totalLevels > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300 bg-emerald-950/50 border border-emerald-700/40 px-2.5 py-1 rounded-lg">
              Dungeon +{combatBonus.atkPercent}% ATK · +{combatBonus.defPercent}% DEF
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300 bg-amber-950/50 border border-amber-800/40 px-3 py-1 rounded-lg">
            <Coins className="w-3.5 h-3.5" />
            {gold.toLocaleString()}g
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {EQUIPMENT_SLOTS.map((slot) => {
          const st = slots[slot.id] || { level: 0, failedAttempts: 0 };
          const seal = getTemperSealTitle(st.level);
          const next = getNextTemperConfig(st.level, st.failedAttempts);
          const canAfford = next ? gold >= next.config.goldCost : false;

          return (
            <div
              key={slot.id}
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
                st.level >= 9
                  ? "border-amber-400/70 bg-amber-950/30"
                  : st.level >= 6
                    ? "border-purple-500/50 bg-purple-950/20"
                    : st.level >= 3
                      ? "border-sky-500/45 bg-sky-950/20"
                      : "border-zinc-800 bg-zinc-900/75"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                    {SLOT_ICONS[slot.id]}
                    {slot.label}
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-300">
                    +{st.level}
                  </span>
                </div>

                {seal ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-200 bg-amber-600/20 border border-amber-500/35 px-2 py-0.5 rounded">
                    <Crown className="w-2.5 h-2.5" /> {seal}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-zinc-500">
                    Unsealed (Seal of Star at +3)
                  </span>
                )}
              </div>

              {next ? (
                <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span>Next: +{next.config.targetLevel}</span>
                    <span className="text-emerald-300">
                      {Math.round(next.effectiveSuccessRate * 100)}% odds
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!canAfford || temperingSlot !== null}
                    onClick={() => handleTemper(slot.id)}
                    className={`w-full h-8 text-[11px] font-semibold ${
                      canAfford
                        ? "bg-amber-700 hover:bg-amber-600 text-amber-50"
                        : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    }`}
                  >
                    {temperingSlot === slot.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      `Temper (${next.config.goldCost.toLocaleString()}g)`
                    )}
                  </Button>
                </div>
              ) : (
                <div className="pt-2 border-t border-amber-500/30 text-[11px] font-mono text-amber-300 text-center">
                  Maxed (+{MAX_TEMPER_LEVEL})
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
