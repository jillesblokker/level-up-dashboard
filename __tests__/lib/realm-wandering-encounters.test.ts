import { generateDailyWanderingEncounters } from '@/lib/realm-wandering-encounters';

describe('Realm daily wandering encounters', () => {
  const sampleGrid = [
    [{ type: 'mountain', x: 0, y: 0 }, { type: 'grass', x: 1, y: 0 }, { type: 'forest', x: 2, y: 0 }],
    [{ type: 'city', x: 0, y: 1 }, { type: 'road', x: 1, y: 1 }, { type: 'ice', x: 2, y: 1 }],
    [{ type: 'grass', x: 0, y: 2 }, { type: 'oasis', x: 1, y: 2 }, { type: 'forest', x: 2, y: 2 }],
  ];

  it('generates 3 deterministic encounters on distinct walkable tiles for a given local date', () => {
    const first = generateDailyWanderingEncounters(sampleGrid, 'user-1', '2026-12-21');
    const second = generateDailyWanderingEncounters(sampleGrid, 'user-1', '2026-12-21');

    expect(first).toHaveLength(3);
    expect(first.map((e) => e.id)).toEqual(second.map((e) => e.id));

    const coords = new Set(first.map((e) => `${e.x},${e.y}`));
    expect(coords.size).toBe(3);

    // Never spawns on excluded mountain or city tiles
    for (const enc of first) {
      const tile = sampleGrid[enc.y]?.[enc.x];
      expect(tile?.type).not.toBe('mountain');
      expect(tile?.type).not.toBe('city');
      expect(enc.choices).toHaveLength(2);
    }
  });

  it('produces fresh encounter IDs on the next calendar day', () => {
    const day1 = generateDailyWanderingEncounters(sampleGrid, 'user-1', '2026-12-21');
    const day2 = generateDailyWanderingEncounters(sampleGrid, 'user-1', '2026-12-22');

    expect(day1.map((e) => e.id)).not.toEqual(day2.map((e) => e.id));
  });
});
