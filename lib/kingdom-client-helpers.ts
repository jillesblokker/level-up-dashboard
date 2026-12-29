import { logger } from '@/lib/logger';
import { TEXT_CONTENT } from '@/lib/text-content';
import { KINGDOM_TILES } from '@/lib/kingdom-tiles';
import { gainGold } from '@/lib/gold-manager';
import { gainExperience } from '@/lib/experience-manager';
import { getCharacterStats, updateCharacterStats } from '@/lib/character-stats-service';
import type { Tile, TileType, ConnectionDirection } from '@/types/tiles';

export interface KingdomInventoryItem {
  id: string;
  name: string;
  type: string;
  category?: string | undefined;
  image?: string | undefined;
  quantity?: number | undefined;
  [key: string]: any;
}

export interface WindowWithHeaderImages extends Window {
  headerImages?: Record<string, string>;
}

export const potionPerkMap: Record<string, { name: string; perks: { name: string; effect: string }[] }> = {
  'elixir of strength': {
    name: TEXT_CONTENT.kingdom.potions.strength.name,
    perks: [
      { name: TEXT_CONTENT.kingdom.potions.strength.perks.might.name, effect: TEXT_CONTENT.kingdom.potions.strength.perks.might.effect },
      { name: TEXT_CONTENT.kingdom.potions.strength.perks.vitality.name, effect: TEXT_CONTENT.kingdom.potions.strength.perks.vitality.effect },
    ],
  },
  'elixir of wisdom': {
    name: TEXT_CONTENT.kingdom.potions.wisdom.name,
    perks: [
      { name: TEXT_CONTENT.kingdom.potions.wisdom.perks.knowledge.name, effect: TEXT_CONTENT.kingdom.potions.wisdom.perks.knowledge.effect },
      { name: TEXT_CONTENT.kingdom.potions.wisdom.perks.honor.name, effect: TEXT_CONTENT.kingdom.potions.wisdom.perks.honor.effect },
    ],
  },
  'elixir of fortitude': {
    name: TEXT_CONTENT.kingdom.potions.fortitude.name,
    perks: [
      { name: TEXT_CONTENT.kingdom.potions.fortitude.perks.castle.name, effect: TEXT_CONTENT.kingdom.potions.fortitude.perks.castle.effect },
      { name: TEXT_CONTENT.kingdom.potions.fortitude.perks.craft.name, effect: TEXT_CONTENT.kingdom.potions.fortitude.perks.craft.effect },
    ],
  },
};

export function getRandomFromArray<T>(arr: T[]): T {
  if (arr.length === 0) throw new Error('Array is empty');
  return arr[Math.floor(Math.random() * arr.length)]!;
}

export function mergeGrids(defaultGrid: Tile[][], userGrid: Tile[][]): Tile[][] {
  return defaultGrid.map((row, y) =>
    row.map((cell, x) => {
      if (userGrid[y] && userGrid[y][x] && userGrid[y][x].type && userGrid[y][x].type !== 'vacant') {
        return userGrid[y][x];
      }
      return cell;
    })
  );
}

export function getItemDisplayName(item: KingdomInventoryItem): string {
  if (!item.name) return TEXT_CONTENT.kingdom.ui.inventory.unknownItem;

  // @ts-ignore - Dynamic key access
  if (TEXT_CONTENT.kingdom.items[item.name]) {
    // @ts-ignore
    return TEXT_CONTENT.kingdom.items[item.name];
  }

  const parts = item.name.split('-');
  if (parts.length > 1) {
    const displayName = parts.slice(1).join('-');
    return displayName.charAt(0).toUpperCase() + displayName.slice(1);
  }

  return item.name;
}

export function getItemImagePath(item: KingdomInventoryItem): string {
  if (item.image) {
    return item.image;
  }
  return `/images/items/${item.name}`;
}

export function isEquippable(item: KingdomInventoryItem): boolean {
  if (item.type === 'equipment' || item.type === 'creature') return true;
  if (item.category && ['weapon', 'shield', 'armor', 'mount', 'robe', 'robes', 'footwear'].includes(item.category)) return true;
  return false;
}

export const getConsumableEffect = async (item: KingdomInventoryItem) => {
  if (item.type === 'artifact') {
    const gold = getRandomFromArray([60, 80, 100]);
    gainGold(gold, 'artifact-consumption');
    return TEXT_CONTENT.kingdom.consumables.artifact.replace('{gold}', gold.toString());
  }
  if (item.type === 'scroll') {
    const gold = getRandomFromArray([10, 25, 50]);
    gainGold(gold, 'scroll-consumption');
    return TEXT_CONTENT.kingdom.consumables.scroll.replace('{gold}', gold.toString());
  }
  if ((item.type === 'item' || item.type === 'potion') && item.name) {
    const key = item.name.toLowerCase();
    if (key === 'health potion') {
      const stats = getCharacterStats();
      const newHealth = Math.min((stats.health || 0) + 50, stats.max_health || 100);
      updateCharacterStats({ health: newHealth }, 'item-use:health-potion');
      return TEXT_CONTENT.kingdom.consumables.healthPotion;
    }
    if (key === 'gold potion') {
      gainGold(50, 'item-use:gold-potion');
      return TEXT_CONTENT.kingdom.consumables.goldPotion;
    }
    if (key === 'experience potion' || key === 'exp potion') {
      gainExperience(50, 'item-use:experience-potion', 'general');
      return TEXT_CONTENT.kingdom.consumables.xpPotion;
    }
    if (potionPerkMap[key]) {
      const perk = getRandomFromArray(potionPerkMap[key].perks);
      try {
        const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
        await fetchWithAuth('/api/active-modifiers', {
          method: 'POST',
          body: JSON.stringify({
            name: perk.name,
            effect: perk.effect,
            durationHours: 24,
            source: 'potion',
          }),
        });
        window.dispatchEvent(new Event('character-inventory-update'));
        const now = new Date();
        const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const activePerks = JSON.parse(localStorage.getItem('active-potion-perks') || '{}');
        activePerks[perk.name] = { effect: perk.effect, expiresAt: expiresAt.toISOString() };
        localStorage.setItem('active-potion-perks', JSON.stringify(activePerks));
      } catch (e) {
        logger.error('Error saving potion perk:', e);
      }

      return TEXT_CONTENT.kingdom.consumables.perkActive
        .replace('{item}', getItemDisplayName(item))
        .replace('{perkName}', perk.name)
        .replace('{perkEffect}', perk.effect);
    }
  }
  return TEXT_CONTENT.kingdom.consumables.generic.replace('{item}', getItemDisplayName(item) || 'item');
};

