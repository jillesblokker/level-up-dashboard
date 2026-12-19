"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ScrollText, Feather, X, ArrowRight, Flame } from "lucide-react";
import { WeeklyScribeNote } from "@/lib/scribe-pattern-note";

interface ScribePatternCardProps {
  note: WeeklyScribeNote;
}

export function ScribePatternCard({ note }: ScribePatternCardProps) {
  const storageKey = `thrivehaven_scribe_dismissed_${note.weekKey}`;
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey) === "true") {
        setDismissed(true);
      }
    } catch {}
  }, [storageKey]);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(storageKey, "true");
    } catch {}
  };

  return (
    <div className="rounded-2xl bg-gradient-to-b from-zinc-950 via-zinc-950/95 to-amber-950/15 border border-amber-900/35 p-5 shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <ScrollText className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-serif text-amber-300">
              Royal scribe&apos;s weekly note
            </h3>
            <p className="text-[11px] text-zinc-400">
              7-day habit pattern mirror
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss weekly note"
          className="text-zinc-500 hover:text-zinc-300 p-1 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3.5 space-y-2.5">
        <p className="text-sm text-zinc-100 font-medium leading-snug">
          {note.headline}
        </p>

        <div className="flex flex-wrap gap-2 text-xs">
          {note.strongestDayName && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 px-2.5 py-1 text-zinc-300">
              <Feather className="w-3.5 h-3.5 text-amber-400" />
              Best day: <strong className="text-zinc-100">{note.strongestDayName}</strong> ({note.strongestDayCount})
            </span>
          )}
          {note.topVirtue && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 px-2.5 py-1 text-zinc-300">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              Leading virtue: <strong className="text-zinc-100">{note.topVirtue}</strong>
            </span>
          )}
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed border-l-2 border-amber-700/50 pl-3">
          {note.coachingTip}
        </p>

        <div className="pt-1 flex items-center justify-end">
          <Link
            href="/quests"
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors"
          >
            Review daily quests
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
