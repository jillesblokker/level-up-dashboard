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
  ATTRIBUTE_META,
  CORE_ATTRIBUTE_IDS,
  CoreAttributeId,
  CreateSubStatInput,
  getDefaultTrackingMode,
  getDefaultUnit,
  getDefaultVerificationType,
  METRIC_TYPE_LABELS,
  MetricType,
  SUB_STAT_PRESETS,
  SubStat,
  SubStatPreset,
  TrackingMode,
  VERIFICATION_TYPE_LABELS,
  VerificationType,
} from '@/lib/mastery-engine';
import { cn } from '@/lib/utils';
import { Sparkles, Trash2 } from 'lucide-react';

interface SubStatFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultAttributeId: CoreAttributeId;
  editingSubStat?: SubStat | null;
  onSave: (input: CreateSubStatInput, editingId?: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function SubStatFormModal({
  open,
  onOpenChange,
  defaultAttributeId,
  editingSubStat,
  onSave,
  onDelete,
}: SubStatFormModalProps) {
  const [parentAttributeId, setParentAttributeId] =
    useState<CoreAttributeId>(defaultAttributeId);
  const [name, setName] = useState('');
  const [metricType, setMetricType] = useState<MetricType>('load_volume');
  const [trackingMode, setTrackingMode] = useState<TrackingMode>('manual_benchmark');
  const [verificationType, setVerificationType] =
    useState<VerificationType>('performance_test');
  const [unit, setUnit] = useState('reps');
  const [tierTargetValue, setTierTargetValue] = useState('100');
  const [tierLoadValue, setTierLoadValue] = useState('10');
  const [tierLoadUnit, setTierLoadUnit] = useState('kg');
  const [customRuleText, setCustomRuleText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingSubStat) {
      setParentAttributeId(editingSubStat.parentAttributeId);
      setName(editingSubStat.name);
      setMetricType(editingSubStat.metricType);
      setTrackingMode(editingSubStat.trackingMode);
      setVerificationType(editingSubStat.verificationType);
      setUnit(editingSubStat.unit);
      setTierTargetValue(String(editingSubStat.tierTargetValue));
      setTierLoadValue(
        editingSubStat.tierLoadValue !== undefined
          ? String(editingSubStat.tierLoadValue)
          : ''
      );
      setTierLoadUnit(editingSubStat.tierLoadUnit || 'kg');
      setCustomRuleText(editingSubStat.customRuleText || '');
    } else {
      setParentAttributeId(defaultAttributeId);
      setName('');
      const defaultMetric: MetricType =
        defaultAttributeId === 'might' ? 'load_volume' : 'cumulative_count';
      setMetricType(defaultMetric);
      setTrackingMode(getDefaultTrackingMode(defaultMetric));
      setVerificationType(getDefaultVerificationType(defaultMetric));
      setUnit(getDefaultUnit(defaultMetric));
      setTierTargetValue(defaultMetric === 'load_volume' ? '100' : '10');
      setTierLoadValue(defaultMetric === 'load_volume' ? '10' : '');
      setTierLoadUnit('kg');
      setCustomRuleText('');
    }
  }, [open, editingSubStat, defaultAttributeId]);

  const applyPreset = (preset: SubStatPreset) => {
    setParentAttributeId(preset.parentAttributeId);
    setName(preset.name);
    setMetricType(preset.metricType);
    setTrackingMode(preset.trackingMode);
    setVerificationType(preset.verificationType);
    setUnit(preset.unit);
    setTierTargetValue(String(preset.tierTargetValue));
    setTierLoadValue(
      preset.tierLoadValue !== undefined ? String(preset.tierLoadValue) : ''
    );
    setTierLoadUnit(preset.tierLoadUnit || 'kg');
    setCustomRuleText(preset.customRuleText || '');
    setError(null);
  };

  const handleMetricTypeChange = (nextMetric: MetricType) => {
    setMetricType(nextMetric);
    if (!editingSubStat) {
      setTrackingMode(getDefaultTrackingMode(nextMetric));
      setVerificationType(getDefaultVerificationType(nextMetric));
      setUnit(getDefaultUnit(nextMetric));
      if (nextMetric === 'load_volume' && !tierLoadValue) {
        setTierLoadValue('10');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedTarget = Number.parseFloat(tierTargetValue);
    if (!name.trim()) {
      setError('Please enter a name for this mastery track.');
      return;
    }
    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setError('Target for 100/100 must be a number greater than 0.');
      return;
    }

    let parsedLoad: number | undefined;
    if (metricType === 'load_volume' && tierLoadValue.trim() !== '') {
      const candidate = Number.parseFloat(tierLoadValue);
      if (!Number.isFinite(candidate) || candidate <= 0) {
        setError('Weight / load must be greater than 0.');
        return;
      }
      parsedLoad = candidate;
    }

    if (verificationType === 'custom_rule' && !customRuleText.trim()) {
      setError('Please describe your personal rule for this verification style.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          parentAttributeId,
          name: name.trim(),
          metricType,
          trackingMode,
          verificationType,
          customRuleText: customRuleText.trim() || undefined,
          unit: unit.trim() || getDefaultUnit(metricType),
          tierTargetValue: parsedTarget,
          tierLoadValue: parsedLoad,
          tierLoadUnit: parsedLoad !== undefined ? tierLoadUnit.trim() || 'kg' : undefined,
        },
        editingSubStat?.id
      );
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save mastery track.');
    } finally {
      setSubmitting(false);
    }
  };

  const matchingPresets = SUB_STAT_PRESETS.filter(
    (p) => p.parentAttributeId === parentAttributeId
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950/95 border border-amber-500/40 text-slate-100 max-w-lg max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-amber-200 text-xl">
            {editingSubStat ? 'Edit mastery goal' : 'Create mastery track'}
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-xs">
            Define what 100/100 means for this tier so you can measure real-world growth.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Quick presets when creating */}
          {!editingSubStat && matchingPresets.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-amber-300/90 font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Quick presets for {ATTRIBUTE_META[parentAttributeId].label}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchingPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-amber-950/50 border border-amber-500/30 text-amber-200 hover:bg-amber-900/60 hover:border-amber-400/60 transition-colors"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Parent attribute */}
          <div className="space-y-1.5">
            <Label htmlFor="substat-attr" className="text-xs text-slate-300">
              Parent attribute
            </Label>
            <select
              id="substat-attr"
              value={parentAttributeId}
              onChange={(e) => setParentAttributeId(e.target.value as CoreAttributeId)}
              className="w-full h-9 rounded-md bg-slate-950/90 border border-slate-700 px-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {CORE_ATTRIBUTE_IDS.map((attrId) => (
                <option key={attrId} value={attrId}>
                  {ATTRIBUTE_META[attrId].label}
                </option>
              ))}
            </select>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="substat-name" className="text-xs text-slate-300">
              Mastery track name
            </Label>
            <Input
              id="substat-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Arm strength, Leg strength, Knowledge books"
              className="bg-slate-950/90 border-slate-700 text-slate-100"
            />
          </div>

          {/* Measurement type */}
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Measurement type</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(Object.keys(METRIC_TYPE_LABELS) as MetricType[]).map((mType) => {
                const selected = metricType === mType;
                return (
                  <button
                    key={mType}
                    type="button"
                    onClick={() => handleMetricTypeChange(mType)}
                    className={cn(
                      'text-left p-2.5 rounded-lg border transition-colors',
                      selected
                        ? 'bg-amber-950/50 border-amber-400/70 text-amber-100'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                    )}
                  >
                    <div className="text-xs font-semibold">
                      {METRIC_TYPE_LABELS[mType].label}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {METRIC_TYPE_LABELS[mType].hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target + Unit (+ optional Load) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="substat-target" className="text-xs text-slate-300">
                Target for 100/100 (Tier {editingSubStat?.currentTier ?? 1})
              </Label>
              <Input
                id="substat-target"
                type="number"
                step="any"
                min="0.01"
                value={tierTargetValue}
                onChange={(e) => setTierTargetValue(e.target.value)}
                placeholder="100"
                className="bg-slate-950/90 border-slate-700 text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="substat-unit" className="text-xs text-slate-300">
                Unit
              </Label>
              <Input
                id="substat-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="reps, books, mins, km"
                className="bg-slate-950/90 border-slate-700 text-slate-100"
              />
            </div>
          </div>

          {metricType === 'load_volume' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="substat-load" className="text-xs text-slate-300">
                  Weight / load
                </Label>
                <Input
                  id="substat-load"
                  type="number"
                  step="any"
                  min="0.1"
                  value={tierLoadValue}
                  onChange={(e) => setTierLoadValue(e.target.value)}
                  placeholder="10"
                  className="bg-slate-950/90 border-slate-700 text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="substat-load-unit" className="text-xs text-slate-300">
                  Load unit
                </Label>
                <Input
                  id="substat-load-unit"
                  value={tierLoadUnit}
                  onChange={(e) => setTierLoadUnit(e.target.value)}
                  placeholder="kg or lbs"
                  className="bg-slate-950/90 border-slate-700 text-slate-100"
                />
              </div>
            </div>
          )}

          {/* Tracking mode */}
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Tracking mode</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTrackingMode('auto')}
                className={cn(
                  'text-left p-2.5 rounded-lg border transition-colors',
                  trackingMode === 'auto'
                    ? 'bg-emerald-950/40 border-emerald-400/70 text-emerald-100'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                )}
              >
                <div className="text-xs font-semibold">Auto-tracked</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Accumulates automatically from linked quests or quick logs.
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTrackingMode('manual_benchmark')}
                className={cn(
                  'text-left p-2.5 rounded-lg border transition-colors',
                  trackingMode === 'manual_benchmark'
                    ? 'bg-amber-950/40 border-amber-400/70 text-amber-100'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                )}
              >
                <div className="text-xs font-semibold">Benchmark / manual</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Updates only when you record a real test result.
                </div>
              </button>
            </div>
          </div>

          {/* Verification style */}
          <div className="space-y-1.5">
            <Label htmlFor="substat-verification" className="text-xs text-slate-300">
              Verification style
            </Label>
            <select
              id="substat-verification"
              value={verificationType}
              onChange={(e) => setVerificationType(e.target.value as VerificationType)}
              className="w-full h-9 rounded-md bg-slate-950/90 border border-slate-700 px-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {(Object.keys(VERIFICATION_TYPE_LABELS) as VerificationType[]).map((vType) => (
                <option key={vType} value={vType}>
                  {VERIFICATION_TYPE_LABELS[vType].label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400">
              {VERIFICATION_TYPE_LABELS[verificationType].hint}
            </p>
          </div>

          {verificationType === 'custom_rule' && (
            <div className="space-y-1.5">
              <Label htmlFor="substat-rule" className="text-xs text-slate-300">
                Personal rule / test criteria
              </Label>
              <Textarea
                id="substat-rule"
                value={customRuleText}
                onChange={(e) => setCustomRuleText(e.target.value)}
                placeholder="e.g. Strict form without resting more than 10 seconds"
                className="bg-slate-950/90 border-slate-700 text-slate-100 min-h-[76px]"
              />
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
              {error}
            </div>
          )}

          <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-2">
            {editingSubStat && onDelete && (
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  setSubmitting(true);
                  try {
                    await onDelete(editingSubStat.id);
                    onOpenChange(false);
                  } finally {
                    setSubmitting(false);
                  }
                }}
                disabled={submitting}
                className="w-full sm:w-auto sm:mr-auto border-red-500/40 text-red-300 hover:bg-red-950/50 hover:text-red-200"
              >
                <Trash2 className="w-4 h-4 mr-1.5" />
                Remove
              </Button>
            )}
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
              className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white"
            >
              {editingSubStat ? 'Save changes' : 'Create mastery track'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
