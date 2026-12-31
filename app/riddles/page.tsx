"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiddleChallenge } from "@/components/riddle-challenge";
import { HeaderSection } from "@/components/HeaderSection";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Award, ArrowLeft, CheckCircle2, Flame, Sparkles } from "lucide-react";
import { TEXT_CONTENT } from "@/lib/text-content";
import { getLocalDateKey } from "@/lib/castle-service";
import { PageGuide } from "@/components/page-guide";
import { getPageGuideProps } from "@/lib/page-guides-content";

const RIDDLE_TIERS = [
  { key: "novice", threshold: 5, title: TEXT_CONTENT.riddles.titles.novice.title, count: TEXT_CONTENT.riddles.titles.novice.count },
  { key: "solver", threshold: 10, title: TEXT_CONTENT.riddles.titles.solver.title, count: TEXT_CONTENT.riddles.titles.solver.count },
  { key: "master", threshold: 25, title: TEXT_CONTENT.riddles.titles.master.title, count: TEXT_CONTENT.riddles.titles.master.count },
  { key: "sage", threshold: 50, title: TEXT_CONTENT.riddles.titles.sage.title, count: TEXT_CONTENT.riddles.titles.sage.count },
  { key: "sphinx", threshold: 100, title: TEXT_CONTENT.riddles.titles.sphinx.title, count: TEXT_CONTENT.riddles.titles.sphinx.count },
];

export default function RiddlesPage() {
  const [solvedCount, setSolvedCount] = useState(0);
  const [sphinxStreak, setSphinxStreak] = useState(0);
  const [dailyClaimed, setDailyClaimed] = useState(false);

  useEffect(() => {
    const readSolved = () => {
      try {
        const raw = localStorage.getItem("riddle-stats");
        if (raw) {
          const parsed = JSON.parse(raw);
          setSolvedCount(Number(parsed?.totalSolved || parsed?.solved || 0));
        }
        setSphinxStreak(parseInt(localStorage.getItem("sphinx_riddle_streak") || "0", 10) || 0);
        setDailyClaimed(localStorage.getItem("sphinx_daily_riddle_date") === getLocalDateKey());
      } catch {}
    };
    readSolved();
    window.addEventListener("character-stats-update", readSolved);
    return () => window.removeEventListener("character-stats-update", readSolved);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-amber-50 pb-24 pb-safe">
      <HeaderSection
        title={TEXT_CONTENT.riddles.title}
        subtitle="Test your wit against Valoreth's riddles to earn extra experience and scholar titles."
        imageSrc="/images/headers/quests-header.webp"
        defaultBgColor="bg-amber-950"
        shouldRevealImage={true}
        topLeftAction={
          <div className="flex items-center gap-2">
            <Link href="/daily-hub">
              <Button
                variant="outline"
                size="sm"
                className="bg-black/65 hover:bg-black/80 border-amber-500/40 text-amber-200 gap-1.5 backdrop-blur-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                Daily
              </Button>
            </Link>
            <PageGuide {...getPageGuideProps('riddles')} />
          </div>
        }
      />

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <RiddleChallenge />
          </div>

          <div className="space-y-6">
            <Card className="surface-card border-amber-500/35">
              <CardHeader className="border-b border-amber-800/20 pb-3">
                <CardTitle className="text-lg font-serif flex items-center justify-between gap-2 text-amber-200">
                  <span className="flex items-center gap-2">
                    <Flame className="h-5 w-5 text-amber-400" />
                    Daily sphinx trial
                  </span>
                  <span className="text-xs font-mono text-amber-300">
                    {sphinxStreak}d streak
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Daily scroll &amp; virtue bonus</span>
                  <span className={dailyClaimed ? "text-emerald-400 font-semibold" : "text-amber-300 font-semibold"}>
                    {dailyClaimed ? "Claimed today" : "Ready"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Lifetime riddles solved</span>
                  <span className="font-mono text-amber-200">{solvedCount}</span>
                </div>
                <Link href="/castle?room=throne" className="block pt-1">
                  <Button variant="outline" size="sm" className="w-full min-h-[40px] text-xs gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Visit castle</span>
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="medieval-card">
              <CardHeader className="bg-amber-800/10 border-b border-amber-800/20">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg font-serif flex items-center gap-2 text-amber-200">
                    <Award className="h-5 w-5 text-amber-400" />
                    {TEXT_CONTENT.riddles.titles.title}
                  </CardTitle>
                  <Badge variant="outline" className="border-amber-500/40 text-amber-300 font-mono text-xs">
                    {solvedCount} solved
                  </Badge>
                </div>
                <CardDescription>{TEXT_CONTENT.riddles.titles.desc}</CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <ul className="space-y-3">
                  {RIDDLE_TIERS.map((tier) => {
                    const unlocked = solvedCount >= tier.threshold;
                    return (
                      <li key={tier.key} className="flex justify-between items-center text-sm">
                        <span className={`font-serif flex items-center gap-1.5 ${unlocked ? "text-amber-300 font-semibold" : "text-zinc-300"}`}>
                          {unlocked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                          {tier.title}
                        </span>
                        <span className={`text-xs font-mono ${unlocked ? "text-emerald-400" : "text-muted-foreground"}`}>
                          {unlocked ? "Unlocked" : tier.count}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
