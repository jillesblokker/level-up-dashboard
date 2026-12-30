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
  computeMasteryLevel,
  formatCleanNumber,
  formatSubStatReadout,
  LogProgressInput,
  SubStat,
  VERIFICATION_TYPE_LABELS,
} from '@/lib/mastery-engine';
import { CheckSquare, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubStatLogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subStat: SubStat | null;
  source?: 'manual' | 'quest_prompt' | undefined;
  questId?: string | undefined;
  onRecord: (subStatId: string, input: LogProgressInput) => Promise<void>;
}

export function SubStatLogModal({
  open,
  onOpenChange,
  subStat,
  source = 'manual',
  questId,
  onRecord,
}: SubStatLogModalProps) {
  const isBenchmark = subStat?.trackingMode === 'manual_benchmark';
  const [logMode, setLogMode] = useState<'add' | 'set_peak' | 'set_exact'>('add');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [ruleConfirmed, setRuleConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !subStat) return;
    setError(null);
    setNote('');
    setRuleConfirmed(false);
    if (subStat.trackingMode === 'manual_benchmark') {
      setLogMode('set_peak');
      setAmount(subStat.currentValue > 0 ? String(subStat.currentValue) : '');
    } else {
      setLogMode('add');
      setAmount('1');
    }
  }, [open, subStat]);

  if (!subStat) return null;

  const parsedAmount = Number.parseFloat(amount);
  const previewValue = (() => {
    if (!Number.isFinite(parsedAmount)) return subStat.currentValue;
    if (logMode === 'add') return Math.max(0, subStat.currentValue + parsedAmount);
    if (logMode === 'set_peak') return Math.max(subStat.currentValue, Math.max(0, parsedAmount));
    return Math.max(0, parsedAmount);
  })();
  const previewMastery = computeMasteryLevel(previewValue, subStat.tierTargetValue);

  const needsNote = subStat.verificationType === 'reflection_note';
  const needsRule = subStat.verificationType === 'custom_rule';

  const quickAdds =
    subStat.tierTargetValue >= 500
      ? [10, 25, 60]
      : subStat.tierTargetValue >= 50
        ? [5, 10, 25]
        : [1, 2, 5];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setError('Please enter a valid number of 0 or greater.');
      return;
    }
    if (logMode === 'add' && parsedAmount === 0) {
      setError('Enter an amount greater than 0 to add.');
      return;
    }
    if (needsNote && note.trim().length < 3) {
      setError('Add a short reflection note before recording this progress.');
      return;
    }
    if (needsRule && !ruleConfirmed) {
      setError('Confirm that you met your personal rule before saving.');
      return;
    }

    setSubmitting(true);
    try {
      await onRecord(subStat.id, {
        mode: logMode,
        amount: parsedAmount,
        loadValue: subStat.tierLoadValue,
        note: note.trim() || undefined,
        source,
        questId,
      });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record progress.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950/95 border border-amber-500/40 text-slate-100 max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-amber-200 text-lg">
            {source === 'quest_prompt'
              ? `Log benchmark for ${subStat.name}?`
              : isBenchmark
                ? `Record test: ${subStat.name}`
                : `Log progress: ${subStat.name}`}
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-xs">
            Tier {subStat.currentTier} ({formatSubStatReadout(subStat)}) ·{' '}
            {VERIFICATION_TYPE_LABELS[subStat.verificationType].label}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mode selector */}
          <div className="flex flex-col sm:flex-row gap-2">
            {isBenchmark ? (
              <>
                <button
                  type="button"
                  onClick={() => setLogMode('set_peak')}
                  className={cn(
                    'flex-1 px-3 py-2 rounded-lg border text-xs font-medium transition-colors',
                    logMode === 'set_peak'
                      ? 'bg-amber-950/50 border-amber-400/70 text-amber-100'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  )}
                >
                  Personal best (keeps highest)
                </button>
                <button
                  type="button"
                  onClick={() => setLogMode('set_exact')}
                  className={cn(
                    'flex-1 px-3 py-2 rounded-lg border text-xs font-medium transition-colors',
                    logMode === 'set_exact'
                      ? 'bg-amber-950/50 border-amber-400/70 text-amber-100'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  )}
                >
                  Set exact score
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setLogMode('add');
                    setAmount('1');
                  }}
                  className={cn(
                    'flex-1 px-3 py-2 rounded-lg border text-xs font-medium transition-colors',
                    logMode === 'add'
                      ? 'bg-emerald-950/40 border-emerald-400/70 text-emerald-100'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  )}
                >
                  Add progress
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLogMode('set_exact');
                    setAmount(String(subStat.currentValue));
                  }}
                  className={cn(
                    'flex-1 px-3 py-2 rounded-lg border text-xs font-medium transition-colors',
                    logMode === 'set_exact'
                      ? 'bg-amber-950/50 border-amber-400/70 text-amber-100'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  )}
                >
                  Set exact total
                </button>
              </>
            )}
          </div>

          {/* Numeric input */}
          <div className="space-y-1.5">
            <Label htmlFor="log-amount" className="text-xs text-slate-300">
              {logMode === 'add'
                ? `Amount to add (${subStat.unit})`
                : `Measured result (${subStat.unit})${
                    subStat.tierLoadValue
                      ? ` at ${formatCleanNumber(subStat.tierLoadValue)} ${subStat.tierLoadUnit || 'kg'}`
                      : ''
                  }`}
            </Label>
            <Input
              id="log-amount"
              type="number"
              step="any"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={logMode === 'add' ? '1' : String(subStat.tierTargetValue)}
              className="bg-slate-950/90 border-slate-700 text-slate-100 text-base"
              autoFocus
            />

            {logMode === 'add' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickAdds.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAmount(String(n))}
                    className="text-xs px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500/60 hover:text-amber-200"
                  >
                    +{n} {subStat.unit}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live mastery preview */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-amber-900/40 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Resulting mastery</span>
              <span className="font-mono font-bold text-amber-300">
                {previewMastery}/100
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-300 transition-all duration-300"
                style={{ width: `${previewMastery}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {formatCleanNumber(previewValue)} / {formatCleanNumber(subStat.tierTargetValue)}{' '}
              {subStat.unit}
            </div>
          </div>

          {/* Custom rule verification box */}
          {needsRule && (
            <div className="p-3 rounded-xl bg-amber-950/25 border border-amber-500/35 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Personal rule</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {subStat.customRuleText || 'Complete the test with strict form.'}
              </p>
              <label className="flex items-center gap-2 text-xs text-amber-100 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={ruleConfirmed}
                  onChange={(e) => setRuleConfirmed(e.target.checked)}
                  className="rounded border-amber-500/50 bg-slate-950 accent-amber-500"
                />
                <span>I met my rule for this entry</span>
              </label>
            </div>
          )}

          {/* Reflection / optional note */}
          <div className="space-y-1.5">
            <Label htmlFor="log-note" className="text-xs text-slate-300 flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {needsNote
                  ? 'Reflection note (required)'
                  : 'Test note or takeaway (optional)'}
              </span>
            </Label>
            <Textarea
              id="log-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                needsNote
                  ? 'Write 1-3 key takeaways or what you accomplished...'
                  : 'Optional note about form, weight, or focus...'
              }
              className="bg-slate-950/90 border-slate-700 text-slate-100 min-h-[76px]"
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
              {source === 'quest_prompt' ? 'Skip for now' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white"
            >
              <CheckSquare className="w-4 h-4 mr-1.5" />
              Save entry
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
