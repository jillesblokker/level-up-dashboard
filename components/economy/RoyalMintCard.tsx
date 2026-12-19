"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Crown, Sparkles, Lock, Coins, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { unwrapApiResponse } from "@/lib/api-response-unwrapper";
import { RoyalMintRelicState, ROYAL_MINT_DRAW_COST } from "@/lib/royal-mint";
import { playSFX, SOUNDS } from "@/lib/sound-manager";
import { hapticHeavy, hapticMedium } from "@/lib/haptics";
import { toast } from "sonner";

interface MintPayload {
  relics: RoyalMintRelicState[];
  ownedCount: number;
  drawCost: number;
  drawOddsPercent: number;
}

export function RoyalMintCard() {
  const [data, setData] = useState<MintPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawing, setDrawing] = useState(false);

  const loadMint = useCallback(async () => {
    try {
      const res = await fetchWithAuth("/api/economy/royal-mint");
      if (!res.ok) return;
      const raw = await res.json();
      const unwrapped = unwrapApiResponse<MintPayload>(raw);
      if (unwrapped) setData(unwrapped);
    } catch {
      // Quiet fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMint();
  }, [loadMint]);

  const handleMintDraw = async () => {
    setDrawing(true);
    try {
      const res = await fetchWithAuth("/api/economy/royal-mint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mint_draw" }),
      });
      const raw = await res.json();
      if (!res.ok) {
        toast.error(raw?.error || "Could not strike at the Royal Mint.");
        return;
      }
      const result = unwrapApiResponse<any>(raw);
      if (result?.won) {
        playSFX(SOUNDS.SUCCESS);
        hapticHeavy();
        toast.success(result.message || "You claimed a numbered Royal Mint relic!");
      } else {
        hapticMedium();
        toast.message(result?.message || "The anvil cooled without a numbered strike.");
      }
      window.dispatchEvent(new Event("character-stats-update"));
      await loadMint();
    } catch {
      toast.error("Network error contacting the Royal Mint.");
    } finally {
      setDrawing(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-amber-900/40 bg-zinc-950/90 p-6 flex items-center justify-center gap-2 text-xs text-zinc-400">
        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
        Loading Royal Mint registry...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="rounded-2xl border border-amber-700/40 bg-gradient-to-b from-zinc-950 via-zinc-950 to-amber-950/20 p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h3 className="text-base font-bold font-serif text-amber-300">
              Royal Mint — numbered editions
            </h3>
            <p className="text-xs text-zinc-400">
              Only 10 exist in the world per relic. Drop at 0.5% from high Dungeon bosses or strike a seal here.
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={handleMintDraw}
          disabled={drawing}
          className="bg-amber-700 hover:bg-amber-600 text-amber-50 text-xs font-semibold shrink-0 flex items-center gap-1.5"
        >
          {drawing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Coins className="w-3.5 h-3.5" />
          )}
          Strike seal ({(data.drawCost || ROYAL_MINT_DRAW_COST).toLocaleString()}g · {data.drawOddsPercent}%)
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {data.relics.map((relic) => {
          const isVaulted = relic.remainingCount === 0;
          const isOwned = relic.ownedSerialByUser !== null;

          return (
            <div
              key={relic.id}
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                isOwned
                  ? "border-amber-400/70 bg-gradient-to-br from-amber-950/40 via-zinc-900 to-zinc-950 shadow-[0_0_18px_rgba(245,158,11,0.18)]"
                  : isVaulted
                    ? "border-zinc-800 bg-zinc-950/70 opacity-70"
                    : "border-amber-900/35 bg-zinc-900/80"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center p-1.5 shrink-0 border ${
                    isOwned
                      ? "bg-amber-950/60 border-amber-400/60"
                      : "bg-zinc-950 border-amber-900/40"
                  }`}
                >
                  <Image
                    src={relic.image}
                    alt={relic.name}
                    width={40}
                    height={40}
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <h4 className="text-xs font-bold font-serif text-zinc-100 truncate">
                      {relic.name}
                    </h4>
                    {isOwned ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-amber-200 bg-amber-600/30 border border-amber-400/50 px-1.5 py-0.5 rounded shrink-0">
                        <Sparkles className="w-2.5 h-2.5" /> #{relic.ownedSerialByUser}/{relic.maxEdition}
                      </span>
                    ) : isVaulted ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-700 px-1.5 py-0.5 rounded shrink-0">
                        <Lock className="w-2.5 h-2.5" /> Vaulted
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-amber-300 bg-amber-950/50 border border-amber-800/40 px-1.5 py-0.5 rounded shrink-0">
                        {relic.claimedCount}/{relic.maxEdition} claimed
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                    {relic.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-zinc-500 border-t border-zinc-800/80 pt-2">
                <span className="truncate">{relic.sourceLabel}</span>
                {relic.claims.length > 0 && (
                  <span className="font-mono text-zinc-400 shrink-0 ml-2">
                    Latest: {relic.claims[relic.claims.length - 1]!.ownerName}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
