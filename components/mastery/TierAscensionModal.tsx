'use client';

import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  AscendInput,
  formatSubStatReadout,
  SubStat,
  suggestNextTierGoal,
} from '@/lib/mastery-engine';
import { Award, Sparkles, Trophy } from 'lucide-react';

interface TierAscensionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subStat: SubStat | null;
  onAscend: (subStatId: string, input: AscendInput) => Promise<void>;
}

export function TierAscensionModal({
  open,
  onOpenChange,
  subStat,
  onAscend,
}: TierAscensionModalProps) {
  const [nextTargetValue, setNextTargetValue] = useState('');
  const [nextLoadValue, setNextLoadValue] = useState('');
  const [verificationNote, setVerificationNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !subStat) return;
    setError(null);
    setVerificationNote('');
    const suggestion = suggestNextTierGoal(subStat);
    setNextTargetValue(String(suggestion.nextTargetValue));
    setNextLoadValue(
      suggestion.nextLoadValue !== undefined ? String(suggestion.nextLoadValue) : ''
    );
  }, [open, subStat]);

  if (!subStat) return null;

  const nextTier = subStat.currentTier + 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedTarget = Number.parseFloat(nextTargetValue);
    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setError('Next tier target must be greater than 0.');
      return;
    }

    let parsedLoad: number | undefined;
    if (subStat.metricType === 'load_volume' && nextLoadValue.trim() !== '') {
      const candidate = Number.parseFloat(nextLoadValue);
      if (!Number.isFinite(candidate) || candidate <= 0) {
        setError('Next tier load must be greater than 0.');
        return;
      }
      parsedLoad = candidate;
    }

    setSubmitting(true);
    try {
      await onAscend(subStat.id, {
        nextTargetValue: parsedTarget,
        nextLoadValue: parsedLoad,
        verificationNote: verificationNote.trim() || undefined,
      });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not ascend tier.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950/95 border-2 border-amber-400/70 text-slate-100 max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="text-center sm:text-left">
          <div className="mx-auto sm:mx-0 w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center mb-2">
            <Trophy className="w-6 h-6 text-amber-300" />
          </div>
          <DialogTitle className="font-serif text-amber-200 text-xl">
            Ascend {subStat.name} to tier {nextTier}
          </DialogTitle>
          <DialogDescription className="text-slate-300 text-xs leading-relaxed">
            You reached 100/100 in tier {subStat.currentTier} ({formatSubStatReadout(subStat)}).
            Your completed tier badge will be archived in your history and displayed on the
            Achievements page.
          </DialogDescription>
        </DialogHeader>

        <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/35 flex items-center gap-2.5 text-xs text-amber-100">
          <Award className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            Cosmetic trophy unlocked: <strong>{subStat.name} · Tier {subStat.currentTier}</strong>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ascend-target" className="text-xs text-slate-300">
                Tier {nextTier} target ({subStat.unit})
              </Label>
              <Input
                id="ascend-target"
                type="number"
                step="any"
                min="0.01"
                value={nextTargetValue}
                onChange={(e) => setNextTargetValue(e.target.value)}
                className="bg-slate-950/90 border-slate-700 text-slate-100"
              />
            </div>
            {subStat.metricType === 'load_volume' && (
              <div className="space-y-1.5">
                <Label htmlFor="ascend-load" className="text-xs text-slate-300">
                  Tier {nextTier} load ({subStat.tierLoadUnit || 'kg'})
                </Label>
                <Input
                  id="ascend-load"
                  type="number"
                  step="any"
                  min="0.1"
                  value={nextLoadValue}
                  onChange={(e) => setNextLoadValue(e.target.value)}
                  className="bg-slate-950/90 border-slate-700 text-slate-100"
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ascend-note" className="text-xs text-slate-300">
              Milestone note for tier {subStat.currentTier} trophy (optional)
            </Label>
            <Textarea
              id="ascend-note"
              value={verificationNote}
              onChange={(e) => setVerificationNote(e.target.value)}
              placeholder="e.g. Clean form all 100 reps, ready to step up weight"
              className="bg-slate-950/90 border-slate-700 text-slate-100 min-h-[72px]"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
              {error}
            </div>
          )}

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto border-slate-700 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white"
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              Ascend to tier {nextTier}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
