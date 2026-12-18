"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Users, TrendingUp, BookOpen, LayoutGrid, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HabitGuardian } from "@/components/kingdom/habit-guardian";
import { ActiveTimersLedger } from "@/components/active-timers-ledger";

const WeeklyChallengesCard = dynamic(
  () => import("@/components/weekly-challenges-card").then((mod) => mod.WeeklyChallengesCard),
  { ssr: false }
);
const ChroniclesCard = dynamic(
  () => import("@/components/chronicles-card").then((mod) => mod.ChroniclesCard),
  { ssr: false }
);
const ConsistencyChart = dynamic(
  () => import("@/components/consistency-chart").then((mod) => mod.ConsistencyChart),
  { ssr: false, loading: () => <div className="animate-pulse h-40 bg-zinc-900 rounded-xl border border-zinc-800" /> }
);
const RoyalPotCard = dynamic(
  () => import("@/components/royal-pot-card").then((mod) => mod.RoyalPotCard),
  { ssr: false, loading: () => <div className="animate-pulse h-64 bg-zinc-900/60 rounded-2xl border border-amber-900/30" /> }
);
const RealmCampersCard = dynamic(
  () => import("@/components/realm-campers-card").then((mod) => mod.RealmCampersCard),
  { ssr: false, loading: () => <div className="animate-pulse h-64 bg-zinc-900/60 rounded-2xl border border-amber-900/30" /> }
);

type PulseTab = "allies" | "progress" | "chronicles";

interface RealmPulseSectionProps {
  favoritedQuests: any[];
  weeklyGoldEarned: number;
  currentLevel: number;
}

const VIEW_MODE_KEY = "daily_hub_pulse_expanded";

export function RealmPulseSection({
  favoritedQuests,
  weeklyGoldEarned,
  currentLevel,
}: RealmPulseSectionProps) {
  const [activeTab, setActiveTab] = useState<PulseTab>("allies");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(VIEW_MODE_KEY) === "1") {
        setShowAll(true);
      }
    } catch {}
  }, []);

  const toggleShowAll = () => {
    setShowAll((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(VIEW_MODE_KEY, next ? "1" : "0");
      } catch {}
      return next;
    });
  };

  const tabs: { id: PulseTab; label: string; icon: React.ReactNode }[] = [
    { id: "allies", label: "Allies & royal pot", icon: <Users className="w-3.5 h-3.5" /> },
    { id: "progress", label: "Challenges & timers", icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: "chronicles", label: "Chronicles & guardian", icon: <BookOpen className="w-3.5 h-3.5" /> },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-900/30 bg-zinc-950/85 px-4 py-3">
        <div className="flex items-center gap-1.5 overflow-x-auto mobile-scroll-hide">
          {!showAll ? (
            tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-all shrink-0",
                  activeTab === tab.id
                    ? "bg-amber-600/25 border border-amber-500/50 text-amber-200 shadow-sm"
                    : "bg-zinc-900/70 border border-white/5 text-zinc-400 hover:text-zinc-200"
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))
          ) : (
            <span className="text-xs font-serif font-bold text-amber-300">
              All realm pulse sections expanded
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleShowAll}
          className="text-xs text-zinc-400 hover:text-amber-300 inline-flex items-center gap-1.5 shrink-0 self-end sm:self-center transition-colors"
        >
          {showAll ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Focused morning view</span>
            </>
          ) : (
            <>
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Show all sections</span>
            </>
          )}
        </button>
      </div>

      {(showAll || activeTab === "allies") && (
        <div className="space-y-6">
          <RealmCampersCard />
          <RoyalPotCard />
        </div>
      )}

      {(showAll || activeTab === "progress") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 h-full">
            <WeeklyChallengesCard quests={favoritedQuests} weeklyGoldEarned={weeklyGoldEarned} />
          </div>
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex-1">
              <ConsistencyChart />
            </div>
            <div>
              <ActiveTimersLedger />
            </div>
          </div>
        </div>
      )}

      {(showAll || activeTab === "chronicles") && (
        <div className="space-y-6">
          <ChroniclesCard currentLevel={currentLevel} />
          <HabitGuardian favoritedQuests={favoritedQuests} />
        </div>
      )}
    </section>
  );
}
