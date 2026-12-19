"use client";

import React from "react";
import Link from "next/link";
import { Check, Compass, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ONBOARDING_MILESTONES,
  OnboardingState,
} from "@/lib/onboarding-progression";

interface KingdomAwakeningCardProps {
  state: OnboardingState;
  onUnlockAll: () => void;
}

export function KingdomAwakeningCard({
  state,
  onUnlockAll,
}: KingdomAwakeningCardProps) {
  if (state.isComplete) return null;

  return (
    <div className="rounded-2xl bg-gradient-to-b from-zinc-950 via-zinc-950/95 to-amber-950/15 border border-amber-900/40 p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-serif text-amber-300">
              Kingdom awakening
            </h3>
            <p className="text-xs text-zinc-400">
              {state.nextMilestone
                ? `Complete ${state.habitsToNext} more habit${state.habitsToNext === 1 ? "" : "s"} to unlock ${state.nextMilestone.title.toLowerCase()}.`
                : "Your realm is nearly awake."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-amber-300 bg-amber-950/50 border border-amber-800/40 px-2.5 py-1 rounded-lg">
            {state.totalHabitsCompleted} / 30 habits
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onUnlockAll}
            className="text-xs text-zinc-400 hover:text-amber-200 h-8 px-2.5"
          >
            Unlock all now
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden mb-4">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 transition-[width] duration-500"
          style={{ width: `${Math.max(4, state.progressPercent)}%` }}
        />
      </div>

      {/* 5-step milestone strip */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {ONBOARDING_MILESTONES.map((milestone) => {
          const isUnlocked = state.unlockedIds.includes(milestone.id);
          const isNext = state.nextMilestone?.id === milestone.id;

          return (
            <Link
              key={milestone.id}
              href={isUnlocked ? milestone.href : "/quests"}
              className={`rounded-xl border p-3 transition-colors flex flex-col justify-between gap-2 ${
                isUnlocked
                  ? "bg-amber-950/20 border-amber-700/40 hover:border-amber-500/60"
                  : isNext
                    ? "bg-zinc-900/80 border-amber-500/30"
                    : "bg-zinc-950/60 border-zinc-800/80 opacity-65"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-mono text-amber-300/90">
                  {milestone.dayLabel}
                </span>
                {isUnlocked ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                )}
              </div>
              <div>
                <div className="text-xs font-semibold text-zinc-100 leading-snug">
                  {milestone.title}
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                  {milestone.description}
                </p>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                <span>{milestone.requiredHabits} habits</span>
                {isUnlocked && <ArrowRight className="w-3 h-3 text-amber-400" />}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
