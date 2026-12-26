'use client';

import React, { useState } from 'react';
import {
  PaperdollEquipmentGrid,
  type AnatomyAnchorHighlight,
} from '@/components/character/PaperdollEquipmentGrid';
import {
  ATTRIBUTE_META,
  AttributeMasterySummary,
  CoreAttributeId,
} from '@/lib/mastery-engine';
import {
  Brain,
  Castle,
  ChevronRight,
  Compass,
  Crown,
  Hammer,
  Heart,
  Sparkles,
  Sword,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StrengthStatLite {
  id: string;
  name: string;
  category: string;
  level: number;
  experience: number;
  experienceToNextLevel: number;
  description: string;
}

interface AnatomyNodeConfig {
  id: CoreAttributeId;
  side: 'left' | 'right';
  bodyPart: string;
  x: number;
  y: number;
  icon: LucideIcon;
}

const LEFT_ANATOMY_NODES: AnatomyNodeConfig[] = [
  { id: 'knowledge', side: 'left', bodyPart: 'Head', x: 50, y: 26, icon: Brain },
  { id: 'might', side: 'left', bodyPart: 'Biceps', x: 28, y: 48, icon: Sword },
  { id: 'craft', side: 'left', bodyPart: 'Hands', x: 34, y: 62, icon: Hammer },
  { id: 'exploration', side: 'left', bodyPart: 'Stride', x: 44, y: 84, icon: Compass },
];

const RIGHT_ANATOMY_NODES: AnatomyNodeConfig[] = [
  { id: 'honor', side: 'right', bodyPart: 'Crown', x: 54, y: 16, icon: Crown },
  { id: 'castle', side: 'right', bodyPart: 'Mantle', x: 68, y: 38, icon: Castle },
  { id: 'vitality', side: 'right', bodyPart: 'Heart', x: 52, y: 52, icon: Heart },
  { id: 'wellness', side: 'right', bodyPart: 'Core', x: 52, y: 66, icon: Sparkles },
];

interface LivingKingAnatomyProps {
  avatarImage: string;
  heroName: string;
  strengths: StrengthStatLite[];
  selectedAttributeId: CoreAttributeId | null;
  onSelectAttribute: (id: CoreAttributeId) => void;
  getAttributeSummary: (id: CoreAttributeId) => AttributeMasterySummary;
  onStatsCalculated: (stats: { atk: number; def: number; spd: number; gearScore: number }) => void;
}

export function LivingKingAnatomy({
  avatarImage,
  heroName,
  strengths,
  selectedAttributeId,
  onSelectAttribute,
  getAttributeSummary,
  onStatsCalculated,
}: LivingKingAnatomyProps) {
  const [hoveredNode, setHoveredNode] = useState<AnatomyNodeConfig | null>(null);

  const allNodes = [...LEFT_ANATOMY_NODES, ...RIGHT_ANATOMY_NODES];
  const activeNode =
    hoveredNode ||
    (selectedAttributeId
      ? allNodes.find((n) => n.id === selectedAttributeId) ?? null
      : null);

  const highestMasteryTier = allNodes.reduce((max, n) => {
    const sum = getAttributeSummary(n.id);
    return sum.hasSubStats ? Math.max(max, sum.highestSubStatTier) : max;
  }, 1);

  const anatomyAnchor: AnatomyAnchorHighlight | null = activeNode
    ? {
        x: activeNode.x,
        y: activeNode.y,
        label: ATTRIBUTE_META[activeNode.id].label,
        bodyPart: activeNode.bodyPart,
        side: activeNode.side,
      }
    : null;

  const renderStrengthNode = (node: AnatomyNodeConfig) => {
    const stat = strengths.find(
      (s) => (s.category || '').toLowerCase() === node.id
    );
    const level = stat?.level ?? 1;
    const xp = stat?.experience ?? 0;
    const xpMax = Math.max(1, stat?.experienceToNextLevel ?? 100);
    const xpPct = Math.min(100, Math.round((xp / xpMax) * 100));
    const summary = getAttributeSummary(node.id);
    const meta = ATTRIBUTE_META[node.id];
    const Icon = node.icon;
    const isSelected = selectedAttributeId === node.id;
    const isHovered = hoveredNode?.id === node.id;

    // Subtle visual evolution as Mastery Tier ascends
    const tierBorderClass =
      summary.hasSubStats && summary.combinedTier >= 3
        ? 'border-amber-300/80 shadow-[0_0_18px_rgba(251,191,36,0.28)]'
        : summary.hasSubStats && summary.combinedTier >= 2
          ? 'border-amber-400/70 shadow-[0_0_14px_rgba(245,158,11,0.18)]'
          : 'border-amber-900/40';

    return (
      <button
        key={node.id}
        type="button"
        onMouseEnter={() => setHoveredNode(node)}
        onMouseLeave={() => setHoveredNode((prev) => (prev?.id === node.id ? null : prev))}
        onFocus={() => setHoveredNode(node)}
        onBlur={() => setHoveredNode((prev) => (prev?.id === node.id ? null : prev))}
        onClick={() => onSelectAttribute(node.id)}
        className={cn(
          'w-full text-left p-3 rounded-xl bg-[#111728]/95 border transition-all duration-200 group flex flex-col gap-1.5',
          isSelected || isHovered
            ? 'border-amber-400 bg-[#161e36] shadow-[0_0_20px_rgba(245,158,11,0.22)]'
            : cn(tierBorderClass, 'hover:border-amber-500/70 hover:bg-[#161e36]')
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-slate-950/90 border border-amber-500/35 flex items-center justify-center shrink-0">
              <Icon className={cn('w-3.5 h-3.5', meta.accentClass)} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-bold text-sm text-amber-100 group-hover:text-amber-200 truncate">
                  {meta.label}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-800 text-slate-400 shrink-0">
                  {node.bodyPart}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[11px] font-mono font-bold text-amber-300">
              Lv {level}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-amber-400/70 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

        {/* Combined Mastery or XP bar */}
        {summary.hasSubStats ? (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-emerald-300 font-medium">
                Tier {summary.combinedTier} · {summary.combinedMasteryLevel}/100
              </span>
              <span className="text-slate-500 text-[10px]">
                {summary.subStatCount} {summary.subStatCount === 1 ? 'track' : 'tracks'}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                  meta.barClass
                )}
                style={{ width: `${summary.combinedMasteryLevel}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>{xpPct}% to Lv {level + 1}</span>
              <span className="text-amber-300/75 font-sans">Add mastery</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-500"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="medieval-card p-4 sm:p-6 rounded-2xl shadow-xl space-y-4 w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
        <div>
          <h3 className="font-serif font-bold text-lg text-amber-200">
            Hero strengths and equipment
          </h3>
          <p className="text-xs text-slate-400">
            Tap any strength to inspect or log its 0-100 mastery tracks; tap any gear socket to inspect or swap equipment.
          </p>
        </div>
      </div>

      {/* Desktop 3-column Living Anatomy Layout: 4 Left Strengths | King + Gear | 4 Right Strengths */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_260px] xl:grid-cols-[290px_minmax(0,1fr)_290px] gap-4 items-center">
        {/* Left flank (desktop order 1, mobile order 2) */}
        <div className="order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
          {LEFT_ANATOMY_NODES.map(renderStrengthNode)}
        </div>

        {/* Center King + Equipment Sockets (mobile order 1, desktop order 2) */}
        <div className="order-1 lg:order-2 flex flex-col items-center justify-center min-w-0">
          <PaperdollEquipmentGrid
            avatarImage={avatarImage}
            heroName={heroName}
            onStatsCalculated={onStatsCalculated}
            anatomyAnchor={anatomyAnchor}
            highestMasteryTier={highestMasteryTier}
          />
        </div>

        {/* Right flank (mobile order 3, desktop order 3) */}
        <div className="order-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
          {RIGHT_ANATOMY_NODES.map(renderStrengthNode)}
        </div>
      </div>
    </div>
  );
}
