'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Brain,
  Castle,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Footprints,
  Gem,
  Hammer,
  Heart,
  PawPrint,
  Pencil,
  Shield,
  Shirt,
  Sparkles,
  Sword,
  ArrowRightLeft,
  Flame,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getHeroEquipment,
  unequipItemFromHero,
  HERO_EQUIPMENT_EVENT,
  type HeroEquipmentSlot,
} from '@/lib/hero-equipment';
import {
  type EquippedItem,
  getItemRarityStyles,
} from '@/components/character/PaperdollEquipmentGrid';
import { EquipmentTemperCard } from '@/components/character/EquipmentTemperCard';
import {
  ATTRIBUTE_META,
  type AttributeMasterySummary,
  type CoreAttributeId,
} from '@/lib/mastery-engine';
import type { StrengthStatLite } from '@/components/character/LivingKingAnatomy';
import {
  getActiveGuardianPetId,
  getGuardianStrikerSpec,
} from '@/lib/dragon-hatchery';

interface AttributeRowConfig {
  id: CoreAttributeId;
  bodyPart: string;
  x: number;
  y: number;
  icon: LucideIcon;
}

const ATTRIBUTE_ROWS: AttributeRowConfig[] = [
  { id: 'might', bodyPart: 'Biceps', x: 30, y: 48, icon: Sword },
  { id: 'knowledge', bodyPart: 'Head', x: 50, y: 24, icon: Brain },
  { id: 'honor', bodyPart: 'Crown', x: 52, y: 14, icon: Crown },
  { id: 'castle', bodyPart: 'Mantle', x: 66, y: 38, icon: Castle },
  { id: 'craft', bodyPart: 'Hands', x: 34, y: 62, icon: Hammer },
  { id: 'vitality', bodyPart: 'Heart', x: 52, y: 50, icon: Heart },
  { id: 'wellness', bodyPart: 'Core', x: 52, y: 64, icon: Sparkles },
  { id: 'exploration', bodyPart: 'Stride', x: 46, y: 84, icon: Compass },
];

const PET_IMAGES: Record<string, string> = {
  'ember-drake': '/images/creatures/EmberDrake.webp',
  'sage-owl': '/images/creatures/SageOwl.webp',
  'spirit-sprite': '/images/creatures/SpiritSprite.webp',
  'grove-fox': '/images/creatures/GroveFox.webp',
};

interface GearSlotDef {
  slot: HeroEquipmentSlot;
  label: string;
  icon: LucideIcon;
}

const LEFT_SLOTS: GearSlotDef[] = [
  { slot: 'weapon', label: 'Weapon', icon: Sword },
  { slot: 'offhand', label: 'Shield', icon: Shield },
  { slot: 'armor', label: 'Armor', icon: Shirt },
  { slot: 'footwear', label: 'Footwear', icon: Footprints },
];

const RIGHT_GEAR_SLOTS: GearSlotDef[] = [
  { slot: 'robe', label: 'Robe', icon: Sparkles },
  { slot: 'mount', label: 'Mount', icon: Compass },
  { slot: 'relic', label: 'Artifact', icon: Gem },
];

const MOTTO_STORAGE_KEY = 'thrivehaven_hero_motto_v1';

interface SovereignHeroSheetProps {
  avatarImage: string;
  heroName: string;
  heroTitle: string;
  playerLevel: number;
  levelProgressPct?: number | undefined;
  expInCurrentLevel?: number | undefined;
  expForCurrentLevel?: number | undefined;
  ascensionLevel?: number | undefined;
  prestigeLabel?: string | undefined;
  strengths: StrengthStatLite[];
  selectedAttributeId: CoreAttributeId | null;
  onSelectAttribute: (id: CoreAttributeId) => void;
  getAttributeSummary: (id: CoreAttributeId) => AttributeMasterySummary;
  onStatsCalculated: (stats: {
    atk: number;
    def: number;
    spd: number;
    gearScore: number;
  }) => void;
  onOpenPetsTab: () => void;
}

