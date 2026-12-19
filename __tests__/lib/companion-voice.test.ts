import { getCompanionLine } from '@/lib/companion-voice';

describe('Living Companion Voice Engine', () => {
  const morningDate = new Date('2026-12-19T09:00:00');

  test('prioritizes Honest Rest Day lines calmly', () => {
    const line = getCompanionLine({
      season: 'winter',
      completedCount: 0,
      streakDays: 5,
      isAtRisk: true,
      isRestDayToday: true,
      now: morningDate,
    });
    expect(line.toLowerCase()).toMatch(/rest|kettle|hearth|fog/);
  });

  test('gives a gentle streak-at-risk nudge when at risk', () => {
    const line = getCompanionLine({
      season: 'winter',
      completedCount: 0,
      streakDays: 8,
      isAtRisk: true,
      isRestDayToday: false,
      now: morningDate,
    });
    expect(line.toLowerCase()).toMatch(/streak|midnight|lantern|gate/);
  });

  test('celebrates today top virtue when 5/5 target is reached', () => {
    const line = getCompanionLine({
      season: 'summer',
      completedCount: 5,
      streakDays: 3,
      isAtRisk: false,
      isRestDayToday: false,
      topVirtueToday: 'knowledge',
      now: morningDate,
    });
    expect(line.toLowerCase()).toMatch(/knowledge|librarian|mind/);
  });

  test('adapts to season and rotates cleanly when tapped', () => {
    const winterLine = getCompanionLine({
      season: 'winter',
      completedCount: 0,
      streakDays: 2,
      isAtRisk: false,
      isRestDayToday: false,
      now: morningDate,
      variantOffset: 0,
    });
    const nextLine = getCompanionLine({
      season: 'winter',
      completedCount: 0,
      streakDays: 2,
      isAtRisk: false,
      isRestDayToday: false,
      now: morningDate,
      variantOffset: 1,
    });
    expect(winterLine).not.toBe(nextLine);
  });
});
