'use client'

import React, { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Award, Crown, Calendar, Sparkles, BookOpen } from 'lucide-react'
import { getUserPreference } from '@/lib/user-preferences-manager'
import { unwrapApiResponse } from '@/lib/api-response-unwrapper'

interface SeasonArchivalModalProps {
  isOpen: boolean
  onClose: () => void
}

interface ArchivedChampionRecord {
  year: string
  house: string
  winner: string
  habitsCompleted: number
  title: string
}

export function SeasonArchivalModal({ isOpen, onClose }: SeasonArchivalModalProps) {
  const [archivedChampions, setArchivedChampions] = useState<ArchivedChampionRecord[]>([])
  const [leadingVirtue, setLeadingVirtue] = useState<string>('None yet')
  const [weeklyHabits, setWeeklyHabits] = useState<number>(0)

  useEffect(() => {
    if (!isOpen) return;
    getUserPreference('hall_of_champions_archive')
      .then((pref) => {
        if (Array.isArray(pref)) {
          setArchivedChampions(pref as ArchivedChampionRecord[]);
        }
      })
      .catch(() => {});

    fetch('/api/chronicle/insights')
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        if (!raw) return;
        const data = unwrapApiResponse<{ topCategory?: string; totalCompletions?: number }>(raw);
        if (data?.topCategory) setLeadingVirtue(data.topCategory);
        if (typeof data?.totalCompletions === 'number') setWeeklyHabits(data.totalCompletions);
      })
      .catch(() => {});
  }, [isOpen]);

  const currentYear = new Date().getFullYear();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xl bg-zinc-950 border border-amber-900/50 text-white rounded-2xl p-6 shadow-2xl max-h-[88dvh] overflow-y-auto custom-scrollbar">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-400">
              <Crown className="w-6 h-6" />
              <DialogTitle className="text-xl font-bold tracking-wide text-amber-100">
                Season champions &amp; chronicle archival
              </DialogTitle>
            </div>
            <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-950/30 text-xs">
              Annual hall of fame
            </Badge>
          </div>
          <DialogDescription className="text-zinc-400 text-xs mt-1">
            At the start of each new season, standings reset to 0, past champions are permanently archived in the chronicle, and players earn legacy title badges.
          </DialogDescription>
        </DialogHeader>

        <div className="my-4 space-y-4">
          {/* Current Season Hero Banner */}
          <div className="rounded-xl border border-amber-500/40 p-4 bg-gradient-to-r from-amber-950/60 via-zinc-900 to-zinc-950 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-100 flex items-center gap-1.5">
                  {currentYear} active season <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                </h4>
                <p className="text-xs text-amber-400 font-medium">
                  {weeklyHabits > 0
                    ? `House of ${leadingVirtue} leading this week (${weeklyHabits} habits logged)`
                    : 'Complete habits to claim the lead for your house'}
                </p>
              </div>
            </div>
            <Badge className="bg-amber-600 text-white font-bold text-[10px]">
              Active season
            </Badge>
          </div>

          {/* Past Champions List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-400" /> Chronicle archived champions
            </h4>

            {archivedChampions.length > 0 ? (
              <div className="space-y-2">
                {archivedChampions.map((champ, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-950/40 via-zinc-950 to-purple-950/40 p-3.5 flex items-center justify-between text-xs transition-all hover:border-amber-400 shadow-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center font-bold text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.5)]">
                        👑
                        <span className="absolute -bottom-1 text-[8px] font-extrabold uppercase bg-amber-950 text-amber-300 px-1 rounded border border-amber-500/40 font-mono">
                          #{idx + 1}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-zinc-100 font-serif">{champ.winner}</span>
                          <Badge variant="outline" className="text-[9px] border-amber-500/40 text-amber-300 bg-amber-950/40 font-mono">
                            {champ.house}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-amber-400 font-mono mt-0.5">{champ.title}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-zinc-400 flex items-center gap-1 justify-end font-mono">
                        <Calendar className="w-3 h-3 text-amber-400" /> {champ.year}
                      </span>
                      <span className="font-mono text-xs text-emerald-400 font-bold">{(champ.habitsCompleted || 0).toLocaleString()} habits</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400">
                No past seasons have been archived yet. Season champions are automatically recorded here at the end of the active season.
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-zinc-900">
          <Button variant="ghost" onClick={onClose} className="text-xs text-zinc-400 hover:text-white">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