export function createEmptyKingdomGrid(): Tile[][] {
  const KINGDOM_GRID_ROWS = 12;
  const KINGDOM_GRID_COLS = 6;
  const VACANT_TILE_IMAGE = '/images/kingdom-tiles/Vacant.webp';

  const grid = Array.from({ length: KINGDOM_GRID_ROWS }, (_, y) =>
    Array.from({ length: KINGDOM_GRID_COLS }, (_, x) => ({
      id: `vacant-${x}-${y}`,
      type: 'vacant' as TileType,
      name: 'Vacant',
      description: TEXT_CONTENT.kingdomGrid.expansion.vacantTile.description,
      connections: [] as ConnectionDirection[],
      rotation: 0 as 0 | 90 | 180 | 270,
      revealed: true,
      isVisited: false,
      x,
      y,
      ariaLabel: `Vacant tile at ${x},${y}`,
      image: VACANT_TILE_IMAGE,
    }))
  );

  const defaultKingdomTiles = [
    { x: 1, y: 1, type: 'well' as TileType },
    { x: 2, y: 1, type: 'blacksmith' as TileType },
    { x: 3, y: 1, type: 'fisherman' as TileType },
    { x: 4, y: 1, type: 'sawmill' as TileType },
    { x: 5, y: 1, type: 'windmill' as TileType },
    { x: 1, y: 2, type: 'market' as TileType },
    { x: 2, y: 2, type: 'castle' as TileType },
    { x: 3, y: 2, type: 'quest-board' as TileType },
    { x: 4, y: 2, type: 'monument' as TileType },
    { x: 5, y: 2, type: 'pond' as TileType },
    { x: 1, y: 3, type: 'foodcourt' as TileType },
    { x: 2, y: 3, type: 'vegetables' as TileType },
    { x: 3, y: 3, type: 'crystal_cavern' as TileType },
    { x: 4, y: 3, type: 'mayor' as TileType },
    { x: 5, y: 3, type: 'tavern' as TileType },
    { x: 1, y: 4, type: 'library' as TileType },
    { x: 2, y: 4, type: 'mansion' as TileType },
    { x: 3, y: 4, type: 'training-grounds' as TileType },
    { x: 4, y: 4, type: 'archery' as TileType },
    { x: 5, y: 4, type: 'watchtower' as TileType },
  ];

  defaultKingdomTiles.forEach(({ x, y, type }) => {
    const kingdomTile = KINGDOM_TILES.find((kt) => kt.id === type);
    if (kingdomTile && grid[y] && grid[y][x]) {
      try {
        grid[y][x] = {
          id: `${type}-${x}-${y}`,
          type,
          name: kingdomTile.name || TEXT_CONTENT.kingdomTiles.unknown.name,
          description: kingdomTile.clickMessage || TEXT_CONTENT.kingdomTiles.unknown.description,
          connections: [],
          rotation: 0 as 0 | 90 | 180 | 270,
          revealed: true,
          isVisited: false,
          x,
          y,
          ariaLabel: `${kingdomTile.name || 'Unknown Tile'} at ${x},${y}`,
          image: kingdomTile.image || '/images/kingdom-tiles/Vacant.webp',
        };
      } catch (error) {
        logger.error(`[Kingdom] Error creating tile ${type} at position (${x}, ${y}):`, error);
      }
    }
  });

  return grid;
}

export function getKingdomTileInventoryWithBuildTokens(): Tile[] {
  return KINGDOM_TILES.map((kt) => {
    const isCastle = kt.id === 'castle';
    return {
      id: kt.id,
      type: kt.id as TileType,
      name: kt.name,
      description: kt.clickMessage || `${TEXT_CONTENT.kingdomTiles.specialPrefix}${kt.name}`,
      connections: [] as ConnectionDirection[],
      rotation: 0 as 0 | 90 | 180 | 270,
      revealed: true,
      isVisited: false,
      x: 0,
      y: 0,
      ariaLabel: `Kingdom tile: ${kt.name}`,
      image: kt.image || '/images/kingdom-tiles/Vacant.webp',
      cost: kt.cost || 0,
      tokenCost: kt.tokenCost,
      materialCost: kt.materialCost,
      quantity: isCastle ? 1 : 0,
      levelRequired: kt.levelRequired,
    };
  });
}
