import {
  toValidUUID,
  matchesStrictCalendarDate,
  calculateKindlingRewards,
  getAirshipStreakMultiplier,
} from '@/lib/quest-completion-helpers';
import {
  DRAGON_BREEDS,
  HATCH_TARGET_DAYS,
  getHatcheryStage,
  getStageLabel,
} from '@/lib/dragon-hatchery';
import {
  isNonProducerTile,
  isMinigameTile,
  isTaxCollectableTile,
  countReadyTaxTiles,
} from '@/lib/kingdom-grid-helpers';
import { loadBountyProgress } from '@/lib/bounty-tracker';

describe('Core habit-to-world regressions', () => {
  describe('Strict calendar-date reset & UUID stability', () => {
    it('does NOT match yesterday evening completions on the new calendar day (no rolling 24h leak)', () => {
      // 23:55 on Dec 17 vs localDate Dec 18 in Europe/Amsterdam
      const yesterdayLate = new Date('2026-12-17T22:55:00.000Z'); // 23:55 CET
      expect(matchesStrictCalendarDate(yesterdayLate, '2026-12-18', 'Europe/Amsterdam')).toBe(false);
    });

    it('matches completions from today in the user timezone', () => {
      const todayMorning = new Date('2026-12-18T08:30:00.000Z');
      expect(matchesStrictCalendarDate(todayMorning, '2026-12-18', 'Europe/Amsterdam')).toBe(true);
    });

    it('keeps valid UUIDs unchanged and hashes legacy string IDs deterministically', () => {
      const realUuid = '123e4567-e89b-12d3-a456-426614174000';
      expect(toValidUUID(realUuid)).toBe(realUuid);

      const first = toValidUUID('morning-pushups');
      const second = toValidUUID('morning-pushups');
      expect(first).toBe(second);
      expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4000-8000-[0-9a-f]{12}$/);
    });
  });

  describe('Two-Minute Kindling & Airship streak speed', () => {
    it('returns full rewards when not in kindling mode', () => {
      expect(calculateKindlingRewards(50, 25, false)).toEqual({ xp: 50, gold: 25 });
    });

    it('scales kindling rewards to ~45% with fair minimums', () => {
      expect(calculateKindlingRewards(100, 50, true)).toEqual({ xp: 45, gold: 23 });
      expect(calculateKindlingRewards(10, 5, true)).toEqual({ xp: 10, gold: 5 });
    });

    it('doubles Airship voyage speed at 7+ day habit streaks', () => {
      expect(getAirshipStreakMultiplier(6)).toBe(1);
      expect(getAirshipStreakMultiplier(7)).toBe(2);
      expect(getAirshipStreakMultiplier(21)).toBe(2);
    });
  });

  describe('Dragon Hatchery stages & breed focus domains', () => {
    it('advances hatchery stages accurately up to HATCH_TARGET_DAYS', () => {
      expect(HATCH_TARGET_DAYS).toBe(7);
      expect(getHatcheryStage(0, false)).toBe(1);
      expect(getHatcheryStage(2, false)).toBe(2);
      expect(getHatcheryStage(4, false)).toBe(3);
      expect(getHatcheryStage(7, false)).toBe(4);
      expect(getStageLabel(4, false)).toBe('Ready to hatch!');
      expect(getStageLabel(4, true)).toBe('Hatched companion');
    });

    it('defines virtue focus categories for every breed', () => {
      for (const breed of Object.values(DRAGON_BREEDS)) {
        expect(breed.focusCategories.length).toBeGreaterThan(0);
        expect(breed.focusLabel.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Kingdom grid tax tile filtering', () => {
    it('excludes roads, vacant plots, and minigames from tax counts', () => {
      expect(isNonProducerTile('vacant')).toBe(true);
      expect(isNonProducerTile('cobblestone')).toBe(true);
      expect(isMinigameTile('fortune_teller')).toBe(true);
      expect(isTaxCollectableTile('vacant')).toBe(false);
      expect(isTaxCollectableTile('fortune_teller')).toBe(false);
      expect(isTaxCollectableTile('bakery')).toBe(true);
    });

    it('counts only ready producer tiles accurately', () => {
      const grid = [
        [{ type: 'bakery' }, { type: 'vacant' }],
        [{ type: 'fortune_teller' }, { type: 'blacksmith' }],
      ];
      const now = 10_000;
      const timers = [
        { x: 0, y: 0, endTime: 5_000, isReady: true },   // bakery ready
        { x: 1, y: 0, endTime: 5_000, isReady: true },   // vacant (excluded)
        { x: 0, y: 1, endTime: 5_000, isReady: true },   // fortune_teller (excluded)
        { x: 1, y: 1, endTime: 20_000, isReady: false }, // blacksmith still cooling
      ];
      expect(countReadyTaxTiles(timers, grid, now)).toBe(1);
    });
  });

  describe('SSR safety guards', () => {
    it('loadBountyProgress safely returns [] without throwing when localStorage is unavailable', () => {
      const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
      Object.defineProperty(globalThis, 'localStorage', {
        value: undefined,
        configurable: true,
        writable: true,
      });
      try {
        expect(loadBountyProgress()).toEqual([]);
      } finally {
        if (originalDescriptor) {
          Object.defineProperty(globalThis, 'localStorage', originalDescriptor);
        }
      }
    });
  });
});
