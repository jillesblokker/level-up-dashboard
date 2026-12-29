import { logger } from "@/lib/logger";
import { TileType, Tile } from '@/types/core-interfaces';

// Helper function to get auth token with retry logic
async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  // Wait for Clerk to be available
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    try {
      // Try to access Clerk from window (fallback to standard window.Clerk / window.clerk)
      const clerk = (window as any).__clerk || (window as any).Clerk || (window as any).clerk;
      if (!clerk) {
        logger.debug(`[Grid Loader] Clerk not available on window, attempt ${attempts + 1}/${maxAttempts}`);
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
        continue;
      }

      const session = clerk.session;
      if (!session) {
        logger.debug(`[Grid Loader] No active Clerk session, attempt ${attempts + 1}/${maxAttempts}`);
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
        continue;
      }

      // Try to get token with supabase template
      const token = await session.getToken({ template: 'supabase' });
      logger.debug('[Grid Loader] Got Clerk token:', token ? 'present' : 'null');
      return token;
    } catch (error) {
      logger.error(`[Grid Loader] Error getting Clerk token (attempt ${attempts + 1}):`, error);
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
  }

  logger.error('[Grid Loader] Failed to get Clerk token after all attempts');
  return null;
}

// Add a new function that loads from API first for authenticated users
export async function loadGridWithSupabaseFallback(
  supabase: any,
  userId: string | null,
  isGuest: boolean
): Promise<Tile[][]> {
  try {
    // If user is authenticated, try to load from API first
    if (!isGuest && userId) {
      logger.debug('Attempting to load grid from API for authenticated user...');
      try {
        // Get auth token
        const token = await getAuthToken();
        if (!token) {
          logger.debug('No auth token available, falling back to localStorage');
        } else {
          const response = await fetch(`/api/data?type=grid&userId=${userId}`, {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            if (data && data.grid && Array.isArray(data.grid)) {
              logger.debug('Successfully loaded grid from API');
              // Convert numeric grid back to Tile grid
              const tileGrid: Tile[][] = data.grid.map((row: number[], y: number) =>
                row.map((numeric: number, x: number) => createTileFromNumeric(numeric, x, y))
              );
              return tileGrid;
            } else {
              logger.debug('Invalid grid data from API, falling back to localStorage');
            }
          } else {
            logger.debug('API call failed, falling back to localStorage');
          }
        }
      } catch (apiError) {
        logger.debug('Error loading from API, falling back to localStorage:', apiError);
      }
    }

    // Fallback to localStorage
    if (typeof window !== 'undefined') {
      const savedGrid = localStorage.getItem('grid');
      if (savedGrid) {
        logger.debug('Loading grid from localStorage');
        return JSON.parse(savedGrid);
      }
    }

    // Final fallback to initial grid
    logger.debug('No saved grid found, loading initial grid');
    const gridData = await loadInitialGrid();
    const tileGrid: Tile[][] = gridData.grid.map((row, y) =>
      row.map((numeric, x) => createTileFromNumeric(numeric, x, y))
    );

    // Save the processed grid to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('grid', JSON.stringify(tileGrid));
    }

    return tileGrid;
  } catch (error) {
    logger.error('Error in loadGridWithSupabaseFallback:', error);
    // Return a basic grid if there's an error
    return Array(7).fill(null).map((_, y) =>
      Array(13).fill(null).map((_, x) => createTileFromNumeric(2, x, y)) // 2 is grass
    );
  }
}

