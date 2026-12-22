import fs from 'fs';
import path from 'path';
import {
  VALORETH_VAULTS,
  resolveVaultForRun,
  computeVaultMasteries,
  resolveLootVisual,
  buildScavengerSweepResult,
} from '@/lib/warden-trophy-board';

describe("Warden's Trophy Board & Scavenger Sweep", () => {
  it('defines 5 Valoreth vaults with valid on-disk artwork and zero em dashes', () => {
    expect(VALORETH_VAULTS.length).toBe(5);
    const publicDir = path.join(process.cwd(), 'public');

    for (const vault of VALORETH_VAULTS) {
      expect(vault.name).not.toContain('—');
      expect(fs.existsSync(path.join(publicDir, vault.wardenImage.replace(/^\//, '')))).toBe(true);
      expect(fs.existsSync(path.join(publicDir, vault.scavengerReagent.image.replace(/^\//, '')))).toBe(true);
      for (const note of vault.fieldNotes) {
        expect(note).not.toContain('—');
      }
    }
  });

  it('computes Bronze, Silver, and Gold vault mastery seals accurately', () => {
    const runs = [
      { id: 'run-a-1', dungeon_id: 'same-vault', gold_earned: 100 },
      { id: 'run-a-2', dungeon_id: 'same-vault', gold_earned: 250 },
      { id: 'run-a-3', dungeon_id: 'same-vault', gold_earned: 180 },
    ];
    const targetVault = resolveVaultForRun(runs[0]!);
    const masteries = computeVaultMasteries(runs);
    const entry = masteries.find((m) => m.vault.id === targetVault.id);

    expect(entry?.clears).toBe(3);
    expect(entry?.tier).toBe('silver');
    expect(entry?.bestGold).toBe(250);
    expect(entry?.nextTierClears).toBe(5);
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

  it('builds a deterministic daily Scavenger Sweep haul with gold and themed reagent', () => {
    const vault = VALORETH_VAULTS[0]!;
    const sweep = buildScavengerSweepResult(vault, 'user-1', '2026-12-22');
    expect(sweep.gold).toBeGreaterThanOrEqual(35);
    expect(sweep.gold).toBeLessThanOrEqual(65);
    expect(sweep.reagent.id).toBe(vault.scavengerReagent.id);
    expect(sweep.note).not.toContain('—');
  });
});
