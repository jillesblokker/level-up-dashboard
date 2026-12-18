import {
  BASE_CREATURE_DATA,
  MYTHIC_CREATURE_DATA,
  DUNGEON_TIERS,
  getScaledFighterStats,
  calculateScaledEnemyStats,
  getElementalSkill,
  getCreaturePassive,
  rollNextEnemyIntent,
  generateDungeonForecast,
  getMatchupMultiplier,
  CreatureType,
} from '@/app/dungeon/game-logic';

describe('Dungeon tactical combat & tiered scaling engine', () => {
  it('scales trained fighter stats meaningfully with level', () => {
    const lv1 = getScaledFighterStats({ ...BASE_CREATURE_DATA['001']!, level: 1 });
    const lv25 = getScaledFighterStats({ ...BASE_CREATURE_DATA['001']!, level: 25 });
    expect(lv25.atk).toBeGreaterThan(lv1.atk);
    expect(lv25.def).toBeGreaterThan(lv1.def);
    expect(lv25.maxHp).toBeGreaterThan(lv1.maxHp + 100);
  });

  it('scales enemy toughness and rewards upward across Tiers I–IV and grants +35% Underdog bonus', () => {
    const enemy = BASE_CREATURE_DATA['001']!;
    const t1 = calculateScaledEnemyStats(enemy, 'tier-1', 3, 5, false);
    const t3 = calculateScaledEnemyStats(enemy, 'tier-3', 3, 5, false);
    const t4Boss = calculateScaledEnemyStats(enemy, 'tier-4', 5, 60, true);

    expect(DUNGEON_TIERS).toHaveLength(4);
    expect(t3.maxHp).toBeGreaterThan(t1.maxHp);
    expect(t3.atk).toBeGreaterThan(t1.atk);
    expect(t3.isUnderdog).toBe(true);
    expect(t3.rewardMultiplier).toBeCloseTo(3.0 * 1.35, 2);
    expect(t4Boss.isUnderdog).toBe(false);
    expect(t4Boss.rewardMultiplier).toBe(4.5);
  });

  it('gives each of the 5 elements a distinct tactical skill effect', () => {
    const types: CreatureType[] = ['Fire', 'Water', 'Ice', 'Rock', 'Grass'];
    const effects = new Set(types.map((t) => getElementalSkill(t).effect));
    expect(effects.size).toBe(5);
  });

  it('assigns signature passives to mythics and elements', () => {
    expect(getCreaturePassive(MYTHIC_CREATURE_DATA['mythic-9']!).id).toBe('phoenix_rebirth');
    expect(getCreaturePassive(MYTHIC_CREATURE_DATA['mythic-3']!).id).toBe('gale_ambush');
    expect(getCreaturePassive(BASE_CREATURE_DATA['011']!).id).toBe('stone_bulwark');
  });

  it('produces synchronized enemy intents including Boss Phase 2 enrage', () => {
    const normalHeavy = rollNextEnemyIntent(12, 'Fire', 2, false, false, 'Water');
    expect(normalHeavy.isHeavyWarning).toBe(true);
    expect(normalHeavy.multiplier).toBeGreaterThan(1.5);

    const bossEnraged = rollNextEnemyIntent(35, 'Fire', 2, true, true, 'Water');
    expect(bossEnraged.actionType).toBe('signature');
    expect(bossEnraged.moveName).toContain('Enraged');
  });

  it('generates a floor forecast with a real super-effective counter element', () => {
    const forecast = generateDungeonForecast('tier-2');
    expect(forecast.dominantElements.length).toBeGreaterThanOrEqual(2);
    expect(getMatchupMultiplier(forecast.recommendedCounter, forecast.bossElement)).toBe(2);
  });
});