export async function loadAndProcessInitialGrid(): Promise<Tile[][]> {
  try {
    // Try to load from localStorage first
    if (typeof window !== 'undefined') {
      const savedGrid = localStorage.getItem('grid');
      if (savedGrid) {
        return JSON.parse(savedGrid);
      }
    }

    // If no saved grid, load the initial grid from CSV or fallback
    const gridData = await loadInitialGrid();
    // Convert numeric grid to Tile grid
    const tileGrid: Tile[][] = gridData.grid.map((row, y) =>
      row.map((numeric, x) => createTileFromNumeric(numeric, x, y))
    );

    // Save the processed grid
    if (typeof window !== 'undefined') {
      localStorage.setItem('grid', JSON.stringify(tileGrid));
    }

    return tileGrid;
  } catch (error) {
    logger.error('Error in loadAndProcessInitialGrid:', error);
    // Return a basic grid if there's an error
    return Array(7).fill(null).map((_, y) =>
      Array(13).fill(null).map((_, x) => createTileFromNumeric(2, x, y)) // 2 is grass
    );
  }
}

// Map numeric values to TileType
export const numericToTileType: { [key: number]: TileType } = {
  0: 'empty',
  1: 'mountain',
  2: 'grass',
  3: 'forest',
  4: 'water',
  5: 'city',
  6: 'town',
  7: 'mystery',
  8: 'portal-entrance',
  9: 'portal-exit',
  10: 'snow',
  11: 'cave',
  12: 'dungeon',
  13: 'castle',
  14: 'ice',
  15: 'lava',
  16: 'volcano',
  17: 'desert',
  18: 'swamp',
  19: 'sheep',
  20: 'horse',
  21: 'special',
  22: 'treasure',
  23: 'monster',
  24: 'vacant',
  // Property tiles
  25: 'archery',
  26: 'blacksmith',
  27: 'sawmill',
  28: 'fisherman',
  29: 'grocery',
  30: 'foodcourt',
  31: 'well',
  32: 'windmill',
  33: 'fountain',
  34: 'house',
  35: 'inn',
  36: 'jousting',
  37: 'mansion',
  38: 'mayor',
  39: 'streak-scroll',
  40: 'farm',
  41: 'lumber_mill',
  42: 'market',
  43: 'cottage',
  44: 'crossroad',
  45: 'straightroad',
  46: 'cornerroad',
  47: 'tsplitroad',
  48: 'jungle',
  49: 'ruins',
  51: 'graveyard',
  52: 'farmland',
  54: 'oasis',
  55: 'coral_reef',
  56: 'crystal_cavern',
  57: 'floating_island',
  58: 'zen-garden',
  59: 'training-grounds',
  60: 'tavern',
  61: 'watchtower',
  62: 'library',
  63: 'wizard',
  64: 'temple',
  65: 'market-stalls',
  66: 'fortune_teller',
  67: 'daily-hub',
  68: 'pyramid',
  69: 'whispering-well',
  70: 'sphinx-gates',
  71: 'whispering-canopy',
  72: 'frostfire-obelisk',
  73: 'fairy-ring',
  74: 'settlement',
  75: 'megapolis',
  76: 'mystic-obelisk',
  77: 'golden-pantheon',
  78: 'plank-labyrinth',
  79: 'prison',
  80: 'apotheca',
  81: 'abbey',
  85: 'mystic_bazaar',
  86: 'airship_harbor',
  87: 'housecup',
  88: 'observatory',
  89: 'hall_of_champions',
  90: 'titan_watchtower',
  91: 'siege_workshop',
  92: 'siege_catapult',
  93: 'siege_scorpion',
  94: 'siege_battering_ram',
  95: 'siege_trebuchet',
  96: 'siege_tower',
  97: 'siege_flame_ballista',
  98: 'siege_spring_cannon',
  99: 'siege_ether_mortar',
  100: 'siege_dragon_mortar',
  101: 'siege_astral_projector',
  102: 'granary',
  103: 'falconer',
  104: 'scriptorium',
  105: 'jester_stage',
  106: 'waterway_canal',
  107: 'astral_citadel_monument',
  108: 'serene_lake',
  109: 'crystal_cascades',
  110: 'monastery',
  111: 'gold-mine',
  112: 'iron-mine',
  113: 'hangman_station',
  120: 'newyear',
  121: 'valentine',
  122: 'eastern',
  123: 'orange',
  124: 'mango',
  125: 'christmas',
  126: 'fifth',
  127: 'sword-in-stone',
}

