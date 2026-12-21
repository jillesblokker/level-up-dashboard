import { getKingdomTileSynergies, applySynergyGoldMultiplier } from '@/lib/kingdom-synergies';

describe('Kingdom adjacency synergies', () => {
  it('activates Forge supply when Blacksmith is next to Stone Quarry', () => {
    const grid = [
      [{ type: 'vacant' }, { type: 'stone-quarry' }, { type: 'vacant' }],
      [{ type: 'vacant' }, { type: 'blacksmith' }, { type: 'vacant' }],
      [{ type: 'vacant' }, { type: 'vacant' }, { type: 'vacant' }],
    ];

    const result = getKingdomTileSynergies(grid, 1, 1);
    expect(result.activeSynergies.map((s) => s.id)).toContain('forge-supply');
    expect(result.totalGoldBonusPercent).toBe(25);
    expect(result.totalItemDropBonusPercent).toBe(15);
    expect(applySynergyGoldMultiplier(100, result.totalGoldBonusPercent)).toBe(125);
  });

  it('activates Royal thoroughfare when Inn is next to a road and caps stacked synergies safely', () => {
    const grid = [
      [{ type: 'straightroad' }, { type: 'inn' }, { type: 'sawmill' }],
      [{ type: 'vacant' }, { type: 'vacant' }, { type: 'vacant' }],
    ];

    const innSynergy = getKingdomTileSynergies(grid, 1, 0);
    expect(innSynergy.activeSynergies.map((s) => s.id)).toContain('royal-thoroughfare');
    expect(innSynergy.totalGoldBonusPercent).toBe(15);

    const sawmillSynergy = getKingdomTileSynergies(grid, 2, 0);
    expect(sawmillSynergy.activeSynergies.map((s) => s.id)).toContain('timber-trade');
    expect(sawmillSynergy.totalGoldBonusPercent).toBe(25);
  });

  it('returns an actionable tip when a building has no matching neighbor yet', () => {
    const grid = [
      [{ type: 'vacant' }, { type: 'vacant' }],
      [{ type: 'vacant' }, { type: 'well' }],
    ];

    const result = getKingdomTileSynergies(grid, 1, 1);
    expect(result.activeSynergies).toHaveLength(0);
    expect(result.totalGoldBonusPercent).toBe(0);
    expect(result.tip).toBeTruthy();
  });
});
