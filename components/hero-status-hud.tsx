'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import {
  Brain,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  FlaskConical,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getCharacterStats } from '@/lib/character-stats-service';
import {
  calculateExperienceForLevel,
  calculateLevelFromExperience,
  calculateLevelProgress,
} from '@/types/character';
import { getUserPreference } from '@/lib/user-preferences-manager';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { getLocalDateKey, loadCastleState, ROYAL_DECREES } from '@/lib/castle-service';
import { getCurrentTitle } from '@/lib/title-manager';

export interface ActiveHeroBuff {
  id: string;
  label: string;
  detail: string;
  kind: 'potion' | 'alchemy' | 'decree';
}

export interface HeroHudState {
  level: number;
  gold: number;
  focusPoints: number;
  expInLevel: number;
  expForNext: number;
  progressPct: number;
  buffs: ActiveHeroBuff[];
}

function formatRemainingTime(expiresAtMs: number, nowMs: number): string {
  const diffMin = Math.max(1, Math.round((expiresAtMs - nowMs) / 60_000));
  if (diffMin < 60) return `${diffMin}m left`;
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return mins > 0 ? `${hours}h ${mins}m left` : `${hours}h left`;
}

function computeXpBreakdown(totalExp: number) {
  const level = calculateLevelFromExperience(totalExp);
  let previousLevelsExp = 0;
  for (let i = 1; i < level; i++) {
    previousLevelsExp += calculateExperienceForLevel(i);
  }
  const expForNext = calculateExperienceForLevel(level);
  const expInLevel = Math.max(0, totalExp - previousLevelsExp);
  const progressPct = calculateLevelProgress(totalExp);
  return { level, expInLevel, expForNext, progressPct };
}

export function useHeroHudData(refreshTrigger?: boolean): HeroHudState {
  const { isSignedIn } = useUser();
  const [state, setState] = useState<HeroHudState>({
    level: 1,
    gold: 0,
    focusPoints: 0,
    expInLevel: 0,
    expForNext: 100,
    progressPct: 0,
    buffs: [],
  });

  const refreshStats = useCallback(() => {
    try {
      const stats = getCharacterStats();
      const xp = computeXpBreakdown(stats.experience || 0);
      setState((prev) => ({
        ...prev,
        level: xp.level,
        gold: stats.gold || 0,
        focusPoints: stats.focus_points || 0,
        expInLevel: xp.expInLevel,
        expForNext: xp.expForNext,
        progressPct: xp.progressPct,
      }));
    } catch {
      // ignore client init errors
    }
  }, []);

  const refreshBuffs = useCallback(async () => {
    if (!isSignedIn) return;
    const now = Date.now();
    const collected: ActiveHeroBuff[] = [];

    // 1. Alchemy buffs
    try {
      const prefs = (await getUserPreference('active_alchemy_buffs')) as Record<string, any> | null;
      if (prefs) {
        if (prefs['forgeLuckCharges'] > 0) {
          collected.push({
            id: 'alchemy-forge-luck',
            label: 'Forge luck',
            detail: `${prefs['forgeLuckCharges']} ${prefs['forgeLuckCharges'] === 1 ? 'charge' : 'charges'}`,
            kind: 'alchemy',
          });
        }
        if (prefs['combatProtectionCharges'] > 0) {
          collected.push({
            id: 'alchemy-combat-ward',
            label: 'Combat ward',
            detail: `${prefs['combatProtectionCharges']} ${prefs['combatProtectionCharges'] === 1 ? 'charge' : 'charges'}`,
            kind: 'alchemy',
          });
        }
        if (prefs['doubleHarvestUntil']) {
          const exp = new Date(prefs['doubleHarvestUntil']).getTime();
          if (exp > now) {
            collected.push({
              id: 'alchemy-double-harvest',
              label: 'Double harvest',
              detail: formatRemainingTime(exp, now),
              kind: 'alchemy',
            });
          }
        }
        if (prefs['spellExpiresAt']) {
          const exp = new Date(prefs['spellExpiresAt']).getTime();
          if (exp > now) {
            collected.push({
              id: 'alchemy-spell',
              label: 'Arcane surge',
              detail: formatRemainingTime(exp, now),
              kind: 'alchemy',
            });
          }
        }
      }
    } catch {
      // ignore
    }

    // 2. Active timed modifiers / potions
    try {
      const modRes = await fetchWithAuth('/api/active-modifiers');
      if (modRes.ok) {
        const modData = await modRes.json();
        const mods: any[] = modData.modifiers || [];
        for (const m of mods) {
          const exp = new Date(m.expires_at).getTime();
          if (exp > now) {
            const rawName = String(m.name || m.modifier_type || 'Active boost');
            const label = rawName.charAt(0).toUpperCase() + rawName.slice(1).toLowerCase();
            collected.push({
              id: `mod-${m.id || rawName}`,
              label,
              detail: formatRemainingTime(exp, now),
              kind: 'potion',
            });
          }
        }
      }
    } catch {
      // ignore
    }

    // 3. Active Royal Decree for today
    try {
      const castle = await loadCastleState();
      const todayKey = getLocalDateKey();
      const decreeId =
        castle?.dailyDecree?.date === todayKey ? castle.dailyDecree.id : null;
      if (decreeId) {
        const decree = ROYAL_DECREES.find((d) => d.id === decreeId);
        if (decree) {
          collected.push({
            id: `decree-${decree.id}`,
            label: decree.title,
            detail: 'Active today',
            kind: 'decree',
          });
        }
      }
    } catch {
      // ignore
    }

    setState((prev) => ({ ...prev, buffs: collected }));
  }, [isSignedIn]);

  useEffect(() => {
    refreshStats();
    refreshBuffs();
    window.addEventListener('character-stats-update', refreshStats);
    window.addEventListener('alchemy-buffs-update', refreshBuffs);
    return () => {
      window.removeEventListener('character-stats-update', refreshStats);
      window.removeEventListener('alchemy-buffs-update', refreshBuffs);
    };
  }, [refreshStats, refreshBuffs]);

  useEffect(() => {
    if (refreshTrigger) {
      refreshStats();
      refreshBuffs();
    }
  }, [refreshTrigger, refreshStats, refreshBuffs]);

  return state;
}