// Create the reverse mapping from TileType to numeric
export const tileTypeToNumeric: Record<string, number> = Object.fromEntries(
  Object.entries(numericToTileType).map(([key, value]) => [value, parseInt(key)])
) as Record<string, number>;

// Assuming the expected grid width is 13 columns based on existing components
const EXPECTED_GRID_COLS = 13;

export interface GridData {
  grid: number[][]
  rows: number
  columns: number
}

export async function loadInitialGrid(): Promise<GridData> {
  try {
    logger.debug('Attempting to load initial grid from CSV...')
    const response = await fetch('/data/initial-grid.csv')
    logger.debug('Fetch response status:', response.status)
    if (!response.ok) {
      logger.error('Failed to fetch initial grid:', response.status, response.statusText)
      throw new Error(`Failed to fetch initial grid: ${response.statusText}`)
    }
    const csvText = await response.text()
    logger.debug('CSV content loaded (first 100 chars):', csvText.substring(0, 100) + '...')

    // Parse CSV into 2D array, skipping the header row and taking only EXPECTED_GRID_COLS
    const rows = csvText.trim().split('\n')
    if (rows.length > 0) {
      // Remove the first row (header)
      rows.shift();
    }

    const grid = rows.map(row => row.split(',').map(Number).slice(0, EXPECTED_GRID_COLS));

    logger.debug('Parsed grid dimensions:', grid.length, 'x', grid[0]?.length);
    logger.debug('Parsed grid (first row):', grid[0]);

    // Basic validation
    if (grid.length === 0 || !grid[0] || grid[0].length === 0) {
      logger.error('Parsed grid has unexpected dimensions.', grid.length, grid[0]?.length);
      throw new Error('Parsed grid has unexpected dimensions.');
    }

    return {
      grid,
      rows: grid.length,
      columns: grid[0].length
    }
  } catch (error) {
    logger.error('Error loading initial grid:', error)
    // Return a default grid if loading fails
    logger.debug('Creating default grid as fallback...')
    const defaultGrid = Array(7).fill(null).map((_, y) =>
      Array(EXPECTED_GRID_COLS).fill(null).map((_, x) => {
        if (x === 0 || x === EXPECTED_GRID_COLS - 1 || y === 0 || y === 6) return 1 // Mountain borders
        if (x === 3 && y === 1) return 5 // City
        if (x === 7 && y === 4) return 6 // Town
        return 2 // Grass
      })
    )
    logger.debug('Default grid created dimensions:', defaultGrid.length, 'x', defaultGrid[0]?.length)
    return {
      grid: defaultGrid,
      rows: defaultGrid.length,
      columns: defaultGrid[0]?.length ?? EXPECTED_GRID_COLS
    }
  }
}

export function convertNumericToTileType(numeric: number): TileType {
  const tileType = numericToTileType[numeric]
  if (!tileType) {
    // Log the unexpected numeric value
    logger.warn(`Unexpected numeric tile value encountered: ${numeric}`);
    // Return a default type or throw an error
    // Returning 'empty' as a fallback for unexpected numbers
    return 'empty';
    // Or re-throw if strict validation is needed:
    // throw new Error(`Invalid numeric tile type: ${numeric}`)
  }
  return tileType
}

