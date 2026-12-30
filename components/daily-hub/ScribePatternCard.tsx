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
    <div className="rounded-2xl bg-gradient-to-b from-zinc-950 via-zinc-950/95 to-amber-950/15 border border-amber-900/35 px-4 py-3.5 sm:px-5 sm:py-4 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <ScrollText className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h3 className="text-sm font-bold font-serif text-amber-300">
                Royal scribe&apos;s note
              </h3>
              {note.strongestDayName && (
                <span className="inline-flex items-center gap-1 text-xs text-zinc-300">
                  <Feather className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Best: <strong className="text-zinc-100">{note.strongestDayName}</strong> ({note.strongestDayCount})
                </span>
              )}
              {note.topVirtue && (
                <span className="inline-flex items-center gap-1 text-xs text-zinc-300">
                  <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  Top: <strong className="text-zinc-100">{note.topVirtue}</strong>
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 leading-snug">
              {note.headline}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 shrink-0">
          <Link
            href="/quests"
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors"
          >
            Quests
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss weekly note"
            className="text-zinc-500 hover:text-zinc-300 p-1 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
