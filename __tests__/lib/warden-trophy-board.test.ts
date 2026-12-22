import fs from 'fs';
import path from 'path';
import {
  VALORETH_VAULTS,
  resolveVaultForRun,
  computeVaultMasteries,
  resolveLootVisual,
  buildScavengerSweepResult,
} from '@/lib/warden-trophy-board';

describe('Conquered Dungeons Boss Showcase', () => {
  it('defines 5 Valoreth dungeons with valid boss & reagent artwork on disk and zero em dashes', () => {
    expect(VALORETH_VAULTS.length).toBe(5);
    const publicDir = path.join(process.cwd(), 'public');

    for (const vault of VALORETH_VAULTS) {
      expect(vault.name).not.toContain('—');
      expect(vault.bossName).not.toContain('—');
      expect(fs.existsSync(path.join(publicDir, vault.bossImage.replace(/^\//, '')))).toBe(true);
      expect(fs.existsSync(path.join(publicDir, vault.scavengerReagent.image.replace(/^\//, '')))).toBe(true);
    }
  });

  it('groups runs by dungeon, sorts conquered bosses first, and assigns trophy tiers', () => {
    const runs = [
      { id: 'run-a-1', dungeon_id: 'same-vault', completed_at: '2026-12-20T10:00:00Z', gold_earned: 100, xp_earned: 50 },
      { id: 'run-a-2', dungeon_id: 'same-vault', completed_at: '2026-12-21T10:00:00Z', gold_earned: 250, xp_earned: 120 },
      { id: 'run-a-3', dungeon_id: 'same-vault', completed_at: '2026-12-22T10:00:00Z', gold_earned: 180, xp_earned: 90 },
    ];
    const targetVault = resolveVaultForRun(runs[0]!);
    const conquests = computeVaultMasteries(runs);

    expect(conquests[0]?.vault.id).toBe(targetVault.id);
    expect(conquests[0]?.clears).toBe(3);
    expect(conquests[0]?.tier).toBe('silver');
    expect(conquests[0]?.bestGold).toBe(250);
    expect(conquests[0]?.bestXp).toBe(120);
  });

  it('resolves painted .webp loot thumbnails with no raw emojis', () => {
    const matched = resolveLootVisual(
      { itemId: 'item-1', name: 'Iron Sword', quantity: 2 },
      [{ id: 'item-1', name: 'Iron Sword', image: '/images/items/materials/material-steel.webp', rarity: 'rare' }]
    );
    expect(matched.image).toBe('/images/items/materials/material-steel.webp');
    expect(matched.rarity).toBe('rare');
    expect(matched.quantity).toBe(2);

    const fallback = resolveLootVisual({ name: 'Mystery Crystal Shard' }, []);
    expect(fallback.image).toBe('/images/items/materials/material-crystal.webp');
  });

  it('builds a deterministic daily spoils claim with gold and themed reagent', () => {
    const vault = VALORETH_VAULTS[0]!;
    const sweep = buildScavengerSweepResult(vault, 'user-1', '2026-12-22');
    expect(sweep.gold).toBeGreaterThanOrEqual(35);
    expect(sweep.gold).toBeLessThanOrEqual(65);
    expect(sweep.reagent.id).toBe(vault.scavengerReagent.id);
    expect(sweep.note).not.toContain('—');
  });
});