export function createTileFromNumeric(numeric: number, x: number, y: number) {
  const type = convertNumericToTileType(numeric)
  let cityName: string | undefined = undefined;
  if (type === 'city') {
    // Assign a unique name for the first city, fallback to City x-y
    if (x === 3 && y === 1) {
      cityName = 'Grand Citadel';
    } else {
      cityName = `City ${x}-${y}`;
    }
  } else if (type === 'town') {
    // Assign a unique name for the first town, fallback to Town x-y
    if (x === 7 && y === 4) {
      cityName = 'Kingdom Marketplace';
    } else {
      cityName = `Town ${x}-${y}`;
    }
  }
  let image = `/images/tiles/${type}-tile.webp`;
  if (type === 'crossroad') image = '/images/kingdom-tiles/Crossroad.webp';
  else if (type === 'straightroad') image = '/images/kingdom-tiles/Straightroad.webp';
  else if (type === 'cornerroad') image = '/images/kingdom-tiles/Cornerroad.webp';
  else if (type === 'tsplitroad') image = '/images/kingdom-tiles/Tsplitroad.webp';
  else if (type === 'zen-garden') image = '/images/kingdom-tiles/ZenGarden.webp';
  else if (type === 'granary') image = '/images/kingdom-tiles/granary.webp';
  else if (type === 'falconer') image = '/images/kingdom-tiles/falconer.webp';
  else if (type === 'scriptorium') image = '/images/kingdom-tiles/scriptorium.webp';
  else if (type === 'jester_stage') image = '/images/kingdom-tiles/jester_stage.webp';
  else if (type === 'waterway_canal') image = '/images/kingdom-tiles/WaterwayCanal.webp';
  else if (type === 'astral_citadel_monument') image = '/images/kingdom-tiles/AstralCitadelMonument.webp';
  else if (type === 'serene_lake') image = '/images/kingdom-tiles/SereneLake.webp';
  else if (type === 'crystal_cascades') image = '/images/tiles/crystal_cavern-tile.webp';
  else if (type === 'monastery') image = '/images/kingdom-tiles/Monastery.webp';
  else if (type === 'gold-mine') image = '/images/kingdom-tiles/GoldMine.webp';
  else if (type === 'iron-mine') image = '/images/kingdom-tiles/IronMine.webp';
  else if (type === 'hangman_station') image = '/images/kingdom-tiles/HangmanStation.webp';
  else if (type === 'mystic_bazaar') image = '/images/kingdom-tiles/Mystic_bazaar.webp';
  else if (type === 'airship_harbor') image = '/images/kingdom-tiles/Airship_harbor.webp';
  else if (type === 'housecup') image = '/images/kingdom-tiles/Housecup.webp';
  else if (type === 'observatory') image = '/images/kingdom-tiles/Observatory.webp';
  else if (type === 'hall_of_champions') image = '/images/kingdom-tiles/Hall_of_champions.webp';
  else if (type === 'titan_watchtower') image = '/images/kingdom-tiles/Titan_watchtower.webp';
  else if (type === 'siege_workshop') image = '/images/kingdom-tiles/siege_workshop.webp';
  else if (type === 'newyear') image = '/images/kingdom-tiles/FireworksStand.webp';
  else if (type === 'valentine') image = '/images/kingdom-tiles/ZenGardenSpring.webp';
  else if (type === 'eastern') image = '/images/kingdom-tiles/SpringPark.webp';
  else if (type === 'orange') image = '/images/kingdom-tiles/SolsticeAltar.webp';
  else if (type === 'mango') image = '/images/kingdom-tiles/HarvestBarn.webp';
  else if (type === 'christmas' || type === 'fifth') image = '/images/kingdom-tiles/WinterFountain.webp';
  else if (String(type).startsWith('siege_')) image = `/images/kingdom-tiles/${type}.webp`;

  return {
    id: `tile-${x}-${y}`,
    type,
    name: `${type.charAt(0).toUpperCase() + type.slice(1)} Tile`,
    description: `A ${type} tile`,
    connections: [],
    rotation: 0 as 0 | 90 | 180 | 270,
    revealed: true,
    isVisited: false,
    x,
    y,
    ariaLabel: `${type} tile at position ${x},${y}`,
    image,
    isMainTile: false,
    isTown: false,
    cityName,
    cityX: undefined,
    cityY: undefined,
    citySize: undefined,
    bigMysteryX: undefined,
    bigMysteryY: undefined,
    tileSize: undefined,
    cost: 0,
    quantity: 1
  }
}