function FramedGearCard({
  label,
  icon: Icon,
  item,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  item: EquippedItem | null;
  onClick: () => void;
}) {
  const rarityStyle = item ? getItemRarityStyles(item.rarity) : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative w-full text-left rounded-xl p-2.5 sm:p-3 transition-all duration-200 flex items-center gap-3',
        'bg-gradient-to-b from-[#151310] via-[#100e0c] to-[#0b0a09] border border-amber-800/40 hover:border-amber-500/70',
        'shadow-[inset_0_0_0_1px_rgba(217,119,6,0.08),0_6px_18px_rgba(0,0,0,0.55)] hover:shadow-[0_0_20px_rgba(217,119,6,0.16)]'
      )}
    >
      {/* Framed Item Artwork Square */}
      <div
        className={cn(
          'relative w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-lg border shrink-0 overflow-hidden flex items-center justify-center bg-[#090807]',
          item ? rarityStyle?.border : 'border-stone-800'
        )}
      >
        {item ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="72px"
            className="object-contain p-1.5 group-hover:scale-105 transition-transform duration-200"
            unoptimized
          />
        ) : (
          <Icon className="w-6 h-6 text-stone-700" />
        )}
      </div>

      {/* Right Details Column */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-sans text-stone-400">
          <Icon className="w-3.5 h-3.5 text-amber-500/80 shrink-0" />
          <span className="truncate">{label}</span>
        </div>

        <div className="text-sm font-serif font-semibold text-stone-100 group-hover:text-amber-200 transition-colors truncate">
          {item ? item.name : 'Empty slot'}
        </div>

        <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono">
          {item ? (
            <>
              {item.stats.atk ? (
                <span className="text-amber-300">+{item.stats.atk} ATK</span>
              ) : null}
              {item.stats.def ? (
                <span className="text-sky-300">+{item.stats.def} DEF</span>
              ) : null}
              {item.stats.spd ? (
                <span className="text-emerald-300">+{item.stats.spd} SPD</span>
              ) : null}
            </>
          ) : (
            <span className="text-stone-500 font-sans">Tap to equip</span>
          )}
        </div>
      </div>
    </button>
  );
}

