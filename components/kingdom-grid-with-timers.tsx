"use client"

import { logger } from "@/lib/logger";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react"
import Image from "next/image"
import { Tile, TileType } from '@/types/core-interfaces'
import { cn } from '@/lib/utils'
import { KingdomPropertiesInventory } from './kingdom-properties-inventory'
import { Button } from '@/components/ui/button'
import { ArrowRightLeft, Clock, RotateCw, Sparkles, Trash2, Check } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useRouter } from "next/navigation"
import { ScrollArea } from "@/components/ui/scroll-area"
import dynamic from 'next/dynamic'
import { KINGDOM_TILES, getRandomItem, getRandomGold, isLucky as isLuckyTile, getRarityColor } from '@/lib/kingdom-tiles'
import { useToast, toast } from '@/components/ui/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { notificationService } from '@/lib/notification-service';
import { KingdomTileItem } from './KingdomTileItem'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { CreatureLayer } from '@/components/creature-layer'
import { AnimatedCharacterSprite } from '@/app/components/AnimatedCharacterSprite'
import {
  KingdomSeason,
  KingdomSeasonSetting,
  SEASON_STORAGE_KEY,
  SEASON_THEMES,
  resolveKingdomSeason,
} from '@/lib/kingdom-seasons'
import { useWeather } from '@/hooks/use-weather'
import { TEXT_CONTENT } from '@/lib/text-content'
import { formatFoodDisplayName } from '@/stores/citizensStore'
import { AnimatePresence, motion } from 'framer-motion'
import { LuckyCelebration } from '@/components/lucky-celebration'
import { checkAndUnlockTileQuests } from '@/lib/tile-quest-service'
import { TileActionSheet } from '@/components/tile-action-sheet'
import { checkMonthlySiegeReset } from '@/lib/siege-engine-utils'
import { getCharacterStats, addToCharacterStat } from '@/lib/character-stats-service'
import { useGameStore } from '@/stores/game-store'

// Dynamic lazy-loaded modals to eliminate hundreds of KB from initial page chunk
import { KingdomTileModal } from './kingdom-tile-modal';
const ZenMeditateModal = dynamic(() => import('./kingdom/ZenMeditateModal').then(m => m.ZenMeditateModal), { ssr: false });
import { KingdomSummaryModal } from './kingdom-summary-modal';
const FortuneTellerModal = dynamic(() => import('./fortune-teller-modal').then(m => m.FortuneTellerModal), { ssr: false });
const PrisonModal = dynamic(() => import('@/components/kingdom/prison-modal').then(m => m.PrisonModal), { ssr: false });
const ApothecaModal = dynamic(() => import('@/components/kingdom/apotheca-modal').then(m => m.ApothecaModal), { ssr: false });
const SiegeWorkshopModal = dynamic(() => import('@/components/kingdom/siege-workshop-modal').then(m => m.SiegeWorkshopModal), { ssr: false });
const AbbeyModal = dynamic(() => import('@/components/kingdom/abbey-modal').then(m => m.AbbeyModal), { ssr: false });
const PlankPuzzleModal = dynamic(() => import('./plank-puzzle-modal').then(m => m.PlankPuzzleModal), { ssr: false });
const SpecialTileModal = dynamic(() => import('./special-tile-modal').then(m => m.SpecialTileModal), { ssr: false });
const SewerPipesModal = dynamic(() => import('@/components/minigames/SewerPipesModal').then(m => m.SewerPipesModal), { ssr: false });
const PenguinIceSlideModal = dynamic(() => import('@/components/minigames/PenguinIceSlideModal').then(m => m.PenguinIceSlideModal), { ssr: false });
const JoustingTournamentModal = dynamic(() => import('@/components/jousting-modal').then(m => m.JoustingTournamentModal), { ssr: false });
const SiegeBattleshipModal = dynamic(() => import('@/components/siege-battleships-modal').then(m => m.SiegeBattleshipModal), { ssr: false });
const WaypointPreviewModal = dynamic(() => import('@/components/kingdom/waypoint-preview-modal').then(m => m.WaypointPreviewModal), { ssr: false });
const HabitStoneMonumentModal = dynamic(() => import('@/components/kingdom/habit-stone-monument-modal').then(m => m.HabitStoneMonumentModal), { ssr: false });
import { getActiveEvent } from '@/lib/seasonal-events'
import { getUserScopedItem, setUserScopedItem } from '@/lib/user-scoped-storage'
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager'
import { hapticLight, hapticMedium, hapticSuccess } from '@/lib/haptics'

import { getHealthVitalitySync, getTaxMultiplier } from '@/lib/health-vitality-manager'


// Game managers will be loaded dynamically to keep the initial bundle light
let goldManager: typeof import('@/lib/gold-manager') | null = null;
let expManager: typeof import('@/lib/experience-manager') | null = null;
let invManager: typeof import('@/lib/inventory-manager') | null = null;
let statsService: typeof import('@/lib/character-stats-service') | null = null;

interface GameManagers {
    goldManager: any;
    expManager: any;
    invManager: any;
    statsService: any;
}

/**
 * Load game managers dynamically to keep initial bundle size small
 */
const loadManagers = async (): Promise<GameManagers> => {
    try {
        if (!goldManager) goldManager = await import('../lib/gold-manager') as any;
        if (!expManager) expManager = await import('../lib/experience-manager') as any;
        if (!invManager) invManager = await import('../lib/inventory-manager') as any;
        if (!statsService) statsService = await import('../lib/character-stats-service') as any;
        
        return { 
            goldManager: goldManager!, 
            expManager: expManager!, 
            invManager: invManager!, 
            statsService: statsService! 
        };
    } catch (e) {
        logger.error('Failed to load game managers', e);
        throw e;
    }
};

import { calculateLevelFromExperience } from '@/lib/level-utils';

interface KingdomGridWithTimersProps {
  grid: Tile[][]
  onTilePlace: (x: number, y: number, tile: Tile) => void
  selectedTile: Tile | null
  setSelectedTile: (tile: Tile | null) => void
  onGridExpand?: (newGrid: Tile[][]) => void
  onGridUpdate?: (newGrid: Tile[][]) => void
  onGoldEarned?: (amount: number) => void
  onItemFound?: (item: { image: string; name: string; type: string }) => void
  readOnly?: boolean
  onTileRemove?: (tileId: string) => void
  inventory?: any[]
  onMaterialSpend?: ((itemId: string, quantity: number) => void | Promise<void>) | undefined
  userId?: string | null
  onInventoryUpdate?: ((item: any) => void) | undefined
  onTileMove?: ((updatedGrid: Tile[][], x: number, y: number, tile: Tile) => void) | undefined
  onTileStash?: ((updatedGrid: Tile[][], x: number, y: number, tileId: string) => void) | undefined
  playerLevel?: number
  inventoryItems?: any[] | undefined
  onForgeSuccess?: (() => void) | undefined
}

interface TileTimer {
  x: number
  y: number
  tileId: string
  endTime: number
  isReady: boolean
}

