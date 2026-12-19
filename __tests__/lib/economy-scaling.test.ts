import {
  calculateEscalatingTileCost,
  calculateRealmExpansionCost,
  getNextTemperConfig,
  getTemperSealTitle,
  MAX_TEMPER_LEVEL,
} from '@/lib/economy-scaling';

describe('Silkroad-inspired economy scaling & tempering math', () => {
  test('keeps first 3 tiles at base cost and escalates geometrically afterward', () => {
    expect(calculateEscalatingTileCost(200, 0)).toBe(200);
    expect(calculateEscalatingTileCost(200, 3)).toBe(200);
    const at10 = calculateEscalatingTileCost(200, 10);
    const at25 = calculateEscalatingTileCost(200, 25);
    expect(at10).toBeGreaterThan(800);
    expect(at25).toBeGreaterThan(at10 * 10);
  });

  test('scales Realm sandbox expansion rings by 2.5x per ring', () => {
    expect(calculateRealmExpansionCost(0)).toBe(2500);
    expect(calculateRealmExpansionCost(1)).toBe(6250);
    expect(calculateRealmExpansionCost(3)).toBeGreaterThan(35000);
  });

  test('grants Seal of Star (+3), Seal of Moon (+6), and Seal of the Sun (+9)', () => {
    expect(getTemperSealTitle(2)).toBeNull();
    expect(getTemperSealTitle(3)).toBe('Seal of Star');
    expect(getTemperSealTitle(6)).toBe('Seal of Moon');
    expect(getTemperSealTitle(9)).toBe('Seal of the Sun');
  });

  test('increases forge luck via pity bonus without exceeding 100% and stops at +9', () => {
    const base = getNextTemperConfig(5, 0)!;
    const withPity = getNextTemperConfig(5, 3)!;
    expect(withPity.effectiveSuccessRate).toBeGreaterThan(base.effectiveSuccessRate);
    expect(getNextTemperConfig(5, 20)!.effectiveSuccessRate).toBe(1);
    expect(getNextTemperConfig(MAX_TEMPER_LEVEL, 0)).toBeNull();
  });
});