interface HeroStatusHudProps {
  hud?: HeroHudState;
  onNavigate?: () => void;
}

export function HeroStatusHud({ hud: externalHud, onNavigate }: HeroStatusHudProps) {
  const { user } = useUser();
  const internalHud = useHeroHudData();
  const hud = externalHud ?? internalHud;

  const [buffIndex, setBuffIndex] = useState(0);
  const swipeStartX = useRef<number | null>(null);

  const safeBuffIndex = hud.buffs.length > 0 ? buffIndex % hud.buffs.length : 0;
  const activeBuff = hud.buffs[safeBuffIndex];

  const displayName =
    (user?.unsafeMetadata?.['user_name'] as string) ||
    user?.username ||
    user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ||
    'Hero';

  const avatarInitial = displayName.charAt(0).toUpperCase() || 'H';

  const handlePrevBuff = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hud.buffs.length <= 1) return;
    setBuffIndex((prev) => (prev - 1 + hud.buffs.length) % hud.buffs.length);
  };

  const handleNextBuff = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hud.buffs.length <= 1) return;
    setBuffIndex((prev) => (prev + 1) % hud.buffs.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0]) swipeStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current === null || !e.changedTouches[0] || hud.buffs.length <= 1) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 30) {
      setBuffIndex((prev) =>
        dx < 0 ? (prev + 1) % hud.buffs.length : (prev - 1 + hud.buffs.length) % hud.buffs.length
      );
    }
  };

  const BuffIcon =
    activeBuff?.kind === 'decree'
      ? Crown
      : activeBuff?.kind === 'potion'
        ? FlaskConical
        : activeBuff?.id.includes('combat')
          ? Shield
          : Sparkles;

  const rankName = getCurrentTitle(hud.level)?.name || 'Adventurer';

  return (
    <div className="p-3.5 space-y-3 rounded-xl bg-zinc-950/90 border border-amber-500/20">
      {/* Top Hero Identity Row */}
      <Link
        href="/character"
        onClick={() => onNavigate?.()}
        className="flex items-center gap-3 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <Avatar className="h-11 w-11 border border-amber-500/40 shrink-0">
          {user?.imageUrl ? (
            <AvatarImage
              src={user.imageUrl}
              alt={displayName}
              style={{ objectFit: 'cover', objectPosition: 'center' }}
            />
          ) : (
            <AvatarFallback
              style={{
                backgroundColor: (user?.unsafeMetadata?.['avatar_bg_color'] as string) || '#1f2937',
                color: (user?.unsafeMetadata?.['avatar_text_color'] as string) || '#ffffff',
              }}
            >
              {avatarInitial}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-serif font-semibold text-amber-100 leading-snug group-hover:text-amber-300 transition-colors break-words">
            {displayName}
          </p>
          <p className="text-xs text-amber-300/90 mt-0.5">
            {rankName} · Lvl {hud.level}
          </p>
        </div>
      </Link>

      {/* Stats Strip (Gold + Focus + XP) */}
      <div className="space-y-2 pt-2 border-t border-zinc-800/80">
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-amber-300">
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              {hud.gold.toLocaleString()}g
            </span>
            {hud.focusPoints > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-sky-300">
                <Brain className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                {hud.focusPoints}
              </span>
            )}
          </div>
          <span className="font-mono text-zinc-400">
            {hud.expInLevel.toLocaleString()} / {hud.expForNext.toLocaleString()} XP
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-amber-500 transition-all duration-300"
            style={{ width: `${Math.max(2, Math.round(hud.progressPct))}%` }}
          />
        </div>
      </div>

      {/* Swipeable Active Buffs Carousel (Full-width, zero truncation) */}
      {activeBuff ? (
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="px-3 py-2.5 rounded-lg bg-zinc-900/90 border border-amber-500/25 space-y-1.5"
        >
          {hud.buffs.length > 1 && (
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-zinc-800/80">
              <span className="text-xs text-zinc-400">Active buffs</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevBuff}
                  aria-label="Previous active buff"
                  className="p-1 rounded-md text-zinc-300 hover:text-amber-300 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-zinc-300 min-w-[30px] text-center">
                  {safeBuffIndex + 1}/{hud.buffs.length}
                </span>
                <button
                  type="button"
                  onClick={handleNextBuff}
                  aria-label="Next active buff"
                  className="p-1 rounded-md text-zinc-300 hover:text-amber-300 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <BuffIcon className="w-4 h-4 text-amber-400 shrink-0" />
              <p className="text-xs font-medium text-amber-100 leading-snug">
                {activeBuff.label}
              </p>
            </div>
            <span className="text-xs text-zinc-300 shrink-0">
              {activeBuff.detail}
            </span>
          </div>
        </div>
      ) : (
        <Link
          href="/kingdom"
          onClick={() => onNavigate?.()}
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800 hover:border-amber-500/35 text-xs text-zinc-300 hover:text-amber-200 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <FlaskConical className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            No active buffs
          </span>
          <span className="text-amber-400 font-medium shrink-0">Potions</span>
        </Link>
      )}
    </div>
  );
}
