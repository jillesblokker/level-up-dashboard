import { getCompanionLine } from '@/lib/companion-voice';

describe('Living Companion Voice Engine', () => {
  const morningDate = new Date('2026-12-19T09:00:00');

  test('prioritizes Honest Rest Day lines calmly in companion voice', () => {
    const line = getCompanionLine({
      companionName: 'Turtoisy',
      season: 'winter',
      completedCount: 0,
      streakDays: 5,
      isAtRisk: true,
      isRestDayToday: true,
      now: morningDate,
    });
    expect(line.toLowerCase()).toMatch(/rest|kettle|fog|hurry/);
  });

  test('gives a gentle streak-at-risk nudge when at risk', () => {
    const line = getCompanionLine({
      companionName: 'Happy Penguin',
      season: 'winter',
      completedCount: 0,
      streakDays: 8,
      isAtRisk: true,
      isRestDayToday: false,
      now: morningDate,
    });
    expect(line.toLowerCase()).toMatch(/streak|midnight|lantern|kindling/);
  });

  test('celebrates today top virtue when 5/5 target is reached', () => {
    const line = getCompanionLine({
      companionName: 'Buldour',
      season: 'summer',
      completedCount: 5,
      streakDays: 3,
      isAtRisk: false,
      isRestDayToday: false,
      topVirtueToday: 'knowledge',
      now: morningDate,
      variantOffset: 0,
    });
    expect(line.toLowerCase()).toMatch(/knowledge|librarian|mind/);
  });

  test('gives distinct personalities to Flamio vs Turtoisy', () => {
    const flamioLine = getCompanionLine({
      companionName: 'Flamio',
      companionType: 'fire',
      season: 'winter',
      completedCount: 1,
      streakDays: 2,
      isAtRisk: false,
      isRestDayToday: false,
      now: morningDate,
      variantOffset: 0,
    });
    const turtoisyLine = getCompanionLine({
      companionName: 'Turtoisy',
      companionType: 'earth',
      season: 'winter',
      completedCount: 1,
      streakDays: 2,
      isAtRisk: false,
      isRestDayToday: false,
      now: morningDate,
      variantOffset: 0,
    });
    expect(flamioLine).not.toBe(turtoisyLine);
  });

  test('rotates between character quips and seasonal dispatches when tapped', () => {
    const quipLine = getCompanionLine({
      companionName: 'Buldour',
      season: 'winter',
      completedCount: 0,
      streakDays: 2,
      isAtRisk: false,
      isRestDayToday: false,
      now: morningDate,
      variantOffset: 0,
    });
    const seasonalLine = getCompanionLine({
      companionName: 'Buldour',
      season: 'winter',
      completedCount: 0,
      streakDays: 2,
      isAtRisk: false,
      isRestDayToday: false,
      now: morningDate,
      variantOffset: 1,
    });
    expect(quipLine).not.toBe(seasonalLine);
  });
});