export function SovereignHeroSheet({
  avatarImage,
  heroName,
  heroTitle,
  playerLevel,
  levelProgressPct = 0,
  expInCurrentLevel = 0,
  expForCurrentLevel = 100,
  ascensionLevel = 0,
  prestigeLabel,
  strengths,
  selectedAttributeId,
  onSelectAttribute,
  getAttributeSummary,
  onStatsCalculated,
  onOpenPetsTab,
}: SovereignHeroSheetProps) {
  const [equipment, setEquipment] =
    useState<Record<HeroEquipmentSlot, EquippedItem | null>>(getHeroEquipment);
  const [selectedItem, setSelectedItem] = useState<EquippedItem | null>(null);
  const [temperModalOpen, setTemperModalOpen] = useState(false);
  const [hoveredAttr, setHoveredAttr] = useState<AttributeRowConfig | null>(null);
  const [progressSlide, setProgressSlide] = useState<'level' | 'ascension'>('level');
  const [motto, setMotto] = useState<string>('Grow with persistency.');
  const [editingMotto, setEditingMotto] = useState(false);
  const [draftMotto, setDraftMotto] = useState('Grow with persistency.');
  const [activePet, setActivePet] = useState(() =>
    getGuardianStrikerSpec(getActiveGuardianPetId())
  );

  useEffect(() => {
    setEquipment(getHeroEquipment());
    setActivePet(getGuardianStrikerSpec(getActiveGuardianPetId()));

    try {
      const savedMotto = localStorage.getItem(MOTTO_STORAGE_KEY);
      if (savedMotto && savedMotto.trim()) {
        setMotto(savedMotto.trim());
        setDraftMotto(savedMotto.trim());
      }
    } catch {
      // ignore
    }

    const handleSync = (e?: any) => {
      if (e?.detail) {
        setEquipment(e.detail);
      } else {
        setEquipment(getHeroEquipment());
      }
    };

    window.addEventListener(HERO_EQUIPMENT_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(HERO_EQUIPMENT_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const totalAtk = Object.values(equipment).reduce(
    (acc, item) => acc + (item?.stats.atk || 0),
    0
  );
  const totalDef = Object.values(equipment).reduce(
    (acc, item) => acc + (item?.stats.def || 0),
    0
  );
  const totalSpd = Object.values(equipment).reduce(
    (acc, item) => acc + (item?.stats.spd || 0),
    0
  );
  const gearScore = Math.round(totalAtk * 2 + totalDef * 1.5 + totalSpd * 3);

  useEffect(() => {
    onStatsCalculated({ atk: totalAtk, def: totalDef, spd: totalSpd, gearScore });
  }, [totalAtk, totalDef, totalSpd, gearScore, onStatsCalculated]);

  const openBag = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('open-inventory-bag', {
          detail: { tab: 'stored', filter: 'equipment' },
        })
      );
    }
    setSelectedItem(null);
  };

  const activeAnchor =
    hoveredAttr ||
    (selectedAttributeId
      ? ATTRIBUTE_ROWS.find((n) => n.id === selectedAttributeId) || null
      : null);

  const getStrengthLevel = (id: CoreAttributeId): number => {
    const found = strengths.find(
      (s) => (s.category?.toLowerCase() || s.name?.toLowerCase()) === id
    );
    return found?.level ?? 1;
  };

  const handleSaveMotto = () => {
    const cleaned = draftMotto.trim() || 'Grow with persistency.';
    setMotto(cleaned);
    setDraftMotto(cleaned);
    setEditingMotto(false);
    try {
      localStorage.setItem(MOTTO_STORAGE_KEY, cleaned);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Outer Ornate 3-Panel Gothic Sheet */}
      <div className="rounded-2xl border-2 border-amber-900/50 bg-[#0a0908] p-3 sm:p-4 shadow-[0_20px_60px_rgba(0,0,0,0.75)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* LEFT COLUMN: 4 Combat Gear Slots (Weapon, Shield, Armor, Footwear) */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 content-between">
            {LEFT_SLOTS.map((cfg) => {
              const item = equipment[cfg.slot] || null;
              return (
                <FramedGearCard
                  key={cfg.slot}
                  label={cfg.label}
                  icon={cfg.icon}
                  item={item}
                  onClick={() => (item ? setSelectedItem(item) : openBag())}
                />
              );
            })}
          </div>

          {/* CENTER GRAND PANEL: Shield Level + Hero Name + Full Portrait + 8 Attributes + Motto */}
          <div className="lg:col-span-6 order-first lg:order-none rounded-2xl border border-amber-700/50 bg-gradient-to-b from-[#171411] via-[#100e0c] to-[#0a0908] p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-[inset_0_0_0_1px_rgba(245,158,11,0.12)] relative overflow-hidden">
            {/* Subtle top torchlight glow */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-35"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(217,119,6,0.28), transparent 72%)',
              }}
            />

            {/* Top Sovereign Crest Bar */}
            <div className="relative z-10 flex items-center justify-between gap-3 pb-3 border-b border-amber-900/35">
              {/* Shield-shaped Level Crest */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-14 rounded-t-md rounded-b-2xl bg-gradient-to-b from-[#231d16] to-[#110e0b] border-2 border-amber-500/70 flex flex-col items-center justify-center shadow-lg shrink-0">
                  <span className="text-[9px] font-sans text-amber-300/90 leading-none">
                    Level
                  </span>
                  <span className="text-xl font-serif font-bold text-amber-100 leading-tight">
                    {playerLevel}
                  </span>
                </div>

                <div className="min-w-0">
                  <h2 className="text-lg sm:text-2xl font-serif font-bold text-amber-100 tracking-wide truncate">
                    {heroName}
                  </h2>
                  <div className="flex items-center gap-2 flex-wrap text-xs text-stone-400">
                    <span className="font-serif text-amber-300/90 truncate">
                      {heroTitle}
                    </span>
                    {prestigeLabel && (
                      <>
                        <span className="text-stone-600">·</span>
                        <span className="font-mono text-amber-200">{prestigeLabel}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openBag}
                  className="h-8 px-3 text-xs rounded-lg"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Bag</span>
                </Button>
                <span className="text-[11px] font-mono text-stone-400">
                  ATK {totalAtk} · DEF {totalDef}
                </span>
              </div>
            </div>

            {/* Inner Split Stage: Full-Height Portrait (Left) + 8 Core Attributes & Motto (Right) */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch flex-1">
              {/* Full-Height Hero Portrait */}
              <div className="sm:col-span-6 relative rounded-xl border border-stone-800/90 bg-[radial-gradient(ellipse_at_center,#231c15_0%,#0c0a09_78%)] min-h-[290px] sm:min-h-[360px] flex items-center justify-center overflow-hidden">
                <Image
                  src={avatarImage}
                  alt={heroName}
                  fill
                  sizes="(max-width: 768px) 90vw, 320px"
                  className="object-contain p-3 drop-shadow-[0_12px_28px_rgba(0,0,0,0.85)]"
                  unoptimized
                />

                {/* Subtle Body-Part Anchor Pin only (no floating text labels) */}
                {activeAnchor && (
                  <span
                    style={{
                      left: `${activeAnchor.x}%`,
                      top: `${activeAnchor.y}%`,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center"
                  >
                    <span className="absolute w-6 h-6 rounded-full bg-amber-400/35 animate-ping" />
                    <span className="relative w-2.5 h-2.5 rounded-full bg-amber-300 border border-white shadow-[0_0_12px_rgba(251,191,36,0.95)]" />
                  </span>
                )}
              </div>

              {/* Stacked 8 Core Attributes (bold tier number + clean progress bar) + Quiet Personal Motto */}
              <div className="sm:col-span-6 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  {ATTRIBUTE_ROWS.map((row) => {
                    const Icon = row.icon;
                    const lvl = getStrengthLevel(row.id);
                    const summary = getAttributeSummary(row.id);
                    const isSelected = selectedAttributeId === row.id;
                    const pct = summary.hasSubStats ? summary.combinedMasteryLevel : 0;

                    return (
                      <button
                        key={row.id}
                        type="button"
                        onMouseEnter={() => setHoveredAttr(row)}
                        onMouseLeave={() => setHoveredAttr(null)}
                        onClick={() => onSelectAttribute(row.id)}
                        className={cn(
                          'w-full flex flex-col gap-1 px-2.5 py-1.5 rounded-lg border text-left transition-all',
                          isSelected
                            ? 'bg-amber-950/45 border-amber-400/70 text-amber-100'
                            : 'bg-transparent border-transparent hover:bg-stone-900/70 hover:border-amber-800/40 text-stone-200'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-6 h-6 rounded-md bg-stone-900/90 border border-amber-700/35 flex items-center justify-center text-amber-400 shrink-0">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs sm:text-sm font-serif font-medium truncate">
                              {ATTRIBUTE_META[row.id].label}
                            </span>
                            {summary.hasSubStats && (
                              <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                                {summary.combinedTier}
                              </span>
                            )}
                          </div>

                          <span className="text-xs sm:text-sm font-serif font-bold text-amber-200 tabular-nums shrink-0">
                            Lv {lvl}
                          </span>
                        </div>

                        {summary.hasSubStats && (
                          <div className="w-full h-1.5 rounded-full bg-stone-900 overflow-hidden border border-stone-800/80">
                            <div
                              className="h-full rounded-full bg-amber-500 transition-all duration-300"
                              style={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Compact Carousel: Level Progression <-> Ascension Progress */}
                <div className="rounded-xl bg-stone-950/85 border border-amber-900/35 px-3 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-label="Previous progression track"
                      onClick={() =>
                        setProgressSlide((s) => (s === 'level' ? 'ascension' : 'level'))
                      }
                      className="w-6 h-6 rounded-md border border-stone-800 hover:border-amber-500/50 text-stone-400 hover:text-amber-200 flex items-center justify-center transition-colors shrink-0"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex-1 min-w-0 flex items-center justify-between gap-2 text-xs">
                      <span className="font-serif text-stone-300 truncate">
                        {progressSlide === 'level'
                          ? 'Level progression'
                          : ascensionLevel > 0
                            ? `Ascension ${ascensionLevel}`
                            : 'Ascension (Lv 50)'}
                      </span>
                      <span className="font-mono font-bold text-amber-300 shrink-0">
                        {progressSlide === 'level'
                          ? `${expInCurrentLevel.toLocaleString()} / ${expForCurrentLevel.toLocaleString()} XP`
                          : `${Math.min(100, Math.round((playerLevel / 50) * 100))}%`}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label="Next progression track"
                      onClick={() =>
                        setProgressSlide((s) => (s === 'level' ? 'ascension' : 'level'))
                      }
                      className="w-6 h-6 rounded-md border border-stone-800 hover:border-amber-500/50 text-stone-400 hover:text-amber-200 flex items-center justify-center transition-colors shrink-0"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-stone-900 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300"
                      style={{
                        width: `${
                          progressSlide === 'level'
                            ? Math.min(100, Math.max(0, levelProgressPct))
                            : Math.min(100, Math.max(0, Math.round((playerLevel / 50) * 100)))
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* Quiet Italic Personal Motto */}
                <div className="pt-2 border-t border-stone-800/80 text-center">
                  {editingMotto ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        maxLength={60}
                        value={draftMotto}
                        onChange={(e) => setDraftMotto(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveMotto();
                          if (e.key === 'Escape') setEditingMotto(false);
                        }}
                        className="flex-1 bg-stone-950 border border-amber-500/50 rounded-md px-2 py-1 text-xs text-stone-100 focus:outline-none"
                        autoFocus
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="default"
                        onClick={handleSaveMotto}
                        className="h-7 px-2.5 text-xs"
                      >
                        Save
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingMotto(true)}
                      className="group inline-flex items-center gap-1.5 text-xs font-serif italic text-stone-400 hover:text-amber-200 transition-colors"
                    >
                      <span>&ldquo;{motto}&rdquo;</span>
                      <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-80 transition-opacity" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: 3 Royal Kit Slots (Robe, Mount, Artifact) + 4th Guardian Pet Slot */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 content-between">
            {RIGHT_GEAR_SLOTS.map((cfg) => {
              const item = equipment[cfg.slot] || null;
              return (
                <FramedGearCard
                  key={cfg.slot}
                  label={cfg.label}
                  icon={cfg.icon}
                  item={item}
                  onClick={() => (item ? setSelectedItem(item) : openBag())}
                />
              );
            })}

            {/* 4th Right Slot: Active Guardian Pet Companion */}
            <button
              type="button"
              onClick={onOpenPetsTab}
              className="group relative w-full text-left rounded-xl p-2.5 sm:p-3 transition-all duration-200 flex items-center gap-3 bg-gradient-to-b from-[#151310] via-[#100e0c] to-[#0b0a09] border border-amber-800/40 hover:border-amber-500/70 shadow-[inset_0_0_0_1px_rgba(217,119,6,0.08),0_6px_18px_rgba(0,0,0,0.55)]"
            >
              <div className="relative w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-lg border border-amber-500/45 shrink-0 overflow-hidden flex items-center justify-center bg-[#090807]">
                <Image
                  src={PET_IMAGES[activePet.id] || '/images/creatures/EmberDrake.webp'}
                  alt={activePet.name}
                  fill
                  sizes="72px"
                  className="object-contain p-1.5 group-hover:scale-105 transition-transform duration-200"
                  unoptimized
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-sans text-stone-400">
                  <PawPrint className="w-3.5 h-3.5 text-amber-500/80 shrink-0" />
                  <span>Guardian pet</span>
                </div>
                <div className="text-sm font-serif font-semibold text-stone-100 group-hover:text-amber-200 transition-colors truncate">
                  {activePet.name}
                </div>
                <div className="text-[11px] font-mono text-amber-300 truncate">
                  {activePet.skillName}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Equipment Inspection, Swap & Temper Dialog */}
      <Dialog
        open={!!selectedItem}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedItem(null);
            setTemperModalOpen(false);
          }
        }}
      >
        {selectedItem && (
          <DialogContent className="bg-zinc-950 border-amber-700/50 text-stone-100 max-w-md rounded-2xl p-6 space-y-4 max-h-[88dvh] overflow-y-auto">
            <DialogHeader className="space-y-1">
              <div className="text-xs font-mono text-amber-400 capitalize">
                {selectedItem.rarity} {selectedItem.slot}
              </div>
              <DialogTitle className="font-serif text-xl text-amber-200">
                {selectedItem.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-stone-400">
                {selectedItem.description}
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-stone-950 border border-stone-800">
              <div className="relative w-20 h-20 rounded-xl border border-amber-500/40 bg-black shrink-0 overflow-hidden">
                <Image
                  src={selectedItem.image}
                  alt={selectedItem.name}
                  fill
                  className="object-contain p-2"
                  unoptimized
                />
              </div>
              <div className="space-y-1 text-xs font-mono">
                {selectedItem.stats.atk ? (
                  <div className="text-amber-300">+{selectedItem.stats.atk} Attack</div>
                ) : null}
                {selectedItem.stats.def ? (
                  <div className="text-sky-300">+{selectedItem.stats.def} Defense</div>
                ) : null}
                {selectedItem.stats.spd ? (
                  <div className="text-emerald-300">+{selectedItem.stats.spd} Speed</div>
                ) : null}
              </div>
            </div>

            {temperModalOpen && <EquipmentTemperCard />}

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="default"
                onClick={openBag}
                className="w-full sm:flex-1 h-10 rounded-xl"
              >
                Swap in bag
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setTemperModalOpen((v) => !v)}
                className="w-full sm:flex-1 h-10 rounded-xl"
              >
                <Flame className="w-4 h-4" />
                <span>{temperModalOpen ? 'Hide temper' : 'Temper'}</span>
              </Button>
            </div>

            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                unequipItemFromHero(selectedItem.slot);
                setEquipment(getHeroEquipment());
                setSelectedItem(null);
              }}
              className="w-full h-9 text-xs text-stone-400 hover:text-rose-300"
            >
              Unequip item
            </Button>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
