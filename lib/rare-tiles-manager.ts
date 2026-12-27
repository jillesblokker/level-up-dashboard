import { logger } from "@/lib/logger";
import { SupabaseClient } from '@supabase/supabase-js'

export interface RareTile {
  id: string
  name: string
  type: string
  image: string
  cost: number
  description: string
  huntEventKey: string
  huntTitle: string
  blessing: string
  unlockDate: {
    day: number
    month: number
  }
  unlocked: boolean
  quantity: number
}

export const RARE_TILES: RareTile[] = [
  {
    id: 'newyear-tile',
    name: 'Starlight spire',
    type: 'newyear',
    image: '/images/kingdom-tiles/FireworksStand.webp',
    cost: 1200,
    description: 'January shrine. Step on it in your Realm to launch the New Year firework hunt across Thrivehaven.',
    huntEventKey: 'newyear',
    huntTitle: "New Year's firework hunt",
    blessing: 'May your fresh chapter spark brightly without burning out before February.',
    unlockDate: { day: 1, month: 1 },
    unlocked: false,
    quantity: 0
  },
  {
    id: 'valentine-tile',
    name: 'Rosewood gazebo',
    type: 'valentine',
    image: '/images/kingdom-tiles/ZenGardenSpring.webp',
    cost: 1100,
    description: 'February shrine. Step on it in your Realm to awaken the Valentine heart hunt across Thrivehaven.',
    huntEventKey: 'valentine',
    huntTitle: 'Valentine heart hunt',
    blessing: 'Kindness to yourself keeps a streak alive longer than stubborn pride ever could.',
    unlockDate: { day: 14, month: 2 },
    unlocked: false,
    quantity: 0
  },
  {
    id: 'eastern-tile',
    name: 'Blossom park',
    type: 'eastern',
    image: '/images/kingdom-tiles/SpringPark.webp',
    cost: 800,
    description: 'April shrine. Step on it in your Realm to start the Easter egg hunt across Thrivehaven.',
    huntEventKey: 'easter',
    huntTitle: 'Easter egg hunt',
    blessing: 'Hidden surprises reward the traveler who keeps walking the road every morning.',
    unlockDate: { day: 20, month: 4 },
    unlocked: false,
    quantity: 0
  },
  {
    id: 'orange-tile',
    name: 'Solstice altar',
    type: 'orange',
    image: '/images/kingdom-tiles/SolsticeAltar.webp',
    cost: 900,
    description: 'Royal solstice shrine. Step on it in your Realm to awaken the Solstice sun hunt across Thrivehaven.',
    huntEventKey: 'solstice',
    huntTitle: 'Solstice sun hunt',
    blessing: 'Under the longest sun of Valoreth, steady habits cast the strongest light.',
    unlockDate: { day: 26, month: 4 },
    unlocked: false,
    quantity: 0
  },
  {
    id: 'mango-tile',
    name: 'Harvest barn',
    type: 'mango',
    image: '/images/kingdom-tiles/HarvestBarn.webp',
    cost: 750,
    description: 'October shrine. Step on it in your Realm to begin the Harvest wheat hunt across Thrivehaven.',
    huntEventKey: 'harvest',
    huntTitle: 'Harvest wheat hunt',
    blessing: 'Every autumn harvest was planted months ago by one quiet daily promise.',
    unlockDate: { day: 4, month: 10 },
    unlocked: false,
    quantity: 0
  },
  {
    id: 'christmas-tile',
    name: 'Yule fountain square',
    type: 'christmas',
    image: '/images/kingdom-tiles/WinterFountain.webp',
    cost: 1000,
    description: 'December shrine. Step on it in your Realm to awaken the Christmas present hunt across Thrivehaven.',
    huntEventKey: 'christmas',
    huntTitle: 'Christmas present hunt',
    blessing: 'Warm lanterns and honest rest carry the kingdom through the coldest nights.',
    unlockDate: { day: 25, month: 12 },
    unlocked: false,
    quantity: 0
  }
]

export function getRareTileByType(tileType: string): RareTile | undefined {
  const normalized = (tileType || '').toLowerCase();
  if (normalized === 'fifth') {
    return RARE_TILES.find((t) => t.type === 'christmas');
  }
  return RARE_TILES.find((t) => t.type === normalized || t.id === normalized);
}

export function isRareTileUnlocked(tile: RareTile): boolean {
  if (typeof window !== 'undefined') {
    const override = localStorage.getItem("active-seasonal-event-override");
    if (override && override !== 'auto') {
      if ((override === 'christmas') && (tile.type === 'christmas' || tile.type === 'fifth')) return true;
      if ((override === 'newyear') && tile.type === 'newyear') return true;
      if ((override === 'easter' || override === 'spring') && (tile.type === 'eastern' || tile.type === 'orange')) return true;
      if (override === 'valentine' && tile.type === 'valentine') return true;
      if ((override === 'harvest' || override === 'halloween') && tile.type === 'mango') return true;
    }
  }

  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth() + 1; // getMonth() returns 0-11

  // Unlock throughout the entire seasonal month or on the specific unlock date
  return currentMonth === tile.unlockDate.month || (currentDay === tile.unlockDate.day && currentMonth === tile.unlockDate.month);
}

export function getRareTileUnlockDate(tile: RareTile): string {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  return `${monthNames[tile.unlockDate.month - 1]} ${tile.unlockDate.day}`
}

export async function loadRareTiles(supabase: SupabaseClient, userId: string): Promise<RareTile[]> {
  try {
    // Use the API endpoint instead of direct Supabase call
    const response = await fetch('/api/rare-tiles', {
      method: 'GET',
      credentials: 'include'
    });

    if (!response.ok) {
      logger.error('Error loading rare tiles:', response.statusText);
      return RARE_TILES.map(tile => ({
        ...tile,
        unlocked: isRareTileUnlocked(tile)
      }));
    }

    const { data } = await response.json();

    // Merge saved data with default tiles
    return RARE_TILES.map(tile => {
      const savedTile = data?.find((saved: any) => saved.tile_id === tile.id);
      return {
        ...tile,
        unlocked: savedTile?.unlocked || isRareTileUnlocked(tile),
        quantity: savedTile?.quantity || 0
      };
    });
  } catch (error) {
    logger.error('Error loading rare tiles:', error);
    return RARE_TILES.map(tile => ({
      ...tile,
      unlocked: isRareTileUnlocked(tile)
    }));
  }
}



export async function unlockRareTile(supabase: SupabaseClient, userId: string, tileId: string): Promise<void> {
  try {
    const response = await fetch('/api/rare-tiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        action: 'unlock',
        tileId
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to unlock rare tile');
    }
  } catch (error) {
    logger.error('Error unlocking rare tile:', error);
    throw error;
  }
}

export async function clearRareTileUnlock(supabase: SupabaseClient, userId: string, tileId: string): Promise<void> {
  try {
    const response = await fetch('/api/rare-tiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        action: 'clear',
        tileId
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to clear rare tile');
    }
  } catch (error) {
    logger.error('Error clearing rare tile unlock:', error);
    throw error;
  }
} 