export function KingdomGridWithTimers({
  grid,
  onTilePlace,
  selectedTile,
  setSelectedTile,
  onGridExpand,
  onGridUpdate,
  onGoldEarned,
  onItemFound,
  readOnly = false,
  onTileRemove,
  inventory = [],
  onMaterialSpend,
  userId,
  onInventoryUpdate,
  onTileMove,
  onTileStash,
  playerLevel = 1,
  inventoryItems = [],
  onForgeSuccess,
}: KingdomGridWithTimersProps) {
  const { toast } = useToast()
  const router = useRouter()
  const { weather, getWeatherName, getWeatherDescription } = useWeather()
  const [tileTimers, setTileTimers] = useState<TileTimer[]>([])
  const [clientSkew, setClientSkew] = useState<number>(0)
  const [hoveredTile, setHoveredTile] = useState<{ x: number, y: number } | null>(null)
  const [movingTileSource, setMovingTileSource] = useState<{ x: number, y: number } | null>(null)
  const [focusCategory, setFocusCategory] = useState<string | null>(null)
  const [kingdomPlayerPos, setKingdomPlayerPos] = useState<{ x: number; y: number } | null>(null)
  const lastManualMoveRef = useRef<number>(0)
  const [seasonSetting, setSeasonSetting] = useState<KingdomSeasonSetting>('auto')

  useEffect(() => {
    const syncSeasonFromStorage = () => {
      if (typeof window === 'undefined') return
      const raw = localStorage.getItem(SEASON_STORAGE_KEY)
      if (raw && ['spring', 'summer', 'autumn', 'winter', 'auto'].includes(raw)) {
        setSeasonSetting(raw as KingdomSeasonSetting)
      } else if (raw) {
        setSeasonSetting(resolveKingdomSeason(raw))
      } else {
        setSeasonSetting('auto')
      }
    }
    syncSeasonFromStorage()
    window.addEventListener('kingdom-season-change', syncSeasonFromStorage)
    window.addEventListener('storage', syncSeasonFromStorage)
    return () => {
      window.removeEventListener('kingdom-season-change', syncSeasonFromStorage)
      window.removeEventListener('storage', syncSeasonFromStorage)
    }
  }, [])

  const activeSeason: KingdomSeason = useMemo(
    () => resolveKingdomSeason(seasonSetting),
    [seasonSetting]
  )
  const activeSeasonTheme = SEASON_THEMES[activeSeason]

  const handleSelectSeason = (next: KingdomSeasonSetting) => {
    setSeasonSetting(next)
    if (typeof window !== 'undefined') {
      localStorage.setItem(SEASON_STORAGE_KEY, next)
      window.dispatchEvent(new CustomEvent('kingdom-season-change'))
    }
  }

  // Initialize main character position on Kingdom grid (prefer entrance / castle / road / non-vacant)
  useEffect(() => {
    if (!grid || grid.length === 0 || !grid[0]?.length) return
    const rows = grid.length
    const cols = grid[0].length

    setKingdomPlayerPos((prev) => {
      if (prev && prev.y >= 0 && prev.y < rows && prev.x >= 0 && prev.x < cols) {
        return prev
      }
      const preferredOrder = ['entrance', 'castle', 'daily-hub', 'dailyhub', 'daily_hub', 'town-hall', 'town_hall', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad']
      for (const targetType of preferredOrder) {
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const t = grid[y]?.[x]?.type?.toLowerCase()
            if (t === targetType) return { x, y }
          }
        }
      }
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const t = grid[y]?.[x]?.type?.toLowerCase()
          if (t && t !== 'vacant' && t !== 'empty') return { x, y }
        }
      }
      return { x: Math.floor(cols / 2), y: Math.floor(rows / 2) }
    })
  }, [grid])

  // Keyboard (Arrow / WASD) movement for main character on Kingdom grid
  useEffect(() => {
    if (!grid || grid.length === 0 || !grid[0]?.length) return
    const rows = grid.length
    const cols = grid[0].length

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) {
        return
      }
      let dx = 0
      let dy = 0
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': dy = -1; break
        case 'ArrowDown': case 's': case 'S': dy = 1; break
        case 'ArrowLeft': case 'a': case 'A': dx = -1; break
        case 'ArrowRight': case 'd': case 'D': dx = 1; break
        default: return
      }
      e.preventDefault()
      lastManualMoveRef.current = Date.now()
      setKingdomPlayerPos((prev) => {
        if (!prev) return prev
        const nx = Math.max(0, Math.min(cols - 1, prev.x + dx))
        const ny = Math.max(0, Math.min(rows - 1, prev.y + dy))
        return (nx === prev.x && ny === prev.y) ? prev : { x: nx, y: ny }
      })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [grid])

  // Gentle idle patrol across Kingdom tiles when player isn't actively steering
  useEffect(() => {
    if (!grid || grid.length === 0 || !grid[0]?.length) return
    const rows = grid.length
    const cols = grid[0].length

    const interval = setInterval(() => {
      if (Date.now() - lastManualMoveRef.current < 10000) return
      setKingdomPlayerPos((prev) => {
        if (!prev) return prev
        const dirs = [
          { x: prev.x + 1, y: prev.y },
          { x: prev.x - 1, y: prev.y },
          { x: prev.x, y: prev.y + 1 },
          { x: prev.x, y: prev.y - 1 },
        ].filter((p) => p.x >= 0 && p.x < cols && p.y >= 0 && p.y < rows)

        if (dirs.length === 0) return prev
        const builtNeighbors = dirs.filter((p) => {
          const t = grid[p.y]?.[p.x]?.type?.toLowerCase()
          return t && t !== 'vacant' && t !== 'empty'
        })
        const pool = builtNeighbors.length > 0 ? builtNeighbors : dirs
        return pool[Math.floor(Math.random() * pool.length)] || prev
      })
    }, 5500)

    return () => clearInterval(interval)
  }, [grid])

  const sanctuaryMode = useGameStore(s => s.sanctuaryMode)
  const setSanctuaryMode = useGameStore(s => s.setSanctuaryMode)

  // -- Hoisted Properties Search/Logic for Type Safety --
  // Seasonal event flags (hoisted for property filtering and calendar automation)
  const getWinterActive = () => {
    if (typeof window !== 'undefined') {
      const override = localStorage.getItem("active-seasonal-event-override");
      if (override && override !== 'auto') {
        return override === 'christmas' || override === 'newyear';
      }
    }
    const m = new Date().getMonth();
    return m === 11 || m === 0; // December or January
  };

  const getHarvestActive = () => {
    if (typeof window !== 'undefined') {
      const override = localStorage.getItem("active-seasonal-event-override");
      if (override && override !== 'auto') {
        return override === 'harvest' || override === 'halloween';
      }
    }
    const m = new Date().getMonth();
    return m === 8 || m === 9; // September or October
  };

  const [winterFestivalActive, setWinterFestivalActive] = useState(getWinterActive);
  const [harvestFestivalActive, setHarvestFestivalActive] = useState(getHarvestActive);

  const getSpringActive = () => {
    if (typeof window !== 'undefined') {
      const override = localStorage.getItem("active-seasonal-event-override");
      if (override && override !== 'auto') return override === 'spring' || override === 'easter';
    }
    const m = new Date().getMonth();
    return m === 2 || m === 3;
  };

  const getSolsticeActive = () => {
    if (typeof window !== 'undefined') {
      const override = localStorage.getItem("active-seasonal-event-override");
      if (override && override !== 'auto') return override === 'solstice' || override === 'firefly';
    }
    const m = new Date().getMonth();
    return m === 5 || m === 6;
  };

  const getForgeActive = () => {
    if (typeof window !== 'undefined') {
      const override = localStorage.getItem("active-seasonal-event-override");
      if (override && override !== 'auto') return override === 'forge_fire';
    }
    const m = new Date().getMonth();
    return m === 7;
  };

  const [springActive, setSpringActive] = useState(getSpringActive);
  const [solsticeActive, setSolsticeActive] = useState(getSolsticeActive);
  const [forgeActive, setForgeActive] = useState(getForgeActive);

  // Synchronize seasonal flags when settings or storage updates
  useEffect(() => {
    const updateEvents = () => {
      setWinterFestivalActive(getWinterActive());
      setHarvestFestivalActive(getHarvestActive());
      setSpringActive(getSpringActive());
      setSolsticeActive(getSolsticeActive());
      setForgeActive(getForgeActive());
    };

    updateEvents();
    window.addEventListener('seasonal-hunt:updated', updateEvents);
    window.addEventListener('storage', updateEvents);
    return () => {
      window.removeEventListener('seasonal-hunt:updated', updateEvents);
      window.removeEventListener('storage', updateEvents);
    };
  }, []);

  const activeEvent = useMemo(() => {
    return getActiveEvent(winterFestivalActive, harvestFestivalActive)
  }, [winterFestivalActive, harvestFestivalActive])

  const [propertyInventory, setPropertyInventory] = useState(() => {
    // Metadata for UI categorization and locking
    const METADATA: Record<string, { category: string, levelRequired: number, isSeasonal?: boolean, eventType?: string }> = {
      house: { category: 'basic', levelRequired: 1 },
      well: { category: 'basic', levelRequired: 1 },
      pond: { category: 'basic', levelRequired: 1 },
      vegetables: { category: 'basic', levelRequired: 1 },
      'market-stalls': { category: 'commerce', levelRequired: 1 },
      grocery: { category: 'commerce', levelRequired: 1 },
      bakery: { category: 'commerce', levelRequired: 1, isSeasonal: true, eventType: 'harvest' },
      brewery: { category: 'commerce', levelRequired: 2, isSeasonal: true, eventType: 'harvest' },
      blacksmith: { category: 'production', levelRequired: 1 },
      sawmill: { category: 'production', levelRequired: 2 },
      windmill: { category: 'production', levelRequired: 2 },
      stable: { category: 'production', levelRequired: 1 },
      'harvest-barn': { category: 'production', levelRequired: 2, isSeasonal: true, eventType: 'harvest' },
      inn: { category: 'entertainment', levelRequired: 1 },
      'snowy-inn': { category: 'entertainment', levelRequired: 1, isSeasonal: true, eventType: 'winter' },
      foodcourt: { category: 'entertainment', levelRequired: 2 },
      'training-grounds': { category: 'entertainment', levelRequired: 2 },
      'jousting': { category: 'entertainment', levelRequired: 3 },
      'fireworks-stand': { category: 'entertainment', levelRequired: 1, isSeasonal: true, eventType: 'winter' },
      'pumpkin-patch': { category: 'basic', levelRequired: 1, isSeasonal: true, eventType: 'harvest' },
      'winter-fountain': { category: 'basic', levelRequired: 1, isSeasonal: true, eventType: 'winter' },
      'ice-sculpture': { category: 'basic', levelRequired: 1, isSeasonal: true, eventType: 'winter' },
      'spring-park': { category: 'basic', levelRequired: 1, isSeasonal: true, eventType: 'spring' },
      'solstice-altar': { category: 'advanced', levelRequired: 1, isSeasonal: true, eventType: 'solstice' },
      'royal-forge': { category: 'production', levelRequired: 1, isSeasonal: true, eventType: 'forge' },
      library: { category: 'advanced', levelRequired: 3 },
      temple: { category: 'advanced', levelRequired: 3 },
      fountain: { category: 'advanced', levelRequired: 2 },
      archery: { category: 'advanced', levelRequired: 2 },
      watchtower: { category: 'advanced', levelRequired: 3 },
      mansion: { category: 'prestige', levelRequired: 4 },
      mayor: { category: 'prestige', levelRequired: 5 },
      castle: { category: 'prestige', levelRequired: 5 },
      wizard: { category: 'prestige', levelRequired: 4 },
      farmland: { category: 'production', levelRequired: 2 },
      jungle: { category: 'adventure', levelRequired: 3 },
      ruins: { category: 'adventure', levelRequired: 4 },
      oasis: { category: 'adventure', levelRequired: 5 },
      coral_reef: { category: 'adventure', levelRequired: 6 },
      graveyard: { category: 'mystic', levelRequired: 7 },
      crystal_cavern: { category: 'mystic', levelRequired: 8 },
      floating_island: { category: 'mystic', levelRequired: 10 },
      'zen-garden': { category: 'mystic', levelRequired: 1 },
      'daily-hub': { category: 'advanced', levelRequired: 1 },
      prison: { category: 'advanced', levelRequired: 5 },
      apotheca: { category: 'advanced', levelRequired: 5 },
      waterway_canal: { category: 'basic', levelRequired: 1 },
      astral_citadel_monument: { category: 'prestige', levelRequired: 1 },
      serene_lake: { category: 'basic', levelRequired: 1 },
      mystic_bazaar: { category: 'mystic', levelRequired: 1 },
      airship_harbor: { category: 'advanced', levelRequired: 1 },
      housecup: { category: 'mystic', levelRequired: 1 },
      observatory: { category: 'advanced', levelRequired: 1 },
      hall_of_champions: { category: 'prestige', levelRequired: 1 },
      titan_watchtower: { category: 'advanced', levelRequired: 1 },
      siege_catapult: { category: 'siege', levelRequired: 1 },
      siege_scorpion: { category: 'siege', levelRequired: 1 },
      siege_battering_ram: { category: 'siege', levelRequired: 1 },
      siege_trebuchet: { category: 'siege', levelRequired: 1 },
      siege_tower: { category: 'siege', levelRequired: 1 },
      siege_flame_ballista: { category: 'siege', levelRequired: 1 },
      siege_spring_cannon: { category: 'siege', levelRequired: 1 },
      siege_ether_mortar: { category: 'siege', levelRequired: 1 },
      siege_dragon_mortar: { category: 'siege', levelRequired: 1 },
      siege_astral_projector: { category: 'siege', levelRequired: 1 },
    };

    return KINGDOM_TILES.map(tile => {
      const meta = METADATA[tile.id] || { category: 'misc', levelRequired: tile.levelRequired || 1 };
      return {
        id: tile.id,
        name: tile.name,
        image: tile.image,
        cost: tile.cost || 0,
        tokenCost: tile.tokenCost,
        materialCost: tile.materialCost,
        levelRequired: meta.levelRequired || tile.levelRequired || 1,
        costType: 'gold', 
        quantity: 0,
        isSeasonal: meta.isSeasonal || false,
        eventType: meta.eventType,
        category: meta.category
      };
    });
  });

  // Sync property inventory with user inventory and sandbox inventory
  const syncPropertyInventory = useCallback(() => {
    const localSandbox = (() => {
      try { return JSON.parse(localStorage.getItem('sandbox-inventory') || '{}'); }
      catch { return {}; }
    })();

    setPropertyInventory(prev => {
      const inventoryMap = new Map<string, number>();
      if (inventory) {
        inventory.forEach(i => {
          if (!i) return;
          const q = i.quantity || 0;
          if (i.id) {
            inventoryMap.set(i.id, q);
            inventoryMap.set(i.id.toLowerCase(), q);
            inventoryMap.set(i.id.replace(/-/g, '_'), q);
            inventoryMap.set(i.id.replace(/_/g, '-'), q);
            if (i.id.endsWith('-item')) {
              inventoryMap.set(i.id.replace('-item', ''), q);
            }
          }
          if (i.name) {
            inventoryMap.set(i.name.toLowerCase(), q);
          }
        });
      }

      return prev.map(prop => {
        const hasKey = inventoryMap.has(prop.id) || 
                       inventoryMap.has(prop.id.toLowerCase()) || 
                       inventoryMap.has(prop.id.replace(/-/g, '_')) || 
                       inventoryMap.has(prop.id.replace(/_/g, '-')) || 
                       (prop.name && inventoryMap.has(prop.name.toLowerCase()));
        
        const mappedQty = inventoryMap.get(prop.id) ??
          inventoryMap.get(prop.id.toLowerCase()) ??
          inventoryMap.get(prop.id.replace(/-/g, '_')) ??
          inventoryMap.get(prop.id.replace(/_/g, '-')) ??
          (prop.name ? inventoryMap.get(prop.name.toLowerCase()) : undefined);

        const claimedWeapons = (() => {
          try { return JSON.parse(localStorage.getItem('claimed-siege-weapons') || '[]'); }
          catch { return []; }
        })();

        let isPlacedOnGrid = false;
        if (Array.isArray(grid)) {
          grid.forEach(row => {
            if (Array.isArray(row)) {
              row.forEach(t => {
                if (t?.placedSiegeEngine?.id === prop.id || t?.placedSiegeEngine?.type === prop.id) {
                  isPlacedOnGrid = true;
                }
              });
            }
          });
        }

        const isClaimed = claimedWeapons.includes(prop.id) || (localSandbox[prop.id] || 0) > 0;

        const sandboxQty = prop.id.startsWith('siege_') && prop.id !== 'siege_workshop'
          ? (localSandbox[prop.id] !== undefined ? localSandbox[prop.id] : (isClaimed ? (isPlacedOnGrid ? 0 : 1) : 0))
          : 0;

        const qty = (prop.id.startsWith('siege_') && prop.id !== 'siege_workshop')
          ? sandboxQty
          : (hasKey && mappedQty !== undefined ? mappedQty : (prop.quantity || 0));

        return {
          ...prop,
          quantity: qty
        };
      });
    });
  }, [inventory, grid]);

  useEffect(() => {
    const { gridUpdated, newGrid } = checkMonthlySiegeReset(grid);
    if (gridUpdated && newGrid && onGridUpdate) {
      onGridUpdate(newGrid);
    }
    syncPropertyInventory();
  }, [inventory, syncPropertyInventory, grid, onGridUpdate]);

  useEffect(() => {
    window.addEventListener('inventory-updated', syncPropertyInventory);
    window.addEventListener('tile-inventory-update', syncPropertyInventory);
    window.addEventListener('add-realm-tile-inventory', syncPropertyInventory);
    window.addEventListener('storage', syncPropertyInventory);
    return () => {
      window.removeEventListener('inventory-updated', syncPropertyInventory);
      window.removeEventListener('tile-inventory-update', syncPropertyInventory);
      window.removeEventListener('add-realm-tile-inventory', syncPropertyInventory);
      window.removeEventListener('storage', syncPropertyInventory);
    };
  }, [syncPropertyInventory]);

  const availableProperties = useMemo(() => {
    return propertyInventory.filter(property => {
      if (!property.isSeasonal) return true;
      if (property.eventType === 'winter') return winterFestivalActive;
      if (property.eventType === 'harvest') return harvestFestivalActive;
      if (property.eventType === 'spring') return springActive;
      if (property.eventType === 'solstice') return solsticeActive;
      if (property.eventType === 'forge') return forgeActive;
      return false;
    });
  }, [propertyInventory, winterFestivalActive, harvestFestivalActive, springActive, solsticeActive, forgeActive]);

  const [selectedInventoryTile, setSelectedInventoryTile] = useState<typeof propertyInventory[0] | null>(null)
  const [selectedProperty, setSelectedProperty] = useState<typeof propertyInventory[0] | null>(null)
  const [placementMode, setPlacementMode] = useState(false)

  // Memoize callback to prevent infinite loops in LuckyCelebration useEffect
  const handleLuckyComplete = useCallback(() => {
    setLuckyCelebrationAmount(null);
    setShowModal(true);
  }, []);

  // Helper to calculate placement score for hints
  const getPlacementHint = (x: number, y: number, tileType: string) => {
    const neighbors = [
      grid[y - 1]?.[x],
      grid[y + 1]?.[x],
      grid[y]?.[x - 1],
      grid[y]?.[x + 1]
    ].filter(Boolean);

    let score = 'average';
    let reason = '';

    if (tileType === 'farm') {
      if (neighbors.some(n => n?.type === 'water')) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.farm.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.farm.bad;
      }
    } else if (tileType === 'lumber_mill') {
      if (neighbors.some(n => n?.type === 'forest')) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.lumber_mill.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.lumber_mill.bad;
      }
    } else if (tileType === 'market') {
      const houseCount = neighbors.filter(n =>
        n?.type === 'house' || n?.type === 'mansion' || n?.type === 'cottage'
      ).length;
      if (houseCount > 0) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.market.good.replace('{percent}', (10 * houseCount).toString());
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.market.bad;
      }
    } else if (tileType === 'castle') {
      const hasSpace = neighbors.length >= 4;
      if (hasSpace) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.castle.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.castle.bad;
      }
    } else if (tileType === 'well' || tileType === 'fountain' || tileType === 'fisherman') {
      if (neighbors.some(n => n?.type === 'water')) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.waterBuildings.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.waterBuildings.bad;
      }
    } else if (tileType === 'blacksmith') {
      if (neighbors.some(n => n?.type === 'mountain' || n?.type === 'lava')) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.blacksmith.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.blacksmith.bad;
      }
    } else if (tileType === 'sawmill') {
      if (neighbors.some(n => n?.type === 'forest')) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.sawmill.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.sawmill.bad;
      }
    } else if (tileType === 'library' || tileType === 'wizard') {
      if (neighbors.some(n => n?.type === 'ice' || n?.type === 'mountain')) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.magic.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.magic.bad;
      }
    } else if (['inn', 'bakery', 'grocery', 'foodcourt'].includes(tileType)) {
      const residentCount = neighbors.filter(n =>
        n?.type === 'house' || n?.type === 'mansion' || n?.type === 'cottage' || n?.type === 'town' || n?.type === 'city'
      ).length;
      if (residentCount > 0) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.commercial.good.replace('{percent}', (10 * residentCount).toString());
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.commercial.bad;
      }
    } else if (['vegetables', 'pumpkin_patch'].includes(tileType)) {
      if (neighbors.some(n => n?.type === 'water' || n?.type === 'grass')) {
        score = 'good';
        reason = TEXT_CONTENT.kingdomGrid.placementHints.crops.good;
      } else {
        reason = TEXT_CONTENT.kingdomGrid.placementHints.crops.bad;
      }
    } else {
      // Default for other buildings
      reason = TEXT_CONTENT.kingdomGrid.placementHints.default.replace('{tile}', tileType.replace('_', ' '));
    }

    return { score, reason };
    return { score, reason };
  };

  // Helper to extract the base type of a tile robustly
  const getBaseType = (n: any) => {
    if (!n) return '';
    return (n.type || n.id?.split('-')[0] || '').toLowerCase();
  };

  // Helper to calculate exact adjacency bonus multiplier
  const calculateAdjacencyBonus = (x: number, y: number, tileType: string): number => {
    const neighbors = [
      grid[y - 1]?.[x],
      grid[y + 1]?.[x],
      grid[y]?.[x - 1],
      grid[y]?.[x + 1]
    ].filter(Boolean);

    let bonus = 0;
    const baseTileType = (tileType.split('-')[0] || '').toLowerCase();

    if (baseTileType === 'farm' && neighbors.some(n => getBaseType(n) === 'water')) {
      bonus = 0.2;
    } else if (baseTileType === 'lumber_mill' && neighbors.some(n => getBaseType(n) === 'forest')) {
      bonus = 0.2;
    } else if (baseTileType === 'market') {
      const houseCount = neighbors.filter(n =>
        ['house', 'mansion', 'cottage'].includes(getBaseType(n))
      ).length;
      bonus = 0.1 * houseCount;
    } else if (['well', 'fountain', 'fisherman'].includes(baseTileType) && neighbors.some(n => getBaseType(n) === 'water')) {
      bonus = 0.2; // +20% next to water
    } else if (baseTileType === 'blacksmith' && neighbors.some(n => ['mountain', 'lava'].includes(getBaseType(n)))) {
      bonus = 0.25;
    } else if (baseTileType === 'sawmill' && neighbors.some(n => getBaseType(n) === 'forest')) {
      bonus = 0.2;
    } else if (['library', 'wizard'].includes(baseTileType) && neighbors.some(n => ['ice', 'mountain'].includes(getBaseType(n)))) {
      bonus = 0.3;
    } else if (['inn', 'bakery', 'grocery', 'foodcourt'].includes(baseTileType)) {
      const residentCount = neighbors.filter(n =>
        ['house', 'mansion', 'cottage', 'town', 'city'].includes(getBaseType(n))
      ).length;
      bonus = 0.1 * residentCount;
    } else if (['vegetables', 'pumpkin_patch'].includes(baseTileType) && neighbors.some(n => ['water', 'grass'].includes(getBaseType(n)))) {
      bonus = 0.15;
    }

    return 1 + bonus;
  };
  const [zenModalOpen, setZenModalOpen] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [modalData, setModalData] = useState<{
    tileName: string
    goldEarned: number
    itemFound?: {
      image: string
      name: string
      type: string
    } | undefined
    isLucky: boolean
    message: string
  } | null>(null)

  // State for lucky celebration
  const [luckyCelebrationAmount, setLuckyCelebrationAmount] = useState<number | null>(null)

  // State for mobile action sheet
  const [actionSheetOpen, setActionSheetOpen] = useState(false)
  const [actionSheetTile, setActionSheetTile] = useState<{ tile: Tile; x: number; y: number; timer?: TileTimer } | null>(null)

  const [fortuneModalOpen, setFortuneModalOpen] = useState(false);
  const [fortuneTileData, setFortuneTileData] = useState<{x: number, y: number, tileId: string} | null>(null);
  const [prisonModalOpen, setPrisonModalOpen] = useState(false);
  const [apothecaModalOpen, setApothecaModalOpen] = useState(false);
  const [siegeWorkshopModalOpen, setSiegeWorkshopModalOpen] = useState(false);
  const [abbeyModalOpen, setAbbeyModalOpen] = useState(false);
  const [plankModalOpen, setPlankModalOpen] = useState(false);
  const [plankTileData, setPlankTileData] = useState<{ x: number, y: number } | null>(null);
  const [specialModalOpen, setSpecialModalOpen] = useState(false);
  const [specialTileData, setSpecialTileData] = useState<{ x: number, y: number, tile: Tile, timer: TileTimer | undefined } | null>(null);
  const [waypointModalOpen, setWaypointModalOpen] = useState(false);
  const [selectedWaypointTileType, setSelectedWaypointTileType] = useState<string | null>(null);

  const [sewerModalOpen, setSewerModalOpen] = useState(false);
  const [penguinModalOpen, setPenguinModalOpen] = useState(false);
  const [joustModalOpen, setJoustModalOpen] = useState(false);
  const [catapultModalOpen, setCatapultModalOpen] = useState(false);
  const [stoneMonumentModalOpen, setStoneMonumentModalOpen] = useState(false);

  // Listen for external minigame open requests
  useEffect(() => {
    const handleOpenPlank = () => {
      setPlankModalOpen(true);
    };
    const handleOpenSewer = () => {
      setSewerModalOpen(true);
    };
    const handleOpenPenguin = () => {
      setPenguinModalOpen(true);
    };
    const handleOpenJoust = () => {
      setJoustModalOpen(true);
    };
    const handleOpenCatapult = () => {
      setCatapultModalOpen(true);
    };
    window.addEventListener('open-plank-labyrinth', handleOpenPlank);
    window.addEventListener('open-sewer-minigame', handleOpenSewer);
    window.addEventListener('open-penguin-minigame', handleOpenPenguin);
    window.addEventListener('open-jousting-minigame', handleOpenJoust);
    window.addEventListener('open-catapult-siege-minigame', handleOpenCatapult);
    return () => {
      window.removeEventListener('open-plank-labyrinth', handleOpenPlank);
      window.removeEventListener('open-sewer-minigame', handleOpenSewer);
      window.removeEventListener('open-penguin-minigame', handleOpenPenguin);
      window.removeEventListener('open-jousting-minigame', handleOpenJoust);
      window.removeEventListener('open-catapult-siege-minigame', handleOpenCatapult);
    };
  }, []);

  // Batch collection state
  const [showSummaryModal, setShowSummaryModal] = useState(false)
  const [summaryRewards, setSummaryRewards] = useState<any[]>([])

  // Add missing state for expand functionality
  const [propertiesOpen, setPropertiesOpen] = useState(false)
  const [propertyTab, setPropertyTab] = useState<'place' | 'buy'>('place')
  const [kingdomExpansions, setKingdomExpansions] = useState(0)
  const [buildTokens, setBuildTokens] = useState(0)
  const [pendingHabits, setPendingHabits] = useState<string[]>([]) // List of building types with incomplete quests
  const [placementRotation, setPlacementRotation] = useState<number>(0)

  const readyTimersCount = useMemo(() => {
    return tileTimers.filter(t => {
      const tile = grid[t.y]?.[t.x];
      const type = tile?.type?.toLowerCase() || '';
      const ktile = KINGDOM_TILES.find(kt => kt.id === type);
      const isNonProducer = (ktile && ktile.timerMinutes === 0) ||
        ['vacant', 'empty', 'path', 'dirt-path', 'road', 'cobblestone', 'water', 'grass', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad', 'wall', 'fountain', 'monument', 'statue', 'waterway_canal'].includes(type) ||
        type.includes('road') || type.includes('path') || type.includes('cobble') || type.includes('dirt');
      const isMinigame = ['dungeon', 'dungeon-keep', 'plank-labyrinth', 'labyrinth', 'plank_labyrinth', 'fortune_teller', 'fortune-teller', 'zen-garden', 'zen_garden'].includes(type);
      return !isNonProducer && !isMinigame && (t.isReady || Date.now() >= t.endTime);
    }).length;
  }, [tileTimers, grid]);

  const handleCollectAllTaxes = useCallback(() => {
    if (readyTimersCount === 0) {
      toast({
        title: "No Taxes Ready",
        description: "All properties are actively producing. Check back soon!",
      });
      return;
    }

    const goldPerProperty = 150;
    const totalGoldHarvested = readyTimersCount * goldPerProperty;
    const now = Date.now();

    setTileTimers(prev => prev.map(t => {
      const tile = grid[t.y]?.[t.x];
      const type = tile?.type?.toLowerCase() || '';
      const ktile = KINGDOM_TILES.find(kt => kt.id === type);
      const isNonProducer = (ktile && ktile.timerMinutes === 0) ||
        ['vacant', 'empty', 'path', 'dirt-path', 'road', 'cobblestone', 'water', 'grass', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad', 'wall', 'fountain', 'monument', 'statue', 'waterway_canal'].includes(type) ||
        type.includes('road') || type.includes('path') || type.includes('cobble') || type.includes('dirt');
      const isMinigame = ['dungeon', 'dungeon-keep', 'plank-labyrinth', 'labyrinth', 'plank_labyrinth', 'fortune_teller', 'fortune-teller', 'zen-garden', 'zen_garden'].includes(type);
      if (!isNonProducer && !isMinigame && (t.isReady || now >= t.endTime)) {
        return { ...t, endTime: now + (30 * 60 * 1000), isReady: false };
      }
      return t;
    }));

    import('canvas-confetti').then(m => m.default({ particleCount: 80, spread: 80, origin: { y: 0.5 } })).catch(() => {});
    setLuckyCelebrationAmount(totalGoldHarvested);
    toast({
      title: "🪙 Kingdom Taxes & District Production Collected!",
      description: `Harvested ${totalGoldHarvested.toLocaleString()} Gold & ${readyTimersCount * 2} Essences across Blacksmith, Lumber & Mystic Settlement Districts!`,
    });
  }, [readyTimersCount, grid, toast]);
  const [chaosRiftTiles, setChaosRiftTiles] = useState<Set<string>>(new Set()) // Set of tile IDs with chaos rift overlay
  const [momentumState, setMomentumState] = useState<'high' | 'neutral' | 'low'>('neutral')

  // Producer tile types that can receive a chaos rift
  const PRODUCER_TILE_TYPES = [
    'blacksmith', 'sawmill', 'windmill', 'farm', 'lumber_mill', 'market',
    'bakery', 'brewery', 'stable', 'harvest-barn', 'well', 'fisherman',
    'fountain', 'grocery', 'foodcourt', 'vegetables', 'farmland', 'inn',
    'market-stalls', 'house', 'mansion', 'castle'
  ]

  // Fetch Quest Status for Habit Indicators & Chaos Rift
  useEffect(() => {
    const fetchQuests = async () => {
      try {
        const res = await fetch('/api/quests');
        if (res.ok) {
          const quests = await res.json();
          const pending: string[] = [];
          
          // Safety check: ensure quests is an array
          if (Array.isArray(quests)) {
            // Check for specific quest-building links
            const hasPendingMeditation = quests.some((q: any) => (q.name === 'Meditation' || q.name === 'Daily Meditation') && !q.completed);
            if (hasPendingMeditation) pending.push('zen-garden');

            // --- CHAOS RIFT & MOMENTUM LOGIC ---
            // Count daily quests that were NOT completed today
            const dailyQuests = quests.filter((q: any) => q.mandate_period === 'daily' || !q.mandate_period);
            const missedDailyCount = dailyQuests.filter((q: any) => !q.completed).length;
            const completedDailyCount = dailyQuests.filter((q: any) => q.completed).length;
            
            // Calculate Momentum Score
            const totalDaily = missedDailyCount + completedDailyCount;
            if (totalDaily > 0) {
              const completionRatio = completedDailyCount / totalDaily;
              if (completionRatio >= 0.8) setMomentumState('high');
              else if (completionRatio <= 0.3) setMomentumState('low');
              else setMomentumState('neutral');
            }

            // In Sanctuary mode, we do not spawn chaos rifts
            if (missedDailyCount > 10 && !useGameStore.getState().sanctuaryMode) {
              // Find all producer tiles currently placed on the grid
              const producerTilesOnGrid: { tileId: string }[] = [];
              grid.forEach(row => {
                row?.forEach(tile => {
                  if (tile && PRODUCER_TILE_TYPES.includes(tile.type?.toLowerCase()) && tile.type !== 'vacant') {
                    producerTilesOnGrid.push({ tileId: tile.id });
                  }
                });
              });

              if (producerTilesOnGrid.length > 0) {
                // Pick one random producer tile to receive the rift
                const randomIdx = Math.floor(Math.random() * producerTilesOnGrid.length);
                const chosen = producerTilesOnGrid[randomIdx];
                if (chosen) {
                  setChaosRiftTiles(new Set([chosen.tileId]));
                  logger.warn(`[Kingdom] Chaos Rift triggered on tile ${chosen.tileId} (${missedDailyCount} missed habits)`);
                }
              }
            } else {
              // Clear chaos rifts if habits are back on track or Sanctuary mode is active
              setChaosRiftTiles(prev => (prev.size > 0 ? new Set() : prev));
            }
          }
          
          setPendingHabits(pending);
        }
      } catch (e) {
        logger.error('Failed to fetch quests for indicators:', e);
      }
    };

    // Refresh periodically when tab is visible
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden) {
        fetchQuests();
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [grid]);

  // Auto-unlock daily quests when Zen Garden or Combat tiles are present on map
  useEffect(() => {
    if (grid && Array.isArray(grid) && grid.length > 0) {
      checkAndUnlockTileQuests(grid);
    }
  }, [grid]);

  // Broadcast ready tax collection count to header (Property tiles like pond, farm, house, sawmill, etc.; excluding roads & minigames)
  useEffect(() => {
    if (typeof window !== 'undefined' && Array.isArray(tileTimers) && Array.isArray(grid)) {
      const readyCount = tileTimers.filter((t: any) => {
        if (!t.isReady && (!t.endTime || Date.now() < t.endTime)) return false;
        const tile = grid[t.y]?.[t.x];
        if (!tile || tile.type === 'vacant' || tile.type === 'empty') return false;
        const tileTypeLower = (tile.type || '').toLowerCase();
        
        // Exclude minigames
        const isMinigame = ['dungeon', 'dungeon-keep', 'plank-labyrinth', 'labyrinth', 'plank_labyrinth', 'fortune_teller', 'fortune-teller', 'zen-garden', 'zen_garden'].some(m => tileTypeLower.includes(m));
        if (isMinigame) return false;

        // Exclude roads and paths
        const isRoadOrPath = tileTypeLower.includes('road') || tileTypeLower.includes('path') || tileTypeLower.includes('cobble');
        if (isRoadOrPath) return false;

        const kingdomTile = KINGDOM_TILES.find(kt =>
          kt.id === tileTypeLower ||
          kt.name.toLowerCase() === tile.name.toLowerCase() ||
          kt.image === tile.image
        );
        return kingdomTile && kingdomTile.timerMinutes > 0;
      }).length;

      window.dispatchEvent(new CustomEvent('kingdom-taxes-count-update', { detail: { count: readyCount } }));
    }
  }, [tileTimers, grid]);
  // Tiles affected by winter event bonus
  const WINTER_EVENT_TILE_IDS = new Set([
    'winter-fountain',
    'snowy-inn',
    'ice-sculpture',
    'fireworks-stand'
  ])
  // Tiles affected by harvest event bonus
  const HARVEST_EVENT_TILE_IDS = new Set([
    'harvest-barn',
    'pumpkin-patch',
    'bakery',
    'brewery'
  ])

  // Retry helper to mitigate auth races and transient 502 Nginx gateway errors
  const fetchAuthRetry = async (input: RequestInfo | URL, init?: RequestInit, attempts: number = 2): Promise<Response> => {
    let lastError: any = null
    for (let i = 0; i < attempts; i++) {
      try {
        const res = await fetchWithAuth(input, init)
        if (res && res.ok) return res
        // For 401/403 or transient 5xx, retry once with backoff
        if (res && (res.status === 401 || res.status === 403 || res.status >= 500) && i < attempts - 1) {
          await new Promise(r => setTimeout(r, (i + 1) * 350))
          continue
        }
        return res
      } catch (e) {
        lastError = e
        if (i < attempts - 1) await new Promise(r => setTimeout(r, (i + 1) * 350))
      }
    }
    throw lastError || new Error('Request failed')
  }

  // Consolidate character stats loading (Expansions, Tokens, Level)
  // Consolidate character stats loading (Expansions, Tokens, Level)
  useEffect(() => {
    // Function to load stats from local state only (safe for event listeners)
    const loadLocalStats = async () => {
      try {
        const { statsService } = await loadManagers();
        const stats = statsService.getCharacterStats()

        setKingdomExpansions(stats.kingdom_expansions || 0)
        setBuildTokens(stats.build_tokens || 0)
        // Level is now updated upstream via stats refresh
      } catch (error) {
        logger.warn('[Kingdom] Failed to load local character data:', error)
      }
    }

    // Initial sequence: Load local, then fetch fresh from server ONCE
    const init = async () => {
      await loadLocalStats()

      try {
        // This will fetch from server, merge, and emit 'character-stats-update'
        const { statsService } = await loadManagers();
        await statsService.fetchFreshCharacterStats()
      } catch (error) {
        logger.warn('[Kingdom] Failed to fetch fresh stats:', error)
      }
    }

    init()

    // Listen for updates - ONLY reload local stats, DO NOT fetch again
    const handleStatsUpdate = () => loadLocalStats()
    const handleXPUpdate = () => loadLocalStats()

    window.addEventListener('character-stats-update', handleStatsUpdate)
    window.addEventListener('xp-update', handleXPUpdate)
    window.addEventListener('gold-update', handleStatsUpdate)

    return () => {
      window.removeEventListener('character-stats-update', handleStatsUpdate)
      window.removeEventListener('xp-update', handleXPUpdate)
      window.removeEventListener('gold-update', handleStatsUpdate)
    }
  }, [])

  // Load simple event flags from game settings (per-user)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetchAuthRetry('/api/game-settings?key=winter_festival_active', { method: 'GET' })
        if (res && res.ok) {
          const json = await res.json()
          const valueRaw = json?.data?.[0]?.setting_value
          const normalized = String(valueRaw).toLowerCase().trim()
          setWinterFestivalActive(normalized === 'true' || normalized === '1' || normalized === 'yes')
        }
      } catch {
        // ignore; default remains false
      }
    })()
  }, [])

  // Load simple event flags from game settings (per-user)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetchAuthRetry('/api/game-settings?key=harvest_festival_active', { method: 'GET' })
        if (res && res.ok) {
          const json = await res.json()
          const valueRaw = json?.data?.[0]?.setting_value
          const normalized = String(valueRaw).toLowerCase().trim()
          setHarvestFestivalActive(normalized === 'true' || normalized === '1' || normalized === 'yes')
        }
      } catch {
        // ignore; default remains false
      }
    })()
  }, [])

  // Listen for event flag changes from stored data page
  useEffect(() => {
    const handleWinterFestivalToggle = (event: CustomEvent) => {
      setWinterFestivalActive(event.detail.active);
    };

    const handleHarvestFestivalToggle = (event: CustomEvent) => {
      setHarvestFestivalActive(event.detail.active);
    };

    // Immediately fetch current event flag values from database
    const fetchCurrentEventFlags = async () => {
      try {
        // Fetch winter festival status
        const winterResponse = await fetchWithAuth('/api/game-settings?key=winter_festival_active');
        if (winterResponse.ok) {
          const winterData = await winterResponse.json();
          const winterValue = winterData?.data?.data?.[0]?.setting_value;
          if (winterValue !== undefined) {
            const normalized = String(winterValue).toLowerCase();
            const isActive = normalized === 'true' || normalized === '1' || normalized === 'yes';
            setWinterFestivalActive(isActive);
          }
        }

        // Fetch harvest festival status
        const harvestResponse = await fetchWithAuth('/api/game-settings?key=harvest_festival_active');
        if (harvestResponse.ok) {
          const harvestData = await harvestResponse.json();
          const harvestValue = harvestData?.data?.data?.[0]?.setting_value;
          if (harvestValue !== undefined) {
            const normalized = String(harvestValue).toLowerCase();
            const isActive = normalized === 'true' || normalized === '1' || normalized === 'yes';
            setHarvestFestivalActive(isActive);
          }
        }
      } catch (error) {
        logger.error('[Kingdom] Error fetching event flags:', error);
      }
    };

    // Fetch current values and set up event listeners
    fetchCurrentEventFlags();

    window.addEventListener('winter-festival-toggled', handleWinterFestivalToggle as EventListener);
    window.addEventListener('harvest-festival-toggled', handleHarvestFestivalToggle as EventListener);

    return () => {
      window.removeEventListener('winter-festival-toggled', handleWinterFestivalToggle as EventListener);
      window.removeEventListener('harvest-festival-toggled', handleHarvestFestivalToggle as EventListener);
    };
  }, []);

  // Calculate if kingdom can be expanded
  const nextExpansionLevel = 5 + kingdomExpansions * 5
  const canExpand = playerLevel >= nextExpansionLevel

  // Expand kingdom grid function
  const expandKingdomGrid = () => {
    // Removed debugging logs

    if (!canExpand) {
      toast({
        title: TEXT_CONTENT.kingdomGrid.expansion.locked.title,
        description: TEXT_CONTENT.kingdomGrid.expansion.locked.description
          .replace('{level}', nextExpansionLevel.toString())
          .replace('{current}', playerLevel.toString()),
        variant: 'destructive',
      });
      return;
    }

    const currentRows = grid.length;
    const currentCols = grid[0]?.length || 6;
    const newRows = currentRows + 3;

    // Create new grid with 3 additional rows
    const newGrid: Tile[][] = [];

    // Add existing rows
    for (let y = 0; y < currentRows; y++) {
      const currentRow = grid[y];
      if (currentRow && Array.isArray(currentRow)) {
        newGrid[y] = [...currentRow];
      }
    }

    // Add 3 new rows with vacant tiles
    for (let y = currentRows; y < newRows; y++) {
      newGrid[y] = new Array(currentCols);
      for (let x = 0; x < currentCols; x++) {
        newGrid[y]![x] = {
          id: `vacant-${x}-${y}`,
          name: TEXT_CONTENT.kingdomGrid.expansion.vacantTile.name,
          description: TEXT_CONTENT.kingdomGrid.expansion.vacantTile.description,
          type: 'vacant',
          image: '/images/kingdom-tiles/Vacant.webp',
          cost: 0,
          quantity: 0,
          x,
          y,
          connections: [],
          rotation: 0,
          revealed: true,
          isVisited: false,
          ariaLabel: 'Vacant tile'
        };
      }
    }

    // Update expansion count
    setKingdomExpansions((prev: number) => {
      const newVal = prev + 1;
      loadManagers().then(({ statsService }) => {
        statsService.updateCharacterStats({ kingdom_expansions: newVal }, 'kingdom-expansion');
      });
      return newVal;
    });

    // Call the callback to update the parent component's grid
    if (onGridExpand) {
      onGridExpand(newGrid);
    } else if (onGridUpdate) {
      onGridUpdate(newGrid);
    }

    toast({
      title: TEXT_CONTENT.kingdomGrid.expansion.success.title,
      description: TEXT_CONTENT.kingdomGrid.expansion.success.description,
    });
  };

  // Legacy function wrapper for compatibility
  const getAvailableProperties = () => availableProperties;



  // Check if player can place a property
  const canPlaceProperty = (property: typeof propertyInventory[0]) => {
    // Check level requirement if it exists
    if (property.levelRequired && playerLevel < property.levelRequired) {
      return false
    }
    // Must have quantity
    return (property.quantity || 0) > 0
  }

  // Handle property selection for placement
  const handlePropertySelect = (property: typeof propertyInventory[0]) => {
    if (!canPlaceProperty(property)) {
      let errorMessage = ''
      if (property.costType === 'build-token') {
        if ((property.quantity || 0) <= 0) {
          errorMessage = `You don't own any ${property.name}. Buy one first!`
        } else {
          errorMessage = `You need level ${property.levelRequired} to place ${property.name}.`
        }
      }

      toast({
        title: 'Cannot Place Property',
        description: errorMessage,
        variant: 'destructive',
      });
      return;
    }

    setSelectedProperty(property)
    setPlacementMode(true)
    setPropertiesOpen(false)

    toast({
      title: 'Property Selected',
      description: `Click on a vacant tile to place ${property.name}. Press ESC to cancel.`,
    });
  }

  const handleBuyProperty = async (property: typeof propertyInventory[0], method: 'gold' | 'materials' | 'tokens' | 'gems' = 'tokens', quantity: number = 1) => {
    const qty = Math.max(1, quantity);

    if (method === 'tokens') {
      const tokenCost = (property.tokenCost || 1) * qty;
      if ((buildTokens || 0) < tokenCost) {
        toast({
          title: "Not Enough Tokens",
          description: `You need ${tokenCost} Build Token(s) to buy ${qty}x ${property.name}.`,
          variant: "destructive"
        });
        return;
      }

      setBuildTokens(prev => Math.max(0, (prev || 0) - tokenCost));

      // Add purchased tile to kingdom property inventory
      if (userId) {
        try {
          const { invManager } = await loadManagers();
          await invManager.addToKingdomInventory(userId, {
            id: property.id,
            name: property.name,
            quantity: qty,
            type: 'item',
            category: 'building',
            image: property.image
          });
          if (onInventoryUpdate) {
            onInventoryUpdate({
              id: property.id,
              name: property.name,
              quantity: qty,
              type: 'building',
              image: property.image
            });
          }
        } catch (e) {
          logger.error('Failed to add to inventory', e);
          toast({ title: "Inventory error", description: "Failed to save item.", variant: "destructive" });
        }
      }

      // Update local property inventory state immediately so item quantity is reflected
      setPropertyInventory(prev => prev.map(p => p.id === property.id ? { ...p, quantity: (p.quantity || 0) + qty } : p));
      
      toast({ 
        title: "Property Purchased!", 
        description: `Bought ${qty}x ${property.name}! Added to your Place tab.` 
      });

      // Dispatch events to update inventory UI across components
      window.dispatchEvent(new Event('character-inventory-update'));
      window.dispatchEvent(new Event('kingdom-tiles-update'));
      window.dispatchEvent(new Event('tile-inventory-update'));
    } else if (method === 'gold') {
      const totalCost = (property.cost || 0) * qty;
      if (totalCost <= 0) {
        toast({ title: "Error", description: "This item cannot be bought with Gold." });
        return;
      }

      const { goldManager } = await loadManagers();
      const success = await goldManager.spendGold(totalCost, `buy-property:${property.id}`);
      if (!success) {
        toast({ title: "Insufficient gold", description: `You need ${totalCost} gold for ${qty}x ${property.name}.`, variant: "destructive" });
        return;
      }

      // Add to inventory
      if (userId) {
        try {
          const { invManager } = await loadManagers();
          const buildingItem = {
            id: property.id,
            name: property.name,
            quantity: qty,
            type: 'item',
            category: 'building',
            image: property.image
          };
          await invManager.addToKingdomInventory(userId, buildingItem);
          if (onInventoryUpdate) {
            onInventoryUpdate({
              id: property.id,
              name: property.name,
              quantity: qty,
              type: 'building',
              image: property.image
            });
          }
        } catch (e) {
          logger.error('Failed to add to inventory', e);
        }
      }

      // Update local property inventory state immediately
      setPropertyInventory(prev => prev.map(p => p.id === property.id ? { ...p, quantity: (p.quantity || 0) + qty } : p));
      
      toast({ 
        title: "Purchased!", 
        description: `Bought ${qty}x ${property.name} for ${totalCost} gold! Added to your Place tab.` 
      });

      window.dispatchEvent(new Event('character-inventory-update'));
    } else if (method === 'materials') {
      if (!property.materialCost) return;

      const goldCost = property.cost || 0;

      const missing = property.materialCost.filter(mat => {
        const invItem = inventory.find(i => i.id === mat.itemId || i.name?.toLowerCase() === mat.itemId.replace('material-', '').toLowerCase());
        return !invItem || invItem.quantity < mat.quantity;
      });

      if (missing.length > 0) {
        toast({
          title: "Insufficient Materials",
          description: `Missing: ${missing.map(m => `${m.quantity} ${m.itemId.replace('material-', '')}`).join(', ')}`,
          variant: "destructive"
        });
        return;
      }

      if (goldCost > 0) {
        const { goldManager } = await loadManagers();
        const success = await goldManager.spendGold(goldCost, `construct:${property.id}`);
        if (!success) {
          toast({ title: "Insufficient Gold", description: `You need ${goldCost} Gold in addition to materials.`, variant: "destructive" });
          return;
        }
      }

      if (onMaterialSpend) {
        for (const mat of property.materialCost) {
          await onMaterialSpend(mat.itemId, mat.quantity);
        }

        if (userId) {
          try {
            const { invManager } = await loadManagers();
            await invManager.addToKingdomInventory(userId, {
              id: property.id,
              name: property.name,
              quantity: 1,
              type: 'item',
              category: 'building',
              image: property.image
            });
            if (onInventoryUpdate) {
              onInventoryUpdate({
                id: property.id,
                name: property.name,
                quantity: 1,
                type: 'building',
                image: property.image
              });
            }
          } catch (e) {
            logger.error('Failed to add to inventory', e);
          }
        }

        // Update local property inventory state immediately
        setPropertyInventory(prev => prev.map(p => p.id === property.id ? { ...p, quantity: (p.quantity || 0) + 1 } : p));
        window.dispatchEvent(new Event('character-inventory-update'));
      } else {
        logger.warn('onMaterialSpend callback missing');
        return;
      }
    }
  };

  // Handle property placement on grid
  const handlePropertyPlacement = (x: number, y: number) => {
    // Removed debugging log

    if (!selectedProperty || !placementMode) {
      // Removed debugging log
      return
    }

    const targetTile = grid[y]?.[x]
    // Removed debugging log

    // Allow placement on vacant tiles OR if we are moving to the same spot (effectively resetting)
    const isMovingToSource = movingTileSource && movingTileSource.x === x && movingTileSource.y === y;

    if (isMovingToSource) {
      logger.info('[KingdomGrid] Moving tile to same spot, cancelling move action.');
      setSelectedProperty(null);
      setPlacementMode(false);
      setMovingTileSource(null);
      return;
    }

    const isSiegeEngine = selectedProperty.id.startsWith('siege_') && selectedProperty.id !== 'siege_workshop';
    
    if (isSiegeEngine) {
      const ALLOWED_SIEGE_TILES = ['grass', 'ice', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad'];
      const isAllowedTile = ALLOWED_SIEGE_TILES.includes(targetTile?.type || '');
      if (!targetTile || !isAllowedTile) {
        toast({
          title: 'Invalid placement',
          description: 'Siege engines can only be placed on open terrain or roads (grass, ice, or road tiles) so wheels and tracks can move!',
          variant: 'destructive',
        });
        return;
      }

      // Attach placedSiegeEngine to existing base tile without replacing terrain
      const updatedGrid = grid.map(row => row.slice());
      if (updatedGrid[y]) {
        updatedGrid[y][x] = {
          ...targetTile,
          placedSiegeEngine: {
            id: selectedProperty.id,
            type: selectedProperty.id as TileType,
            name: selectedProperty.name,
            rotation: 0,
          }
        };
      }

      if (onGridUpdate) {
        onGridUpdate(updatedGrid);
      }

      // Decrement quantity in sandbox-inventory
      const localSandbox = (() => {
        try { return JSON.parse(localStorage.getItem('sandbox-inventory') || '{}'); }
        catch { return {}; }
      })();
      if (localSandbox[selectedProperty.id]) {
        localSandbox[selectedProperty.id] = Math.max(0, localSandbox[selectedProperty.id] - 1);
        localStorage.setItem('sandbox-inventory', JSON.stringify(localSandbox));
        window.dispatchEvent(new Event('inventory-updated'));
      }

      toast({
        title: `🎯 ${selectedProperty.name} Deployed!`,
        description: `Placed on top of tile at (${x}, ${y}). Deals bonus damage in Titan Raids!`,
      });

      setSelectedProperty(null);
      setPlacementMode(false);
      return;
    }

    if (!targetTile || (targetTile.type !== 'vacant' && targetTile.type !== 'empty')) {
      toast({
        title: 'Invalid Placement',
        description: 'You can only place properties on vacant tiles.',
        variant: 'destructive',
      });
      return
    }

    // Create the new kingdom tile
    const newTile: Tile = {
      id: `${selectedProperty.id}-${x}-${y}`,
      name: selectedProperty.name,
      description: `A ${selectedProperty.name.toLowerCase()} building`,
      type: selectedProperty.id as TileType,
      image: selectedProperty.image,
      cost: 0,
      quantity: 0,
      x,
      y,
      connections: [],
      rotation: 0,
      revealed: true,
      isVisited: false,
      ariaLabel: `${selectedProperty.name} tile`
    }

    // Create a copy of the grid to update
    const updatedGrid = grid.map(row => row.slice());

    // If we are moving, clear the OLD spot first
    if (movingTileSource) {
      const srcY = movingTileSource.y;
      const srcX = movingTileSource.x;
      logger.info(`[KingdomGrid] Moving tile from (${srcX},${srcY}) to (${x},${y})`);
      if (updatedGrid[srcY] && updatedGrid[srcY][srcX]) {
        updatedGrid[srcY][srcX] = {
          ...updatedGrid[srcY][srcX],
          type: 'vacant',
          name: 'Vacant Plot',
          image: '/images/kingdom-tiles/Vacant.webp',
          id: `vacant-${srcX}-${srcY}`,
          description: 'A vacant plot ready for building.',
          connections: [],
          rotation: 0
        } as Tile;
      }
    }

    // Place the new tile in the grid at the new location
    if (updatedGrid[y]) {
      updatedGrid[y][x] = newTile;
    }

    if (movingTileSource) {
      // MOVE: we already cleared the old cell and placed in the new cell above.
      // Push the full updated grid to the parent so BOTH changes are persisted.
      if (onTileMove) {
        onTileMove(updatedGrid, x, y, newTile);
      } else if (onGridUpdate) {
        onGridUpdate(updatedGrid);
      }
    } else {
      // NEW PLACEMENT (from inventory)
      if (onTilePlace) {
        onTilePlace(x, y, newTile);
      } else if (onGridUpdate) {
        onGridUpdate(updatedGrid);
      }
    }

    // Start timer for the new property based on reward value (only if new place, or maybe preserve timer if moved?)
    // For now, restarting timer is acceptable for "Moving" as penalty/reset, unless we want to preserve it.
    // Preserving timer would require reading old timer state. 
    // Let's restart for simplicity as per original implementation, unless requested otherwise.
    const kingdomTile = KINGDOM_TILES.find(kt => kt.id === selectedProperty.id.toLowerCase())

    // Only create timer if the tile has a timer duration > 0 (i.e. it produces passive rewards)
    if (kingdomTile && kingdomTile.timerMinutes > 0) {
      const timerDuration = kingdomTile.timerMinutes * 60 * 1000

      const newTimer: TileTimer = {
        x,
        y,
        tileId: newTile.id,
        endTime: Date.now() + timerDuration,
        isReady: false
      }

      // If we are moving, we should remove the OLD timer
      let finalTimers = [...tileTimers];
      if (movingTileSource) {
        finalTimers = finalTimers.filter(t => t.x !== movingTileSource.x || t.y !== movingTileSource.y)
      }

      // Add new timer
      finalTimers = [...finalTimers, newTimer];

      setTileTimers(finalTimers)
        // Persist timer to API
        ; (async () => {
          try {
            const endIso = new Date(newTimer.endTime).toISOString()
            // If moved, we might want to delete old timer record too? 
            // The API might handle it by x/y overwrite if we just write the new one.
            // But the OLD x/y still has a timer record? Ideally we should delete it.
            if (movingTileSource && !isMovingToSource) {
              // We don't have a direct delete-timer API endpoint exposed easily here, 
              // but we can overwrite it with "vacant" or just let it rot? 
              // Or better, since the tile type at old X,Y is now Vacant, the timer won't be used.
              // We can rely on that.
            }

            await fetchAuthRetry('/api/property-timers', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tileId: newTile.id, x, y, tileType: newTile.type, endTime: endIso, isReady: false })
            })
          } catch (e) {
            logger.warn('[Kingdom] Failed to persist timer', e)
          }
        })()
    } else if (movingTileSource) {
      // If we moved a non-timer tile (like a road), we still need to remove any stray timer at the old location/new location
      // though roads shouldn't have timers usually.
      // But just to be safe and clean up if we are moving:
      setTileTimers(prev => prev.filter(t => t.x !== movingTileSource.x || t.y !== movingTileSource.y))
    }

    // Reset placement mode
    setSelectedProperty(null)
    setPlacementMode(false)
    setMovingTileSource(null) // Clear moving state

    toast({
      title: 'Property Placed!',
      description: `${selectedProperty.name} has been successfully placed on your kingdom!`,
    });
  }

  // Handle ESC key to cancel placement
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && placementMode) {
        setSelectedProperty(null)
        setPlacementMode(false)
        setMovingTileSource(null) // Clear moving state if present
        toast({
          title: 'Placement Cancelled',
          description: 'Property placement has been cancelled.',
        });
      }
    }

    if (placementMode) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }

    // Return undefined when not in placement mode
    return undefined
  }, [placementMode])

  // Function to fetch property timers from API or fallback to user-scoped storage
  const fetchPropertyTimers = useCallback(async () => {
    let loadedTimers: TileTimer[] = [];
    let success = false;
    try {
      const res = await fetchAuthRetry('/api/property-timers', { method: 'GET' })
      if (res.ok) {
        const json = await res.json()
        if (json) {
          const serverTime = json.serverTime ? new Date(json.serverTime).getTime() : Date.now()
          const skew = serverTime - Date.now()
          setClientSkew(skew)

          loadedTimers = (json.data || []).map((t: any) => {
            const endTime = typeof t.end_time === 'string' ? new Date(t.end_time).getTime() : t.end_time
            return {
              x: Number(t.x),
              y: Number(t.y),
              tileId: t.tile_id,
              endTime,
              isReady: Boolean(t.is_ready) || (Date.now() + skew) >= endTime,
            }
          })
          success = true;
        }
      }
    } catch { }
    
    if (!success) {
      // Fallback to user-scoped storage
      try {
        const savedTimers = getUserScopedItem('kingdom-tile-timers')
        if (savedTimers) {
          loadedTimers = JSON.parse(savedTimers).map((t: any) => ({
            ...t,
            x: Number(t.x),
            y: Number(t.y),
            isReady: Boolean(t.isReady) || Date.now() >= t.endTime
          }))
        }
      } catch { }
    }

    // Check the grid. For any placed tile with timerMinutes > 0,
    // if it does not have a timer in loadedTimers, initialize it.
    const finalTimers = [...loadedTimers];
    const initialNewTimers: TileTimer[] = [];
    let didAddDefaults = false;

    grid.forEach((row, y) => {
      row.forEach((tile, x) => {
        if (tile && tile.type !== 'empty' && tile.type !== 'vacant') {
          const kingdomTile = KINGDOM_TILES.find(kt => kt.id === tile.type.toLowerCase())
          if (kingdomTile && kingdomTile.timerMinutes > 0) {
            const hasExisting = finalTimers.some(t => Number(t.x) === Number(x) && Number(t.y) === Number(y));
            if (!hasExisting) {
              const endTime = Date.now() - 1000
              const defaultTimer = {
                x: Number(x),
                y: Number(y),
                tileId: kingdomTile.id,
                endTime,
                isReady: true
              };
              finalTimers.push(defaultTimer);
              initialNewTimers.push(defaultTimer);
              didAddDefaults = true;
            }
          }
        }
      })
    });

    setTileTimers(finalTimers);

    // If defaults were initialized while offline or server failed, cache locally in user-scoped storage
    // NEVER hammer a failing or 502 server with dozens of concurrent POST requests
    if (didAddDefaults && initialNewTimers.length > 0) {
      try {
        setUserScopedItem('kingdom-tile-timers', JSON.stringify(finalTimers));
      } catch (err) {
        logger.error("[KingdomGrid] Failed to cache initial property timers:", err);
      }
    }
  }, [grid]);

  // Load timers on mount or when grid changes
  useEffect(() => {
    fetchPropertyTimers();
  }, [fetchPropertyTimers]);

  // Save timers to user-scoped storage whenever they change
  useEffect(() => {
    if (tileTimers.length > 0) {
      setUserScopedItem('kingdom-tile-timers', JSON.stringify(tileTimers))
    }
  }, [tileTimers])

  // Update timer readiness every 10 seconds & re-fetch from API when tab becomes visible
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    const tick = () => setTileTimers(prev =>
      prev.map(timer => ({ ...timer, isReady: (Date.now() + clientSkew) >= timer.endTime }))
    );

    const start = () => { if (interval) clearInterval(interval); interval = setInterval(tick, 10000); };
    const stop = () => { if (interval) clearInterval(interval); interval = null; };
    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        fetchPropertyTimers();
        start();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    start();
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [clientSkew, fetchPropertyTimers])


  const handleStashSiegeEngine = (x: number, y: number, tile: Tile) => {
    if (!tile.placedSiegeEngine) return;
    const engine = tile.placedSiegeEngine;
    const updatedGrid = grid.map(row => row.slice());
    if (updatedGrid[y] && updatedGrid[y][x]) {
      const { placedSiegeEngine, ...restTile } = updatedGrid[y][x];
      updatedGrid[y][x] = restTile as Tile;
    }
    if (onGridUpdate) {
      onGridUpdate(updatedGrid);
    }

    // Persist siege engine stashing/removal to backend for cross-browser sync
    (async () => {
      try {
        const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
        await fetchWithAuth('/api/realm-tiles', {
          method: 'POST',
          body: JSON.stringify({ x, y, tile_type: 2, meta: { placedSiegeEngine: null } })
        });
      } catch (err) {
        logger.error('Failed to sync siege engine stashing to server:', err);
      }
    })();
    const localSandbox = (() => {
      try { return JSON.parse(localStorage.getItem('sandbox-inventory') || '{}'); }
      catch { return {}; }
    })();
    localSandbox[engine.id] = (localSandbox[engine.id] || 0) + 1;
    localStorage.setItem('sandbox-inventory', JSON.stringify(localSandbox));
    window.dispatchEvent(new Event('inventory-updated'));
    window.dispatchEvent(new Event('tile-inventory-update'));
    
    toast({
      title: `📦 ${engine.name} Stashed!`,
      description: `Returned to your Siege Engine inventory.`,
    });
  };

  // Update tile click handler to support property placement
  const handleTileClick = (x: number, y: number, tile: Tile) => {
    lastManualMoveRef.current = Date.now()
    setKingdomPlayerPos({ x, y })
    if (readOnly) return;

    // If in placement mode, handle property placement
    if (placementMode && selectedProperty) {
      handlePropertyPlacement(x, y)
      return
    }

    // Handle placed Siege Engine interaction (Rotate / Stash)
    if (tile.placedSiegeEngine) {
      const engine = tile.placedSiegeEngine;
      const nextRotation = (((engine.rotation || 0) + 90) % 360) as 0 | 90 | 180 | 270;
      
      const updatedGrid = grid.map(row => row.slice());
      if (updatedGrid[y]) {
        updatedGrid[y][x] = {
          ...tile,
          placedSiegeEngine: {
            ...engine,
            rotation: nextRotation
          }
        };
      }
      if (onGridUpdate) {
        onGridUpdate(updatedGrid);
      }

      toast({
        title: `🪵 ${engine.name} Rotated (${nextRotation}°)`,
        description: `Deals bonus damage in Titan Raids!`,
        action: (
          <Button
            size="sm"
            variant="outline"
            className="text-xs font-bold border-amber-500/40 hover:bg-amber-950 text-amber-300"
            onClick={() => handleStashSiegeEngine(x, y, tile)}
          >
            📦 Stash Engine
          </Button>
        )
      });
      return;
    }

    // Handle Zen Garden interaction
    if (tile.type === 'zen-garden' || (tile.type as string) === 'zen_garden') {
      setZenModalOpen(true);
      return;
    }

    // Flavor 3: Waypoint Landmark Tiles Preview Modal
    const WAYPOINT_TILES = [
      'daily-hub', 'dailyhub', 'daily_hub', 'dungeon', 'dungeon-keep', 'quest-board', 'market',
      'market-stalls', 'mystic_bazaar', 'airship_harbor', 'airship-harbor', 'housecup',
      'observatory', 'hall_of_champions', 'titan_watchtower', 'titan-watchtower', 'castle',
      'library', 'barracks', 'training-grounds', 'training_grounds', 'monument', 'hall_of_fame',
      'tavern', 'inn', 'town-hall', 'town_hall', 'mayor', 'monastery'
    ];
    if (WAYPOINT_TILES.includes(tile.type)) {
      setSelectedWaypointTileType(tile.type);
      setWaypointModalOpen(true);
      return;
    }
    if (tile.type === 'apotheca') {
      setApothecaModalOpen(true);
      return;
    }
    if (tile.type === 'siege_workshop') {
      setSiegeWorkshopModalOpen(true);
      return;
    }
    if (tile.type === 'waterway_canal') {
      return;
    }
    if (tile.type === 'astral_citadel_monument' || tile.type.includes('astral')) {
      const activeTimer = tileTimers.find(t => t.x === x && t.y === y);
      setSpecialTileData({ x, y, tile, timer: activeTimer });
      setSpecialModalOpen(true);
      return;
    }
    if (tile.type === 'abbey') {
      setAbbeyModalOpen(true);
      return;
    }
    if (tile.type === 'fortune_teller' || (tile.type as string) === 'fortune-teller') {
      setFortuneTileData({ x, y, tileId: 'fortune_teller' });
      setFortuneModalOpen(true);
      return;
    }
    if (tile.type === 'plank-labyrinth' || (tile.type as string).includes('labyrinth')) {
      const activeTimer = tileTimers.find(t => t.x === x && t.y === y);
      const today = new Date().toISOString().split('T')[0];
      const storage = typeof window !== 'undefined' ? localStorage.getItem('labyrinth_daily_limit') : null;
      let data = storage ? JSON.parse(storage) : null;
      const isDailyLocked = data && data.date === today && data.count >= 1;
      const isTimerLocked = activeTimer && !activeTimer.isReady;

      if (isTimerLocked || isDailyLocked) {
        const stats = getCharacterStats();
        const currentFocus = stats.focus_points || 0;
        const FOCUS_COST = 5;

        if (currentFocus >= FOCUS_COST) {
          toast({
            title: "Labyrinth already used (1/1) 🧠",
            description: `The labyrinth is locked until midnight. Spend ${FOCUS_COST} focus points to reset immediately?`,
            action: (
              <ToastAction
                altText={`Reset (${FOCUS_COST} FP)`}
                onClick={async () => {
                  addToCharacterStat('focus_points', -FOCUS_COST, 'unlock-plank-labyrinth');
                  localStorage.removeItem('labyrinth_daily_limit');
                  setTileTimers(prev => prev.map(t => (t.x === x && t.y === y ? { ...t, isReady: true } : t)));
                  fetchAuthRetry('/api/property-timers', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ x, y, isReady: true, endTime: new Date(Date.now() - 1000).toISOString(), tileId: 'plank-labyrinth' })
                  }).catch(() => {});
                  window.dispatchEvent(new Event('character-stats-update'));
                  window.dispatchEvent(new CustomEvent('minigame-reset', { detail: { type: 'plank-labyrinth' } }));

                  toast({
                    title: "Labyrinth unlocked! 🧠",
                    description: `Spent ${FOCUS_COST} focus points to instantly reset the plank labyrinth!`
                  });
                  setPlankTileData({ x, y });
                  setPlankModalOpen(true);
                }}
              >
                Reset ({FOCUS_COST} FP)
              </ToastAction>
            )
          });
        } else {
          toast({
            title: "Labyrinth resetting 🧠",
            description: `The labyrinth is locked. Earn ${FOCUS_COST - currentFocus} more focus points (you have ${currentFocus}) to unlock immediately!`,
            variant: "destructive",
            action: (
              <ToastAction altText="View focus" onClick={() => router.push('/character')}>
                View focus
              </ToastAction>
            )
          });
        }
        return;
      }

      setPlankTileData({ x, y });
      setPlankModalOpen(true);
      return;
    }
    // Flavor 4: Production Properties (Stable, Blacksmith, Sawmill, Bakery, Quarry, Well, etc.)
    const kingdomTileForTimer = KINGDOM_TILES.find(kt => kt.id === tile.type?.toLowerCase());
    if (kingdomTileForTimer && kingdomTileForTimer.timerMinutes > 0) {
      const activeTimer = tileTimers.find(t => t.x === x && t.y === y);
      const isReady = activeTimer ? (activeTimer.isReady || Date.now() >= activeTimer.endTime) : false;

      const isMinigameTile = tile.type?.toLowerCase() === 'well' || 
        String(tile.type || '').toLowerCase().includes('well') ||
        tile.type?.toLowerCase() === 'catapult' || 
        tile.type?.toLowerCase() === 'arena';

      if (isReady && !isMinigameTile) {
        collectPropertyTile(x, y, tile);
        return;
      }

      setSpecialTileData({ x, y, tile, timer: activeTimer });
      setSpecialModalOpen(true);
      return;
    }
    if (tile.type === 'monument') {
      setStoneMonumentModalOpen(true);
      return;
    }
    if (tile.type === 'training-grounds') {
      toast({ title: "Entering training grounds...", description: "Going to character." });
      router.push('/character');
      return;
    }
    if (tile.type === 'tavern') {
      toast({ title: "Entering tavern...", description: "Going to social." });
      router.push('/social');
      return;
    }
    if (tile.type === 'castle') {
      toast({ title: "Entering castle...", description: "Going to realm." });
      router.push('/realm');
      return;
    }
    if (tile.type?.toLowerCase() === 'library') {
      toast({ title: "Entering library...", description: "Opening tales of the realm." });
      router.push('/tales');
      return;
    }
    // Removed redundant house hub to consolidate navigation
    // (Training Grounds remains the primary character portal)

    // Handle property tiles (blacksmith, sawmill, etc.) - Collectible production buildings
    // Note: archery, jousting, market, dungeon are navigation tiles handled above
    if (tile.type && (tile.type === 'blacksmith' || tile.type === 'sawmill' ||
      tile.type === 'fisherman' || tile.type === 'grocery' || tile.type === 'foodcourt' ||
      tile.type === 'windmill' ||
      tile.type === 'fountain' ||
      tile.type === 'mansion' || tile.type === 'mayor' || tile.type === 'archery' || tile.type === 'jousting' || tile.type === 'watchtower' ||
      (tile.type as string) === 'vegetables' || (tile.type as string) === 'farm')) {

      // Check if tile is ready
      const timer = tileTimers.find(t => t.x === x && t.y === y)
      const now = Date.now()
      const isReady = timer ? (timer.isReady || now >= timer.endTime) : false

      if (!isReady) {
        setSpecialTileData({ x, y, tile, timer });
        setSpecialModalOpen(true);
        return;
      }

      // Find the kingdom tile definition
      const kingdomTile = KINGDOM_TILES.find(kt => kt.id === tile.type.toLowerCase())
      if (!kingdomTile) return

      // Generate rewards
      const wasLucky = isLuckyTile(kingdomTile.luckyChance)
      let goldEarned = wasLucky ? kingdomTile.luckyGoldAmount : getRandomGold(...kingdomTile.normalGoldRange)
      const currentTier = (tile as any).level || 1;
      goldEarned = Math.floor(goldEarned * (1 + ((currentTier - 1) * 0.5)));
      const isTileAffectedByEvent = activeEvent && activeEvent.activeTileIds.includes(kingdomTile.id)
      if (isTileAffectedByEvent) {
        goldEarned = Math.floor(goldEarned * activeEvent.goldMultiplier)
      }
      // Grant experience proportional to gold; apply seasonal +10% EXP on event tiles
      const baseExperience = wasLucky ? Math.ceil(goldEarned * 0.5) : Math.ceil(goldEarned * 0.3)
      const experienceAwarded = isTileAffectedByEvent
        ? Math.ceil(baseExperience * activeEvent.xpMultiplier)
        : baseExperience

        // Award gold and experience
        ; (async () => {
          try {
            const { goldManager, expManager } = await loadManagers();
            goldManager.gainGold(goldEarned, `tile-collect:${kingdomTile.id}`)
            expManager.gainExperience(experienceAwarded, `tile-collect:${kingdomTile.id}`, 'general')
          } catch { }
        })()
        // Basic telemetry: log collect
        ; (async () => {
          try {
            await fetchAuthRetry('/api/kingdom-events', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tileId: kingdomTile.id, wasLucky, goldEarned, experienceAwarded })
            })
          } catch { }
        })()
      const itemFound = kingdomTile.possibleItems.length > 0 ? getRandomItem(kingdomTile.possibleItems) : null

      // Update timer to restart production
      const newEndTime = Date.now() + (kingdomTile.timerMinutes * 60 * 1000)
      setTileTimers(prev =>
        prev.map(t =>
          t.x === x && t.y === y
            ? { ...t, endTime: newEndTime, isReady: false }
            : t
        )
      )

        // Persist timer restart
        ; (async () => {
          try {
            const endIso = new Date(newEndTime).toISOString()
            await fetchAuthRetry('/api/property-timers', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ x, y, isReady: false, endTime: endIso })
            })

            // Dispatch event to notify other components (like notification manager)
            // Removed debugging log
            window.dispatchEvent(new CustomEvent('kingdom-building-collected'))
          } catch (e) {
            // Removed debugging log
          }
        })()

      let finalMessage = kingdomTile.clickMessage;

      // Handle Mystic Obelisk special effect
      if (kingdomTile.id === 'mystic-obelisk') {
        const expiry = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
        fetch('/api/active-perks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            perk_name: 'Astral Fortune',
            effect: '+15% unowned scratch card chance',
            expires_at: expiry
          })
        }).then(() => {
          try {
            const stored = localStorage.getItem('active-potion-perks');
            const perks = stored ? JSON.parse(stored) : {};
            perks['Astral Fortune'] = {
              effect: '+15% unowned scratch card chance',
              expiresAt: expiry
            };
            localStorage.setItem('active-potion-perks', JSON.stringify(perks));
          } catch (e) {}
        }).catch(err => console.error(err));
      }

      // Handle Astral Citadel Monument special effect
      if (kingdomTile.id === 'astral_citadel_monument' || kingdomTile.id.includes('astral')) {
        const expiry = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
        fetch('/api/active-perks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            perk_name: 'Astral Fortune',
            effect: '+15% unowned scratch card chance',
            expires_at: expiry
          })
        }).then(() => {
          try {
            const stored = localStorage.getItem('active-potion-perks');
            const perks = stored ? JSON.parse(stored) : {};
            perks['Astral Fortune'] = {
              effect: '+15% unowned scratch card chance',
              expiresAt: expiry
            };
            localStorage.setItem('active-potion-perks', JSON.stringify(perks));
          } catch (e) {}
        }).catch(err => console.error(err));

        (async () => {
          try {
            const activeBuffs = await getUserPreference('active_alchemy_buffs') as any || {};
            await setUserPreference('active_alchemy_buffs', {
              ...activeBuffs,
              astralFortuneUntil: Date.now() + (2 * 60 * 60 * 1000)
            });
          } catch (err) {}
          addToCharacterStat('focus_points', 5, 'astral-monument-awakened');
        })();

        import('canvas-confetti').then(m => m.default({ particleCount: 70, spread: 80, origin: { y: 0.6 } })).catch(() => {});
        window.dispatchEvent(new CustomEvent('coin-burst', {
          detail: { amount: 250, x: window.innerWidth / 2, y: window.innerHeight / 2 }
        }));
      }

      // Handle Golden Pantheon special drops
      if (kingdomTile.id === 'golden-pantheon') {
        const roll = Math.random();
        if (roll < 0.35) {
          const subRoll = Math.random();
          if (subRoll < 0.33) {
            finalMessage += " Special reward: Dropped a bonus Crown card pack!";
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('open-card-pack', { detail: { packType: 'crown' } }));
            }
          } else if (subRoll < 0.66) {
            finalMessage += " Special reward: Found 5 bonus Gems!";
            (async () => {
              try {
                const { statsService } = await loadManagers();
                const currentStats = statsService.getCharacterStats();
                const newGems = (currentStats.gems || 0) + 5;
                await statsService.updateCharacterStats({ gems: newGems }, 'golden-pantheon-bonus');
              } catch (err) {}
            })();
          } else {
            finalMessage += " Special reward: Acquired 500 Ember Essence!";
            (async () => {
              try {
                const { invManager } = await loadManagers();
                await invManager.addToKingdomInventory(userId, {
                  id: 'material-essence',
                  name: 'Ember Essence',
                  type: 'resource',
                  quantity: 500,
                  image: '/images/items/materials/material-essence.webp',
                  description: 'Powerful magical essence used for upgrades.',
                  emoji: '✨',
                  stats: {},
                  category: 'material',
                  rarity: 'epic'
                });
              } catch (err) {}
            })();
          }
        }
      }

      // Handle rare botanical Golden apple drop from vegetable garden (~25% chance)
      if (kingdomTile.id === 'vegetables' || kingdomTile.id === 'farm') {
        const appleRoll = Math.random();
        if (appleRoll < 0.25) {
          finalMessage += " Rare harvest: Uncovered a crisp Golden apple! 🍎";
          (async () => {
            try {
              const { invManager } = await loadManagers();
              await invManager.addToKingdomInventory(userId, {
                id: 'golden_apple',
                name: 'Golden apple',
                type: 'resource',
                quantity: 1,
                image: '/images/items/materials/material-apple.webp',
                description: 'A rare botanical delicacy harvested from fertile vegetable gardens. Fed to guardian pets to boost affection and yields.',
                emoji: '🍎',
                stats: {},
                category: 'material',
                rarity: 'rare'
              });
              window.dispatchEvent(new CustomEvent('realm-inventory-updated'));
            } catch (err) {}
          })();
        }
      }

      // Show modal with rewards
      const rawItemName = itemFound ? (itemFound.split('/').pop()?.replace(/\.[^/.]+$/, '') || 'Unknown Item') : 'Unknown Item';
      const cleanItemName = formatFoodDisplayName(rawItemName, rawItemName).name;

      setModalData({
        tileName: kingdomTile.name,
        goldEarned,
        itemFound: itemFound ? {
          image: itemFound,
          name: cleanItemName,
          type: kingdomTile.itemType
        } : undefined,
        isLucky: wasLucky,
        message: finalMessage
      })

      // If lucky, show celebration first, then modal
      if (wasLucky) {
        setLuckyCelebrationAmount(goldEarned)
      } else {
        setShowModal(true)
      }

      // Trigger callbacks
      if (onGoldEarned) onGoldEarned(goldEarned)
      if (onItemFound && itemFound) {
        onItemFound({
          image: itemFound,
          name: cleanItemName,
          type: kingdomTile.itemType
        })
      }

      return
    }

    // Handle other tile types (if any)
    const kingdomTile = KINGDOM_TILES.find(kt => kt.id === tile.type.toLowerCase())
    if (!kingdomTile || kingdomTile.timerMinutes === 0) return

    // Check if tile is ready
    const timer = tileTimers.find(t => t.x === x && t.y === y)
    if (!timer || !timer.isReady) return

    // Generate rewards
    const wasLucky = isLuckyTile(kingdomTile.luckyChance)
    let goldEarned = wasLucky ? kingdomTile.luckyGoldAmount : getRandomGold(...kingdomTile.normalGoldRange)
    const currentTier = (tile as any).level || 1;
    goldEarned = Math.floor(goldEarned * (1 + ((currentTier - 1) * 0.5)));
    // Apply adjacency bonus
    const adjacencyMultiplier = calculateAdjacencyBonus(x, y, kingdomTile.id);
    const isTileAffectedByEvent = activeEvent && activeEvent.activeTileIds.includes(kingdomTile.id)
    if (isTileAffectedByEvent) {
      goldEarned = Math.floor(goldEarned * activeEvent.goldMultiplier * adjacencyMultiplier)
    } else {
      goldEarned = Math.floor(goldEarned * adjacencyMultiplier)
    }
    const baseExperience = wasLucky ? Math.ceil(goldEarned * 0.5) : Math.ceil(goldEarned * 0.3)
    const experienceAwarded = isTileAffectedByEvent
      ? Math.ceil(baseExperience * activeEvent.xpMultiplier)
      : baseExperience
      // Award gold and experience
      ; (async () => {
        try {
          const { goldManager, expManager } = await loadManagers();
          goldManager.gainGold(goldEarned, `tile-collect:${kingdomTile.id}`)
          expManager.gainExperience(experienceAwarded, `tile-collect:${kingdomTile.id}`, 'general')
        } catch { }
      })()
      ; (async () => {
        try {
          await fetchAuthRetry('/api/kingdom-events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tileId: kingdomTile.id, wasLucky, goldEarned, experienceAwarded })
          })
        } catch { }
      })()
    const itemFound = kingdomTile.possibleItems.length > 0 ? getRandomItem(kingdomTile.possibleItems) : null

    // Update timer
    const newEndTime = Date.now() + (kingdomTile.timerMinutes * 60 * 1000)
    setTileTimers(prev =>
      prev.map(t =>
        t.x === x && t.y === y
          ? { ...t, endTime: newEndTime, isReady: false }
          : t
      )
    )

      // Persist timer restart
      ; (async () => {
        try {
          const endIso = new Date(newEndTime).toISOString()
          await fetchAuthRetry('/api/property-timers', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ x, y, isReady: false, endTime: endIso })
          })

          // Dispatch event to notify other components (like notification manager)
          // Removed debugging log
          window.dispatchEvent(new CustomEvent('kingdom-building-collected'))
        } catch (e) {
          // Removed debugging log
        }
      })()

    // Generate message with bonus info
    let message = kingdomTile.clickMessage;
    if (adjacencyMultiplier > 1) {
      const percent = Math.round((adjacencyMultiplier - 1) * 100);
      message += ` (Adjacency Bonus: +${percent}%)`;
    }

    // Show modal with rewards
    setModalData({
      tileName: kingdomTile.name,
      goldEarned,
      itemFound: itemFound ? {
        image: itemFound,
        name: itemFound.split('/').pop()?.replace('.png', '') || 'Unknown Item',
        type: kingdomTile.itemType
      } : undefined,
      isLucky: wasLucky,
      message: message
    })

    // If lucky, show celebration first, then modal
    if (wasLucky) {
      setLuckyCelebrationAmount(goldEarned)
    } else {
      setShowModal(true)
    }

    // Trigger callbacks
    if (onGoldEarned) onGoldEarned(goldEarned)
    if (onItemFound && itemFound) {
      const rawItemName = itemFound.split('/').pop()?.replace(/\.[^/.]+$/, '') || 'Unknown Item';
      const cleanItemName = formatFoodDisplayName(rawItemName, rawItemName).name;

      (async () => {
        try {
          const { invManager } = await loadManagers();
          if (userId) {
            await invManager.addToKingdomInventory(userId, {
              image: itemFound,
              name: cleanItemName,
              type: kingdomTile.itemType,
              quantity: 1,
              category: 'material'
            } as any);
          }
        } catch (e) {
          logger.error('Failed to add found item to inventory', e);
        }
      })();

      onItemFound({
        image: itemFound,
        name: cleanItemName,
        type: kingdomTile.itemType
      })
    }
  }

  const collectPropertyTile = (x: number, y: number, tile: Tile) => {
    const kingdomTile = KINGDOM_TILES.find(kt => kt.id === tile.type.toLowerCase())
    if (!kingdomTile) return

    const wasLucky = isLuckyTile(kingdomTile.luckyChance)
    let goldEarned = wasLucky ? kingdomTile.luckyGoldAmount : getRandomGold(...kingdomTile.normalGoldRange)
    const currentTier = (tile as any).level || 1;
    goldEarned = Math.floor(goldEarned * (1 + ((currentTier - 1) * 0.5)));
    
    const isTileAffectedByEvent = activeEvent && activeEvent.activeTileIds.includes(kingdomTile.id)
    if (isTileAffectedByEvent) {
      goldEarned = Math.floor(goldEarned * activeEvent.goldMultiplier)
    }
    
    const baseExperience = wasLucky ? Math.ceil(goldEarned * 0.5) : Math.ceil(goldEarned * 0.3)
    const experienceAwarded = isTileAffectedByEvent
      ? Math.ceil(baseExperience * activeEvent.xpMultiplier)
      : baseExperience

    // Roll for items
    let itemFound: string | null = null
    if (kingdomTile.itemChance && kingdomTile.itemType && Math.random() < kingdomTile.itemChance) {
      if (kingdomTile.itemType === 'metal') {
        itemFound = '/images/items/materials/material-stone.webp'
      } else if (kingdomTile.itemType === 'wood') {
        itemFound = '/images/items/materials/material-logs.webp'
      } else if (kingdomTile.itemType === 'fish') {
        itemFound = '/images/items/materials/fish-bass.webp'
      } else if (kingdomTile.itemType === 'food') {
        itemFound = '/images/items/materials/material-grain.webp'
      } else if (kingdomTile.itemType === 'stone') {
        itemFound = '/images/items/materials/material-stone.webp'
      } else if (kingdomTile.itemType === 'material') {
        itemFound = '/images/items/materials/material-crystal.webp'
      }
    }

    ;(async () => {
      try {
        const { goldManager, expManager } = await loadManagers();
        goldManager.gainGold(goldEarned, `tile-collect:${kingdomTile.id}`)
        expManager.gainExperience(experienceAwarded, `tile-collect:${kingdomTile.id}`, 'general')
      } catch {}
    })()

    ;(async () => {
      try {
        await fetchAuthRetry('/api/kingdom-events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tileId: kingdomTile.id, wasLucky, goldEarned, experienceAwarded })
        })
      } catch {}
    })()

    // Add item to inventory if found
    if (itemFound) {
      ;(async () => {
        try {
          const { invManager } = await loadManagers()
          if (kingdomTile.itemType === 'metal') {
            await invManager.addToKingdomInventory(userId, {
              id: 'material-iron',
              name: 'Iron Ore',
              type: 'resource',
              quantity: 1,
              image: '/images/items/materials/material-stone.webp',
              description: 'Refined iron ore used for crafting equipment.',
              emoji: '🪙',
              stats: {},
              category: 'material',
              rarity: 'common'
            } as any);
          } else if (kingdomTile.itemType === 'wood') {
            await invManager.addToKingdomInventory(userId, {
              id: 'material-wood',
              name: 'Hardwood Board',
              type: 'resource',
              quantity: 1,
              image: '/images/items/materials/material-logs.webp',
              description: 'Sturdy wooden plank used for building and upgrades.',
              emoji: '🪵',
              stats: {},
              category: 'material',
              rarity: 'common'
            } as any);
          } else if (kingdomTile.itemType === 'fish') {
            await invManager.addToKingdomInventory(userId, {
              id: 'fish-bass',
              name: 'River Bass',
              type: 'food',
              quantity: 1,
              image: '/images/items/materials/fish-bass.webp',
              description: 'Fresh water fish, high in protein.',
              emoji: '🐟',
              stats: {},
              category: 'fish',
              rarity: 'common'
            } as any);
          } else if (kingdomTile.itemType === 'food') {
            await invManager.addToKingdomInventory(userId, {
              id: 'material-grain',
              name: 'Golden Grain',
              type: 'resource',
              quantity: 1,
              image: '/images/items/materials/material-grain.webp',
              description: 'High-quality harvested grains.',
              emoji: '🌾',
              stats: {},
              category: 'material',
              rarity: 'common'
            } as any);
          } else if (kingdomTile.itemType === 'stone') {
            await invManager.addToKingdomInventory(userId, {
              id: 'material-stone',
              name: 'Quarried Stone',
              type: 'resource',
              quantity: 1,
              image: '/images/items/materials/material-stone.webp',
              description: 'Sturdy building stone harvested from quarries.',
              emoji: '🪨',
              stats: {},
              category: 'material',
              rarity: 'common'
            } as any);
          } else if (kingdomTile.itemType === 'material') {
            await invManager.addToKingdomInventory(userId, {
              id: 'material-crystal',
              name: 'Astral Crystal',
              type: 'resource',
              quantity: 1,
              image: '/images/items/materials/material-crystal.webp',
              description: 'Shimmering raw crystal mined from the depths.',
              emoji: '💎',
              stats: {},
              category: 'material',
              rarity: 'rare'
            } as any);
          }
        } catch (e) {
          logger.error('Failed to add found item to inventory', e);
        }
      })();

      if (onItemFound) {
        onItemFound({
          image: itemFound,
          name: itemFound.split('/').pop()?.replace('.png', '') || 'Unknown Item',
          type: kingdomTile.itemType
        })
      }
    }

    let finalMessage = kingdomTile.clickMessage;

    if (kingdomTile.id === 'mystic-obelisk') {
      const expiry = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
      fetch('/api/active-perks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          perk_name: 'Astral Fortune',
          effect: '+15% unowned scratch card chance',
          expires_at: expiry
        })
      }).then(() => {
        try {
          const stored = localStorage.getItem('active-potion-perks');
          const perks = stored ? JSON.parse(stored) : {};
          perks['Astral Fortune'] = {
            effect: '+15% unowned scratch card chance',
            expiresAt: expiry
          };
          localStorage.setItem('active-potion-perks', JSON.stringify(perks));
        } catch (e) {}
      }).catch(err => console.error(err));
    }

    if (kingdomTile.id === 'golden-pantheon') {
      const roll = Math.random();
      if (roll < 0.35) {
        const subRoll = Math.random();
        if (subRoll < 0.33) {
          finalMessage += " Special reward: Dropped a bonus Crown card pack!";
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('open-card-pack', { detail: { packType: 'crown' } }));
          }
        } else if (subRoll < 0.66) {
          finalMessage += " Special reward: Found 5 bonus Gems!";
          (async () => {
            try {
              const { statsService } = await loadManagers();
              const currentStats = statsService.getCharacterStats();
              const newGems = (currentStats.gems || 0) + 5;
              await statsService.updateCharacterStats({ gems: newGems }, 'golden-pantheon-bonus');
            } catch (err) {}
          })();
        } else {
          finalMessage += " Special reward: Acquired 500 Ember Essence!";
          (async () => {
            try {
              const { invManager } = await loadManagers();
              await invManager.addToKingdomInventory(userId, {
                id: 'material-essence',
                name: 'Ember Essence',
                type: 'resource',
                quantity: 500,
                image: '/images/items/materials/material-essence.webp',
                description: 'Powerful magical essence used for upgrades.',
                emoji: '✨',
                stats: {},
                category: 'material',
                rarity: 'epic'
              });
            } catch (err) {}
          })();
        }
      }
    }

    const newEndTime = Date.now() + (kingdomTile.timerMinutes * 60 * 1000)
    setTileTimers(prev => [
      ...prev.filter(t => t.x !== x || t.y !== y),
      {
        x,
        y,
        tileId: tile.id,
        endTime: newEndTime,
        isReady: false
      }
    ])

    ;(async () => {
      try {
        const endIso = new Date(newEndTime).toISOString()
        await fetchAuthRetry('/api/property-timers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ x, y, isReady: false, endTime: endIso })
        })
        window.dispatchEvent(new CustomEvent('kingdom-building-collected'))
      } catch (e) {}
    })()

    setModalData({
      tileName: kingdomTile.name,
      goldEarned,
      itemFound: itemFound ? {
        image: itemFound,
        name: itemFound.split('/').pop()?.replace('.png', '') || 'Unknown Item',
        type: kingdomTile.itemType
      } : undefined,
      isLucky: wasLucky,
      message: finalMessage
    })

    if (wasLucky) {
      setLuckyCelebrationAmount(goldEarned)
    } else {
      setShowModal(true)
    }

    if (onGoldEarned) onGoldEarned(goldEarned)
  }

  const handleCollectAllReady = async () => {
    const readyTimers = tileTimers.filter(t => t.isReady || (t.endTime && Date.now() >= t.endTime));
    if (readyTimers.length === 0) {
      toast({ title: "Nothing to collect", description: "Wait for your buildings to finish production!" });
      return;
    }

    const collectedRewards: any[] = [];
    const itemsToProcess: { image: string; name: string; type: string }[] = [];
    const timerUpdates: { x: number; y: number; newEndTime: number; tileId: string; wasLucky: boolean; goldEarned: number; experienceAwarded: number }[] = [];

    const updatedTimers = tileTimers.map(t => {
      if (t.isReady || (t.endTime && Date.now() >= t.endTime)) {
        const kingdomTile = KINGDOM_TILES.find(kt => kt.id === t.tileId || kt.name.toLowerCase() === t.tileId?.toLowerCase());
        const durationMs = (kingdomTile?.timerMinutes || 240) * 60 * 1000;
        return {
          ...t,
          isReady: false,
          endTime: Date.now() + durationMs
        };
      }
      return t;
    });

    for (const timer of readyTimers) {
      const { x, y } = timer;
      const tile = grid[y]?.[x];
      if (!tile || tile.type === 'vacant' || tile.type === 'empty') continue;
      const tileTypeLower = (tile.type || '').toLowerCase();

      // Exclude minigames
      const isMinigame = ['dungeon', 'dungeon-keep', 'plank-labyrinth', 'labyrinth', 'plank_labyrinth', 'fortune_teller', 'fortune-teller', 'zen-garden', 'zen_garden'].some(m => tileTypeLower.includes(m));
      if (isMinigame) continue;

      // Exclude roads and paths
      const isRoadOrPath = tileTypeLower.includes('road') || tileTypeLower.includes('path') || tileTypeLower.includes('cobble');
      if (isRoadOrPath) continue;

      const kingdomTile = KINGDOM_TILES.find(kt =>
        kt.id === tile.type.toLowerCase() ||
        kt.name.toLowerCase() === tile.name.toLowerCase() ||
        kt.image === tile.image
      );
      if (!kingdomTile || kingdomTile.timerMinutes === 0) continue;

      const wasLucky = isLuckyTile(kingdomTile.luckyChance);
      let goldEarned = wasLucky ? kingdomTile.luckyGoldAmount : getRandomGold(...kingdomTile.normalGoldRange);
      const currentTier = (tile as any).level || 1;
      goldEarned = Math.floor(goldEarned * (1 + ((currentTier - 1) * 0.5)));
      const adjacencyMultiplier = calculateAdjacencyBonus(x, y, kingdomTile.id);
      
      const isTileAffectedByEvent = activeEvent && activeEvent.activeTileIds.includes(kingdomTile.id);
      const healthVitality = getHealthVitalitySync();
      const taxMultiplier = getTaxMultiplier(healthVitality);
      
      if (isTileAffectedByEvent) {
        goldEarned = Math.floor(goldEarned * activeEvent.goldMultiplier * adjacencyMultiplier * taxMultiplier);
      } else {
        goldEarned = Math.floor(goldEarned * adjacencyMultiplier * taxMultiplier);
      }

      const baseExperience = wasLucky ? Math.ceil(goldEarned * 0.5) : Math.ceil(goldEarned * 0.3);
      const experienceAwarded = isTileAffectedByEvent
        ? Math.ceil(baseExperience * activeEvent.xpMultiplier)
        : baseExperience;

      // Add to summary
      const itemFoundPath = kingdomTile.possibleItems.length > 0 ? getRandomItem(kingdomTile.possibleItems) : null;
      
      let itemName = 'Unknown Item';
      if (itemFoundPath) {
        const fileName = itemFoundPath.split('/').pop() || '';
        itemName = fileName
          .replace(/\.(png|webp)$/, '')
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        itemsToProcess.push({
          image: itemFoundPath,
          name: itemName,
          type: kingdomTile.itemType
        });
      }

      collectedRewards.push({
        tileName: kingdomTile.name,
        goldEarned,
        experienceEarned: experienceAwarded,
        itemFound: itemFoundPath ? {
          image: itemFoundPath,
          name: itemName,
          type: kingdomTile.itemType
        } : undefined,
        isLucky: wasLucky
      });

      // Update timer in our local list
      const newEndTime = Date.now() + (kingdomTile.timerMinutes * 60 * 1000);
      const timerIdx = updatedTimers.findIndex(t => t.x === x && t.y === y);
      if (timerIdx >= 0 && updatedTimers[timerIdx]) {
        updatedTimers[timerIdx] = { 
          ...updatedTimers[timerIdx]!, 
          endTime: newEndTime, 
          isReady: false 
        };
      }

      timerUpdates.push({
        x,
        y,
        newEndTime,
        tileId: kingdomTile.id,
        wasLucky,
        goldEarned,
        experienceAwarded
      });
    }

    const totalGoldGained = collectedRewards.reduce((sum, r) => sum + (r.goldEarned || 0), 0);
    const totalExpGained = collectedRewards.reduce((sum, r) => sum + (r.experienceEarned || 0), 0);

    // Optimistic UI: Open modal and update local state immediately (0ms delay)
    setTileTimers(updatedTimers);
    window.dispatchEvent(new CustomEvent('kingdom-taxes-count-update', { detail: { count: 0 } }));
    window.dispatchEvent(new CustomEvent('kingdom-building-collected'));
    hapticMedium();
    
    setSummaryRewards(collectedRewards);
    setShowSummaryModal(true);

    toast({ 
      title: "💰 Royal taxes harvested!", 
      description: `Leaf and Rockie gather the harvest bags: collected from ${readyTimers.length} buildings (+${totalGoldGained.toLocaleString()} gold, +${totalExpGained.toLocaleString()} xp).` 
    });

    notificationService.addNotification(
      "💰 Royal taxes harvested!",
      `Leaf and Rockie gather the harvest bags: collected from ${readyTimers.length} buildings (+${totalGoldGained.toLocaleString()} gold, +${totalExpGained.toLocaleString()} xp).`,
      "success",
      "medium"
    );

    // Process background persistence & single aggregated gold/exp grants non-blockingly
    (async () => {
      try {
        const { goldManager, expManager, invManager } = await loadManagers();
        if (totalGoldGained > 0) {
          await goldManager.gainGold(totalGoldGained, 'royal-taxes-collect');
          if (onGoldEarned) onGoldEarned(totalGoldGained);
        }
        if (totalExpGained > 0) {
          await expManager.gainExperience(totalExpGained, 'royal-taxes-collect', 'general');
        }

        // Add discovered goods to inventory
        if (itemsToProcess.length > 0) {
          for (const itemData of itemsToProcess) {
            if (userId) {
              await invManager.addToKingdomInventory(userId, {
                ...itemData,
                quantity: 1,
                category: 'material'
              } as any).catch((e: any) => logger.error('Failed to add batch found item to inventory', e));
            }
            if (onItemFound) onItemFound(itemData);
          }
        }
      } catch (e) {
        logger.error('Failed to process background tax rewards batch', e);
      }

      // Background persistence for property timers and events
      timerUpdates.forEach(({ x, y, newEndTime, tileId, wasLucky, goldEarned, experienceAwarded }) => {
        fetchAuthRetry('/api/property-timers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ x, y, isReady: false, endTime: new Date(newEndTime).toISOString() })
        }).catch((e: any) => logger.error('Failed to persist timer in batch', e));

        fetchAuthRetry('/api/kingdom-events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tileId, wasLucky, goldEarned, experienceAwarded })
        }).catch((e: any) => logger.error('Failed to log event in batch', e));
      });
    })();
  }

  useEffect(() => {
    const handleGlobalCollect = () => {
      handleCollectAllReady();
    };
    window.addEventListener('collect-all-kingdom-taxes', handleGlobalCollect);
    return () => window.removeEventListener('collect-all-kingdom-taxes', handleGlobalCollect);
  }, [tileTimers, grid]);

  const getUpgradeCost = (tileType: string, currentTier: number) => {
    if (currentTier >= 5) return null;
    let baseCost = 250;
    if (['mansion', 'castle', 'wizard', 'mayor', 'dungeon', 'market', 'tavern', 'monument', 'library', 'training-grounds', 'crystal_cavern', 'quest-board'].includes(tileType)) baseCost = 2500;
    else if (['temple', 'watchtower', 'fountain', 'jousting', 'archery'].includes(tileType)) baseCost = 1000;
    else if (['ruins', 'crystal_cavern', 'floating_island', 'graveyard', 'oasis'].includes(tileType)) baseCost = 5000;
    else if (['market-stalls', 'grocery', 'bakery', 'brewery', 'sawmill', 'blacksmith', 'inn', 'tavern', 'market'].includes(tileType)) baseCost = 500;
    else if (['house', 'well', 'pond', 'vegetables', 'pumpkin-patch', 'quest-board'].includes(tileType)) baseCost = 100;
    return baseCost * Math.pow(2, currentTier - 1);
  };

  const handleUpgradeTile = async (x: number, y: number, tile: Tile) => {
    if (readOnly) return;
    const currentTier = (tile as any).level || 1;
    const upgradeCost = getUpgradeCost(tile.type, currentTier);
    
    if (!upgradeCost) {
      toast({ title: "Max tier reached", description: "Montano pats the stone foundation: 'Solid as a mountain peak. This building is already at its greatest form.'" });
      return;
    }
    
    try {
      const { goldManager } = await loadManagers();
      const success = await goldManager.spendGold(upgradeCost, `upgrade_building_${tile.type}`);
      if (!success) {
        toast({ title: "Not enough gold", description: `You need ${upgradeCost.toLocaleString()} gold to upgrade to Tier ${currentTier + 1}.`, variant: "destructive" });
        return;
      }
      
      const newGrid = [...grid];
      newGrid[y] = [...(newGrid[y] || [])];
      newGrid[y][x] = { ...tile, level: currentTier + 1 } as any;
      if (onGridUpdate) {
        onGridUpdate(newGrid);
      }
      toast({ title: "Building upgraded!", description: `Oaky stretches his branches over the new roof: tier ${currentTier + 1} reached! Reward yields increased.` });
    } catch (e) {
      console.error(e);
      toast({ title: "Upgrade failed", description: "An error occurred.", variant: "destructive" });
    }
  };

  const handleMoveTile = (x: number, y: number, tile: Tile) => {
    if (tile.placedSiegeEngine) {
      const engine = tile.placedSiegeEngine;
      const propertyDef = getAvailableProperties().find(p => p.id === engine.id || p.id === engine.type) || {
        id: engine.id,
        name: engine.name,
        image: `/images/kingdom-tiles/${engine.id}.webp`,
        category: 'siege'
      };

      // Remove placedSiegeEngine from current spot during move
      const updatedGrid = grid.map(row => row.slice());
      if (updatedGrid[y] && updatedGrid[y][x]) {
        const { placedSiegeEngine, ...restTile } = updatedGrid[y][x];
        updatedGrid[y][x] = restTile as Tile;
      }
      if (onGridUpdate) {
        onGridUpdate(updatedGrid);
      }

      setMovingTileSource({ x, y });
      setSelectedProperty(propertyDef as any);
      setPlacementMode(true);
      setPropertiesOpen(false);

      toast({
        title: "Moving Siege Engine",
        description: `Select a new location for ${engine.name}.`,
      });
      return;
    }

    // Find the full property definition to select it for placement
    const propertyDef = getAvailableProperties().find(p => p.id === tile.type || p.name === tile.name) ||
      KINGDOM_TILES.find(kt => kt.id === tile.type || kt.name === tile.name);

    if (propertyDef) {
      setMovingTileSource({ x, y });
      setSelectedProperty(propertyDef as any);
      setPlacementMode(true);
      setPropertiesOpen(false);

      toast({
        title: "Moving Building",
        description: `Select a new location for ${tile.name}. Press ESC to cancel.`,
      });
    }
  };

  const handleDeleteTile = async (x: number, y: number, tile: Tile) => {
    if (tile.placedSiegeEngine) {
      handleStashSiegeEngine(x, y, tile);
      return;
    }

    if (!window.confirm(`Are you sure you want to remove ${tile.name}? It will return to your inventory.`)) return;

    // Remove from grid
    const updatedGrid = grid.map(row => row.slice());
    if (updatedGrid[y]) {
      updatedGrid[y][x] = {
        ...updatedGrid[y][x],
        type: 'vacant',
        name: 'Vacant Plot',
        image: 'Vacant.png',
        id: updatedGrid[y][x]?.id || `vacant-${x}-${y}`,
        description: 'A vacant plot ready for building.',
        connections: [],
        rotation: 0
      } as Tile;
    }

    const propertyDef = KINGDOM_TILES.find(kt => kt.name === tile.name || kt.id === tile.type);
    const tileId = propertyDef?.id || tile.type || tile.id;

    if (onTileStash) {
      onTileStash(updatedGrid, x, y, tileId);
    } else {
      if (onGridUpdate) onGridUpdate(updatedGrid);
      if (propertyDef && onTileRemove) {
        onTileRemove(propertyDef.id);
      } else if (propertyDef) {
        logger.warn('onTileRemove prop not provided');
      }
    }

    toast({
      title: "Building Stored",
      description: `${tile.name} returned to inventory.`,
    });

    // Handle inventory return in background
    (async () => {
      try {
        const { invManager } = await loadManagers();
        if (userId) {
          await invManager.removeFromKingdomInventory(userId, tileId);
        }
      } catch (e) {
        logger.error('Failed to return building to inventory', e);
      }
    })();
  };

  const handleRotateTile = (x: number, y: number, tile: Tile) => {
    if (tile.placedSiegeEngine) {
      const engine = tile.placedSiegeEngine;
      const nextRotation = (((engine.rotation || 0) + 90) % 360) as 0 | 90 | 180 | 270;
      const newGrid = grid.map(row => row.slice());
      if (newGrid[y] && newGrid[y][x]) {
        newGrid[y][x] = {
          ...newGrid[y][x],
          placedSiegeEngine: {
            ...engine,
            rotation: nextRotation
          }
        };
      }
      if (onGridUpdate) onGridUpdate(newGrid);

      toast({
        title: "Rotated Siege Engine",
        description: `Rotated ${engine.name} to ${nextRotation}°.`,
      });
      return;
    }

    const newGrid = [...grid];
    if (newGrid[y]) {
      newGrid[y] = [...newGrid[y]];
      const currentRotation = newGrid[y][x]?.rotation || 0;
      const newRotation = (currentRotation + 90) % 360 as 0 | 90 | 180 | 270;

      newGrid[y][x] = {
        ...newGrid[y][x]!,
        rotation: newRotation // Update the existing tile object with new rotation
      };

      if (onGridUpdate) onGridUpdate(newGrid);

      toast({
        title: "Rotated",
        description: `Rotated ${tile.name} to ${newRotation}°.`,
      });
    }
  };

  const formatTimeRemaining = (endTime: number) => {
    const now = Date.now() + clientSkew
    const timeLeft = endTime - now

    if (timeLeft <= 0) return 'Ready!'

    const hours = Math.floor(timeLeft / 3600000)
    const minutes = Math.floor((timeLeft % 3600000) / 60000)
    const seconds = Math.floor((timeLeft % 60000) / 1000)

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }

    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const lastCreatureInteractionRef = React.useRef<number>(0);

  const handleCreatureClick = (creature: any) => {
    const now = Date.now();
    if (now - lastCreatureInteractionRef.current < 60000) {
      toast({
        title: "Creature Resting 🌿",
        description: "The creature is resting. Interaction available again shortly!",
      });
      return;
    }
    lastCreatureInteractionRef.current = now;

    // Grant interaction reward (+5 XP or +5 Gold)
    import('@/lib/character-stats-service').then(({ addToCharacterStat }) => {
      const isGold = Math.random() > 0.5;
      if (isGold) {
        addToCharacterStat('gold', 5, 'creature-interaction');
        toast({
          title: "Creature Petted! 🐾✨",
          description: "You petted the wild creature and found 5 Gold tucked in the brush!",
        });
      } else {
        addToCharacterStat('experience', 5, 'creature-interaction');
        toast({
          title: "Creature Petted! 🐾✨",
          description: "The creature bonded with you! +5 XP earned.",
        });
      }
    }).catch(() => {
      toast({
        title: "Creature Spotted! 👀",
        description: "You spent a peaceful moment watching the wild creature.",
      });
    });
  }

  const renderGridWithBorder = () => {
    const rows = grid.length
    const cols = grid[0]?.length || 6

    return (
      <div
        className={cn(
          "relative w-full rounded-xl sm:rounded-2xl p-2.5 sm:p-4 md:p-5 bg-gradient-to-b shadow-[0_18px_45px_rgba(0,0,0,0.85)] border-2 transition-colors duration-500 select-none",
          activeSeasonTheme.wallBgClass
        )}
        style={{
          borderColor: activeSeasonTheme.wallBorderColor,
          backgroundImage: `
            repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 26px),
            repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 14px)
          `,
        }}
      >
        {/* Top & Bottom Battlement Merlons (responsive notches along fortress rampart) */}
        <div
          className="pointer-events-none absolute top-0 left-4 right-4 sm:left-7 sm:right-7 h-1.5 sm:h-2 opacity-70"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${activeSeasonTheme.wallBorderColor} 0px, ${activeSeasonTheme.wallBorderColor} 12px, transparent 12px, transparent 22px)`,
          }}
        />
        <div
          className="pointer-events-none absolute bottom-0 left-4 right-4 sm:left-7 sm:right-7 h-1.5 sm:h-2 opacity-60"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${activeSeasonTheme.wallBorderColor} 0px, ${activeSeasonTheme.wallBorderColor} 12px, transparent 12px, transparent 22px)`,
          }}
        />

        {/* 4 Responsive Corner Watchtower Turrets */}
        {[
          'top-0.5 left-0.5 sm:top-1 sm:left-1',
          'top-0.5 right-0.5 sm:top-1 sm:right-1',
          'bottom-0.5 left-0.5 sm:bottom-1 sm:left-1',
          'bottom-0.5 right-0.5 sm:bottom-1 sm:right-1',
        ].map((pos, idx) => (
          <div
            key={idx}
            className={cn(
              "pointer-events-none absolute z-30 w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full border-2 shadow-[0_3px_10px_rgba(0,0,0,0.75),inset_0_2px_4px_rgba(255,255,255,0.22)] flex items-center justify-center",
              pos
            )}
            style={{
              backgroundColor: activeSeasonTheme.wallStoneColor,
              borderColor: activeSeasonTheme.wallBorderColor,
            }}
          >
            <div
              className={cn(
                "w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shadow-inner",
                activeSeason === 'winter'
                  ? 'bg-sky-200 shadow-[0_0_6px_rgba(186,230,253,0.9)]'
                  : activeSeason === 'spring'
                  ? 'bg-pink-300 shadow-[0_0_6px_rgba(249,168,212,0.85)]'
                  : activeSeason === 'autumn'
                  ? 'bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.9)]'
                  : 'bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.9)]'
              )}
            />
          </div>
        ))}

        {/* Inner Kingdom Board */}
        <div
          className="grid gap-0 rounded-md sm:rounded-lg overflow-hidden relative bg-zinc-950 shadow-[inset_0_0_0_2px_rgba(0,0,0,0.45)]"
          style={{
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            width: '100%',
            height: 'auto',
            touchAction: 'pan-x pan-y',
          }}
          aria-label="thrivehaven-grid"
        >
          {/* Inner Rampart Cast Shadow + Seasonal Atmosphere */}
          <div
            className={cn(
              "absolute inset-0 pointer-events-none z-20 bg-gradient-to-b shadow-[inset_0_8px_22px_rgba(0,0,0,0.62)] transition-colors duration-700",
              activeSeasonTheme.ambientGlowClass
            )}
          />

          {/* Momentum Weather Overlays */}
          <div 
            className={cn(
              "absolute inset-0 pointer-events-none z-10 bg-gradient-to-tr from-amber-500/10 via-transparent to-amber-300/10 mix-blend-overlay animate-pulse shadow-[inset_0_0_50px_rgba(245,158,11,0.2)] transition-opacity duration-1000 ease-in-out",
              momentumState === 'high' ? "opacity-100" : "opacity-0"
            )}
          />
          <div 
            className={cn(
              "absolute inset-0 pointer-events-none z-10 bg-slate-900/50 transition-opacity duration-1000 ease-in-out shadow-[inset_0_0_100px_rgba(0,0,0,0.7)]",
              momentumState === 'low' ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Living World Creature Layer */}
          <CreatureLayer grid={grid} mapType="kingdom" />

          {grid.map((row, y) => 
            row?.map((tile, x) => {
              if (!tile) return <div key={`empty-${x}-${y}`} className="w-full h-full aspect-square bg-zinc-950" />;

              const timer = tileTimers.find(t => t.x === x && t.y === y);
              const kingdomTile = KINGDOM_TILES.find(kt => 
                kt.id === tile.type?.toLowerCase() || 
                kt.name?.toLowerCase() === tile.name?.toLowerCase()
              );

              return (
                <KingdomTileItem
                  key={`${tile.id || 'tile'}-${x}-${y}`}
                  x={x}
                  y={y}
                  tile={tile}
                  timer={timer}
                  kingdomTile={kingdomTile}
                  currentTier={(tile as any).level || 1}
                  placementMode={!!placementMode}
                  readOnly={!!readOnly}
                  focusCategory={focusCategory}
                  pendingHabits={pendingHabits}
                  hasChaosRift={chaosRiftTiles.has(tile.id)}
                  season={activeSeason}
                  onClick={handleTileClick}
                  onMove={handleMoveTile}
                  onDelete={handleDeleteTile}
                  onRotate={handleRotateTile}
                  formatTimeRemaining={formatTimeRemaining}
                />
              );
            })
          )}

          {/* Main Character Sprite Overlay */}
          {kingdomPlayerPos && (
            <div
              className="absolute pointer-events-none z-30 transition-all duration-300 ease-out flex items-center justify-center"
              style={{
                top: `${(kingdomPlayerPos.y / rows) * 100}%`,
                left: `${(kingdomPlayerPos.x / cols) * 100}%`,
                width: `${(1 / cols) * 100}%`,
                height: `${(1 / rows) * 100}%`,
              }}
            >
              <AnimatedCharacterSprite
                playerLevel={playerLevel}
                playerPosition={kingdomPlayerPos}
                isOnWater={['water', 'waterway_canal', 'serene_lake'].includes(
                  (grid[kingdomPlayerPos.y]?.[kingdomPlayerPos.x]?.type || '').toLowerCase()
                )}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* Kingdom Control Bar - Season Switcher + Materials & Build Resources */}
      <div className="w-full mb-2 sm:mb-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 px-3 sm:px-5 py-2.5 bg-zinc-950/90 border border-zinc-800/50 rounded-2xl shadow-xl">
        {/* Season Switcher Pill */}
        <div className="flex items-center gap-1.5 overflow-x-auto mobile-scroll-hide whitespace-nowrap pb-0.5 lg:pb-0">
          <span className="text-[11px] font-serif text-zinc-400 mr-1 shrink-0">Season:</span>
          {([
            { id: 'auto', label: 'Auto', emoji: '🗓️' },
            { id: 'spring', label: 'Spring', emoji: '🌸' },
            { id: 'summer', label: 'Summer', emoji: '☀️' },
            { id: 'autumn', label: 'Autumn', emoji: '🎃' },
            { id: 'winter', label: 'Winter', emoji: '❄️' },
          ] as const).map((opt) => {
            const isSelected = seasonSetting === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectSeason(opt.id)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-[11px] font-serif font-bold border transition-all flex items-center gap-1 shrink-0 cursor-pointer",
                  isSelected
                    ? activeSeasonTheme.wallAccentClass
                    : "bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                )}
              >
                <span>{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center: Resource HUD */}
        <div className="flex items-center gap-2 bg-zinc-950/90 px-3 py-1.5 rounded-xl border border-amber-900/30 shadow-inner overflow-x-auto max-w-full mobile-scroll-hide whitespace-nowrap snap-start shrink-0">
          {/* Build Tokens */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-950/40 border border-amber-500/40 hover:bg-amber-900/30 transition-all cursor-help">
                <span className="text-base filter drop-shadow">👑</span>
                <div className="flex flex-col leading-none">
                  <span className="font-bold font-mono text-yellow-300 text-xs">{buildTokens}</span>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Build Tokens: Specific currency for constructing buildings</p>
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-5 bg-amber-900/40 mx-0.5" />

          {/* Construction Materials - Dynamic List */}
          {[
            { id: 'material-logs', label: 'Logs', icon: '🪵', source: 'Harvested from Forest & Lumber Mill tiles' },
            { id: 'material-stone', label: 'Stone', icon: '🪨', source: 'Gathered from Quarry & Mountain tiles' },
            { id: 'material-water', label: 'Water', icon: '💧', source: 'Collected from Well & River tiles' },
            { id: 'material-planks', label: 'Planks', icon: '🪚', source: 'Crafted in Sawmill or Scavenged' },
            { id: 'material-stone-block', label: 'Blocks', icon: '🧱', source: 'Cut in Masonry Workshop' }
          ].map(mat => {
            const item = inventory?.find(i => i.id === mat.id || i.name?.toLowerCase() === mat.label.toLowerCase());
            const qty = item?.quantity || 0;

            return (
              <Tooltip key={mat.id}>
                <TooltipTrigger asChild>
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-900/80 border border-amber-900/20 hover:border-amber-500/40 transition-colors cursor-help ${qty === 0 ? 'opacity-50' : ''}`}>
                    <span className="text-base filter drop-shadow">{mat.icon}</span>
                    <span className="font-bold font-mono text-amber-200 text-xs">{qty}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-bold text-amber-400">{mat.label}</p>
                  <p className="text-xs text-zinc-300">{qty > 0 ? `Current inventory: ${qty}` : mat.source}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-3 snap-start shrink-0 bg-zinc-950/80 p-1.5 rounded-xl border border-white/5">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="w-10 h-10 bg-gradient-to-br from-zinc-700 to-zinc-900 border border-zinc-600 text-white rounded-xl shadow-lg flex items-center justify-center hover:from-zinc-600 hover:to-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation transition-all hover:scale-105 active:scale-95 min-h-[44px] min-w-[44px]"
                onClick={expandKingdomGrid}
                disabled={!canExpand}
                aria-label="Expand kingdom grid"
              >
                <span className="text-lg">🏗️</span>
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="left"
              className="bg-zinc-900 text-white border-amber-800/30 max-w-xs break-words"
            >
              {canExpand
                ? `Expand kingdom (Level ${playerLevel} required: ${nextExpansionLevel})`
                : `Requires Level ${nextExpansionLevel} to expand (Current: ${playerLevel})`
              }
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-800 border-2 border-amber-500/30 text-white rounded-xl shadow-lg flex items-center justify-center text-2xl font-bold hover:from-amber-500 hover:to-amber-700 hover:border-amber-400/50 focus:outline-none focus:ring-2 focus:ring-amber-500 touch-manipulation transition-all hover:scale-105 active:scale-95 group min-h-[44px] min-w-[44px]"
                aria-label="Open properties panel"
                onClick={() => setPropertiesOpen(true)}
              >
                <span className="filter drop-shadow-md group-hover:block transition-all">🏢</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>Manage Properties</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="relative w-full flex flex-col items-center justify-center">
        {/* Automated Tax Collection Banner */}


        {/* Placement mode indicator & rotation confirmation preview */}
        {placementMode && selectedProperty && (
          <div className="absolute top-4 left-4 z-30 bg-gradient-to-r from-amber-950/95 via-zinc-950 to-zinc-950 border-2 border-amber-500/60 text-white px-4 py-3 rounded-2xl shadow-2xl flex flex-wrap items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300 font-bold text-sm">
                🏗️
              </div>
              <div>
                <span className="text-xs font-bold text-amber-300 block font-serif">Placing: {selectedProperty.name}</span>
                <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-1.5 flex-wrap">
                  <span>Select tile • <strong className="text-emerald-400 font-bold">🧭 Facing {placementRotation === 0 ? 'North (0°)' : placementRotation === 90 ? 'East (90°)' : placementRotation === 180 ? 'South (180°)' : 'West (270°)'}</strong></span>
                  <span className="bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 px-2 py-0.5 rounded font-bold animate-pulse">
                    ✨ Synergy Snap Guidelines Active (+10% Yield)
                  </span>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 border-l border-zinc-800 pl-3">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 bg-zinc-900 border-amber-500/40 text-amber-300 text-xs font-bold gap-1 hover:bg-zinc-800"
                onClick={(e) => {
                  e.stopPropagation();
                  toast({ title: "Tile Rotated 90°", description: "Facing direction updated: 90° East." });
                }}
              >
                🔄 Rotate 90°
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-8 text-xs text-zinc-400 hover:text-white"
                onClick={() => setPlacementMode(false)}
              >
                Cancel (ESC)
              </Button>
            </div>
          </div>
        )}

        {renderGridWithBorder()}
      </div>

      <AnimatePresence>
        {luckyCelebrationAmount !== null && (
          <LuckyCelebration
            amount={luckyCelebrationAmount}
            onComplete={handleLuckyComplete}
          />
        )}
      </AnimatePresence>

      <KingdomPropertiesInventory
        open={propertiesOpen}
        onClose={() => setPropertiesOpen(false)}
        inventory={inventory}
        grid={grid}
        inventoryItems={inventoryItems}
        tiles={getAvailableProperties().map(p => ({ ...p, image: p.image?.startsWith('/') ? p.image : `/images/kingdom-tiles/${p.image}` }))}
        selectedTile={selectedInventoryTile}
        setSelectedTile={(tile) => {
          setSelectedInventoryTile(tile as any);
          if (tile) {
            handlePropertySelect(tile as any); // This sets placement mode and closes panel
          }
        }}
        onBuy={(tile, method, quantity) => {
          handleBuyProperty(tile as any, method as any, quantity);
        }}
        onBuyToken={async () => {
          try {
            const managers = await loadManagers();
            if (!managers.goldManager) return;
            
            const success = await managers.goldManager.spendGold(1000, 'build-token-purchase');
            if (success) {
              const { statsService: stats } = managers;
              setBuildTokens(prev => {
                const newVal = (prev || 0) + 1;
                if (stats?.updateCharacterStats) {
                  stats.updateCharacterStats({ build_tokens: newVal }, 'build-token-purchase');
                }
                return newVal;
              });
              toast({ title: "Token purchased!", description: "You exchanged 1000g for 1 build token." });
            } else {
              toast({ title: "Purchase failed", description: "Insufficient gold.", variant: "destructive" });
            }
          } catch (e) {
            logger.error('Error in onBuyToken:', e);
            toast({ title: "Purchase error", description: "Action failed.", variant: "destructive" });
          }
        }}
        tokens={buildTokens}
        playerLevel={playerLevel}
      />

      {
        /* Kingdom Tile Reward Modal */
        showModal && modalData && (
          <KingdomTileModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            reward={modalData}
            onCollectAll={handleCollectAllReady}
            hasBatchReady={tileTimers.filter(t => t.isReady).length > 1}
          />
        )
      }

      {/* Kingdom Harvest Summary Modal */}
      <KingdomSummaryModal
        isOpen={showSummaryModal}
        onClose={() => setShowSummaryModal(false)}
        rewards={summaryRewards}
      />

      {/* Zen Garden Meditation Modal */}
      <ZenMeditateModal
        isOpen={zenModalOpen}
        onClose={() => setZenModalOpen(false)}
      />

      {/* Mobile Tile Action Sheet */}
      <TileActionSheet
        isOpen={actionSheetOpen}
        onClose={() => {
          setActionSheetOpen(false);
          setActionSheetTile(null);
        }}
        tile={actionSheetTile?.tile || null}
        tileName={actionSheetTile?.tile?.name || actionSheetTile?.tile?.type || ''}
        isReady={actionSheetTile?.timer?.isReady || false}
        timeRemaining={actionSheetTile?.timer ? formatTimeRemaining(actionSheetTile.timer.endTime) : undefined}
        onMove={() => {
          if (actionSheetTile) {
            handleMoveTile(actionSheetTile.x, actionSheetTile.y, actionSheetTile.tile);
          }
        }}
        onUpgrade={() => {
          if (actionSheetTile) {
            handleUpgradeTile(actionSheetTile.x, actionSheetTile.y, actionSheetTile.tile);
          }
        }}
        onEnter={actionSheetTile && [
          'daily-hub', 'dailyhub', 'daily_hub', 'dungeon', 'dungeon-keep', 'quest-board', 'market',
          'market-stalls', 'mystic_bazaar', 'airship_harbor', 'housecup',
          'observatory', 'hall_of_champions', 'titan_watchtower', 'castle',
          'library', 'barracks', 'training-grounds', 'training_grounds', 'monument', 'hall_of_fame',
          'tavern', 'inn', 'town-hall', 'town_hall', 'mayor', 'plank-labyrinth',
          'fortune_teller', 'fortune-teller', 'apotheca', 'siege_workshop', 'prison'
        ].includes(actionSheetTile.tile.type) ? () => {
          if (actionSheetTile) {
            handleTileClick(actionSheetTile.x, actionSheetTile.y, actionSheetTile.tile);
            setActionSheetOpen(false);
          }
        } : undefined}
        canUpgrade={actionSheetTile ? !['path', 'dirt-path', 'road', 'cobblestone', 'water', 'grass', 'vacant', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad', 'waterway_canal'].includes(actionSheetTile.tile.type) : false}
        upgradeCost={actionSheetTile ? (getUpgradeCost(actionSheetTile.tile.type, (actionSheetTile.tile as any).level || 1) || undefined) : undefined}
        currentTier={actionSheetTile ? ((actionSheetTile.tile as any).level || 1) : 1}
        onDelete={() => {
          if (actionSheetTile) {
            handleDeleteTile(actionSheetTile.x, actionSheetTile.y, actionSheetTile.tile);
          }
        }}
        onRotate={() => {
          if (actionSheetTile) {
            handleRotateTile(actionSheetTile.x, actionSheetTile.y, actionSheetTile.tile);
          }
        }}
        onCollect={actionSheetTile?.timer?.isReady ? () => {
          if (actionSheetTile) {
            collectPropertyTile(actionSheetTile.x, actionSheetTile.y, actionSheetTile.tile);
          }
        } : undefined}
        onInspect={() => {
          if (actionSheetTile) {
            handleTileClick(actionSheetTile.x, actionSheetTile.y, actionSheetTile.tile);
            setActionSheetOpen(false);
          }
        }}
        onCollectAll={handleCollectAllReady}
        hasBatchReady={tileTimers.filter(t => t.isReady).length > 1}
        onMeditate={actionSheetTile?.tile?.type === 'zen-garden' ? () => {
          setZenModalOpen(true);
        } : undefined}
      />
      {prisonModalOpen && (
        <PrisonModal
          open={prisonModalOpen}
          onOpenChange={setPrisonModalOpen}
        />
      )}
      {apothecaModalOpen && (
        <ApothecaModal
          open={apothecaModalOpen}
          onOpenChange={setApothecaModalOpen}
        />
      )}
      {siegeWorkshopModalOpen && (
        <SiegeWorkshopModal
          open={siegeWorkshopModalOpen}
          onOpenChange={setSiegeWorkshopModalOpen}
        />
      )}
      {abbeyModalOpen && (
        <AbbeyModal
          open={abbeyModalOpen}
          onOpenChange={setAbbeyModalOpen}
        />
      )}
      {fortuneModalOpen && fortuneTileData && (
        <FortuneTellerModal
          open={fortuneModalOpen}
          onOpenChange={setFortuneModalOpen}
          x={fortuneTileData.x}
          y={fortuneTileData.y}
          tileId={fortuneTileData.tileId}
          onComplete={() => {
            const now = new Date();
            const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0).getTime();
            setTileTimers(prev => [
              ...prev.filter(t => t.x !== fortuneTileData.x || t.y !== fortuneTileData.y),
              {
                x: fortuneTileData.x,
                y: fortuneTileData.y,
                tileId: 'fortune_teller',
                endTime: localMidnight,
                isReady: false
              }
            ]);
            fetchAuthRetry('/api/property-timers', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ x: fortuneTileData.x, y: fortuneTileData.y, isReady: false, endTime: new Date(localMidnight).toISOString(), tileId: 'fortune_teller' })
            }).catch(() => {});
          }}
        />
      )}
      {plankModalOpen && plankTileData && (
        <PlankPuzzleModal
          isOpen={plankModalOpen}
          onClose={() => {
            setPlankModalOpen(false);
            setPlankTileData(null);
          }}
          onComplete={async (success, gold, xp) => {
            if (success && plankTileData) {
              const now = new Date();
              const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0).getTime();
              setTileTimers(prev => [
                ...prev.filter(t => t.x !== plankTileData.x || t.y !== plankTileData.y),
                {
                  x: plankTileData.x,
                  y: plankTileData.y,
                  tileId: 'plank-labyrinth',
                  endTime: localMidnight,
                  isReady: false
                }
              ]);

              try {
                const endIso = new Date(localMidnight).toISOString();
                await fetchAuthRetry('/api/property-timers', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ x: plankTileData.x, y: plankTileData.y, isReady: false, endTime: endIso, tileId: 'plank-labyrinth' })
                });
                window.dispatchEvent(new CustomEvent('kingdom-building-collected'));
              } catch (e) {}

              try {
                const { goldManager, expManager, statsService } = await loadManagers();
                goldManager.gainGold(gold, 'tile-collect:plank-labyrinth');
                expManager.gainExperience(xp, 'tile-collect:plank-labyrinth', 'general');

                const currentStats = statsService.getCharacterStats();
                const newTokens = (currentStats.build_tokens || 0) + 3;
                await statsService.updateCharacterStats({ build_tokens: newTokens }, 'plank-labyrinth-solve');
                setBuildTokens(newTokens);
              } catch (err) {
                console.error('Failed to award plank labyrinth rewards:', err);
              }
            }
          }}
        />
      )}
      {specialModalOpen && specialTileData && (
        <SpecialTileModal
          isOpen={specialModalOpen}
          onClose={() => {
            setSpecialModalOpen(false);
            setSpecialTileData(null);
          }}
          tile={specialTileData.tile}
          timer={specialTileData.timer}
          onCollect={() => {
            collectPropertyTile(specialTileData.x, specialTileData.y, specialTileData.tile);
            setSpecialModalOpen(false);
            setSpecialTileData(null);
          }}
        />
      )}
      {sewerModalOpen && (
        <SewerPipesModal
          isOpen={sewerModalOpen}
          onClose={() => setSewerModalOpen(false)}
        />
      )}
      {penguinModalOpen && (
        <PenguinIceSlideModal
          isOpen={penguinModalOpen}
          onClose={() => setPenguinModalOpen(false)}
        />
      )}
      {joustModalOpen && (
        <JoustingTournamentModal
          isOpen={joustModalOpen}
          onClose={() => setJoustModalOpen(false)}
        />
      )}
      {catapultModalOpen && (
        <SiegeBattleshipModal
          isOpen={catapultModalOpen}
          onClose={() => setCatapultModalOpen(false)}
        />
      )}
      {stoneMonumentModalOpen && (
        <HabitStoneMonumentModal
          isOpen={stoneMonumentModalOpen}
          onClose={() => setStoneMonumentModalOpen(false)}
        />
      )}
      {waypointModalOpen && selectedWaypointTileType && (
        <WaypointPreviewModal
          isOpen={waypointModalOpen}
          onClose={() => {
            setWaypointModalOpen(false);
            setSelectedWaypointTileType(null);
          }}
          tileType={selectedWaypointTileType}
          onConfirmNavigate={(url) => {
            if (url.includes('tab=')) {
              const tab = new URLSearchParams(url.split('?')[1] || '').get('tab');
              if (tab) {
                window.dispatchEvent(new CustomEvent('switch-kingdom-tab', { detail: { tab } }));
              }
            }
            router.push(url);
          }}
        />
      )}
    </div >
  )
}