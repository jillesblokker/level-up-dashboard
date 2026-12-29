'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ATTRIBUTE_META,
  CORE_ATTRIBUTE_IDS,
  MASTERY_CARD_IMAGES,
  MASTERY_CREATURES,
  collectAllMasteryTrophies,
  computeMasteryLevel,
  toRoman,
  type CoreAttributeId,
} from '@/lib/mastery-engine';
import { useMasterySystem } from '@/lib/mastery-service';
import { CollectorCard } from '@/components/achievements/CollectorCard';
import { Progress } from '@/components/ui/progress';
import {
  Award,
  BookOpen,
  Castle,
  Compass,
  Crown,
  Dumbbell,
  ExternalLink,
  Hammer,
  HeartPulse,
  Leaf,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ATTRIBUTE_ICONS: Record<CoreAttributeId, LucideIcon> = {
  might: Dumbbell,
  knowledge: BookOpen,
  honor: Shield,
  castle: Castle,
  craft: Hammer,
  vitality: HeartPulse,
  wellness: Leaf,
  exploration: Compass,
};

export function MasteryTierCrest({
  tier,
  size = 'card',
}: {
  tier: number;
  size?: 'card' | 'inspector';
}) {
  const roman = toRoman(tier);

  const tierStyle =
    tier >= 4
      ? 'from-amber-100 via-yellow-200 to-amber-300 border-amber-100/90 text-zinc-950 shadow-[0_4px_18px_rgba(254,243,199,0.55)]'
      : tier === 3
        ? 'from-amber-300 via-yellow-400 to-amber-500 border-amber-200/90 text-zinc-950 shadow-[0_4px_16px_rgba(251,191,36,0.55)]'
        : tier === 2
          ? 'from-amber-400 via-amber-500 to-amber-600 border-amber-200/80 text-zinc-950 shadow-[0_4px_14px_rgba(245,158,11,0.45)]'
          : 'from-stone-800 via-zinc-900 to-stone-950 border-amber-400/80 text-amber-200 shadow-[0_4px_14px_rgba(0,0,0,0.75)]';

  return (
    <div
      aria-label={`Tier ${roman}`}
      className={cn(
        'relative inline-flex items-center justify-center rounded-full border-2 bg-gradient-to-b font-serif font-extrabold tracking-wider select-none',
        tierStyle,
        size === 'inspector'
          ? 'min-w-[44px] h-11 px-3 text-lg'
          : 'min-w-[32px] sm:min-w-[38px] h-8 sm:h-9 px-2 text-xs sm:text-sm'
      )}
    >
      <span className="leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
        {roman}
      </span>
    </div>
  );
}

interface MasteryTrophyShelfProps {
  flippedCardId?: string | null;
  onToggleFlip?: (id: string) => void;
  onInspect?: (card: {
    title: string;
    imageSrc: string;
    subtitle?: string | undefined;
    topOverlay?: React.ReactNode;
  }) => void;
}

export function MasteryTrophyShelf({
  flippedCardId = null,
  onToggleFlip,
  onInspect,
}: MasteryTrophyShelfProps) {
  const { subStats, loading } = useMasterySystem();
  const trophies = useMemo(() => collectAllMasteryTrophies(subStats), [subStats]);

  const attributeCards = useMemo(() => {
    return CORE_ATTRIBUTE_IDS.map((attrId) => {
      const meta = ATTRIBUTE_META[attrId];
      const attrTrophies = trophies.filter((t) => t.parentAttributeId === attrId);
      const subStatTrophies = attrTrophies.filter((t) => t.kind === 'sub_stat_tier');
      const highestTier = attrTrophies.reduce((max, t) => Math.max(max, t.tier), 0);
      const unlocked = highestTier > 0;

      const activeTracks = subStats.filter((s) => s.parentAttributeId === attrId);
      let bestProgress = 0;
      let bestTrackName: string | undefined;
      for (const track of activeTracks) {
        const pct = computeMasteryLevel(track.currentValue, track.tierTargetValue);
        if (pct >= bestProgress) {
          bestProgress = pct;
          bestTrackName = track.name;
        }
      }

      return {
        attrId,
        label: meta.label,
        creatureName: MASTERY_CREATURES[attrId].name,
        imageSrc: MASTERY_CARD_IMAGES[attrId],
        unlocked,
        highestTier,
        trophies: subStatTrophies.length > 0 ? subStatTrophies : attrTrophies,
        activeTrackCount: activeTracks.length,
        bestProgress,
        bestTrackName,
      };
    });
  }, [subStats, trophies]);

  const unlockedAttributesCount = attributeCards.filter((c) => c.unlocked).length;
  const totalAttributes = CORE_ATTRIBUTE_IDS.length;
  const progressPct = Math.round((unlockedAttributesCount / totalAttributes) * 100);

  if (loading) return null;

  return (
    <div className="mb-16">
      <div className="flex flex-col gap-3 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/25 shadow-inner">
              <Award className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-amber-400 leading-none mb-1 font-serif">
                Mastery tier trophies
              </h2>
              <span className="text-sm text-muted-foreground font-medium">
                Real-world mastery tiers ascended across the 8 attributes
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <Link
              href="/character"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors"
            >
              <span>Open character masteries</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <div className="text-right hidden sm:block">
              <div className="text-lg font-bold text-amber-500 leading-none">
                {unlockedAttributesCount}{' '}
                <span className="text-sm text-muted-foreground font-normal">
                  / {totalAttributes}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Progress
          value={progressPct}
          className="h-2.5 bg-secondary/30"
          indicatorClassName="bg-gradient-to-r from-amber-600 to-amber-400"
        />
      </div>

      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6"
        role="list"
        aria-label="mastery-trophy-cards-grid"
      >
        {attributeCards.map((card, idx) => {
          const Icon = ATTRIBUTE_ICONS[card.attrId];
          const cardId = `mastery-${card.attrId}`;
          const isFlipped = flippedCardId === cardId;
          const tierRoman = card.unlocked ? toRoman(card.highestTier) : 'I';

          const lockedHint =
            card.activeTrackCount > 0 && card.bestTrackName
              ? `Reach 100/100 on "${card.bestTrackName}" and ascend to unlock ${card.creatureName} (Tier I) as a citizen & fighter.`
              : `Create a ${card.label.toLowerCase()} mastery track on your Character page and ascend to Tier I to recruit ${card.creatureName}.`;

          const customBackBody = card.unlocked ? (
            <div className="flex flex-col gap-2 min-h-0">
              <div className="flex items-center justify-between rounded-lg bg-amber-950/35 border border-amber-500/25 px-2.5 py-1.5">
                <span className="text-[10px] font-mono text-amber-300/90">
                  Highest tier
                </span>
                <span className="text-xs font-serif font-bold text-amber-200 inline-flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-400" />
                  Tier {tierRoman}
                </span>
              </div>

              <div className="space-y-1.5 overflow-y-auto max-h-[160px] pr-0.5 custom-scrollbar">
                {card.trophies.map((trophy) => (
                  <div
                    key={trophy.id}
                    className="rounded-lg bg-zinc-900/85 border border-white/5 p-2 space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-serif font-bold text-amber-100 truncate">
                        {trophy.title.replace(/\s*·\s*Tier\s+\d+$/i, '')}
                      </span>
                      <span className="text-[10px] font-serif font-bold text-amber-300 shrink-0">
                        {toRoman(trophy.tier)}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-zinc-300 leading-snug">
                      {trophy.subtitle}
                    </p>
                    <p className="text-[9px] font-mono text-zinc-500">
                      {new Intl.DateTimeFormat(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      }).format(new Date(trophy.completedAt))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : undefined;

          return (
            <CollectorCard
              key={cardId}
              id={cardId}
              title={card.unlocked ? `${card.creatureName} · Tier ${tierRoman}` : `${card.creatureName} (${card.label})`}
              imageSrc={card.imageSrc}
              unlocked={card.unlocked}
              isFlipped={isFlipped}
              accent="amber"
              priority={idx < 4}
              conditionText={
                card.unlocked
                  ? `${card.label} · ${card.trophies.length} ${card.trophies.length === 1 ? 'tier' : 'tiers'} ascended`
                  : `Ascend any ${card.label.toLowerCase()} track to Tier I`
              }
              discoveryHint={lockedHint}
              progressCurrent={!card.unlocked && card.activeTrackCount > 0 ? card.bestProgress : undefined}
              progressTarget={!card.unlocked && card.activeTrackCount > 0 ? 100 : undefined}
              progressLabel={!card.unlocked && card.activeTrackCount > 0 ? 'mastery' : undefined}
              alwaysShowProgress={!card.unlocked && card.activeTrackCount > 0}
              categoryIcon={<Icon className="w-5 h-5 text-zinc-500" />}
              topOverlay={card.unlocked ? <MasteryTierCrest tier={card.highestTier} /> : undefined}
              customBackBody={customBackBody}
              onFlip={() => onToggleFlip?.(cardId)}
              onInspect={
                onInspect
                  ? () =>
                      onInspect({
                        title: `${card.creatureName} · Tier ${tierRoman}`,
                        imageSrc: card.imageSrc,
                        subtitle: `${card.label} mastery · ${card.trophies.length} ${card.trophies.length === 1 ? 'tier' : 'tiers'} ascended`,
                        topOverlay: <MasteryTierCrest tier={card.highestTier} size="inspector" />,
                      })
                  : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
}
