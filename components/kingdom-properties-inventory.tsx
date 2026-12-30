"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { Tile } from '@/types/tiles';
import { cn } from '@/lib/utils';
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Coins, LayoutGrid, Gem, Check, Castle, ScrollText, Lock, X, ChevronDown } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PropertyTile {
  id: string;
  name: string;
  image: string;
  description?: string | undefined;
  cost?: number | undefined;
  tokenCost?: number | undefined;
  gemCost?: number | undefined;
  materialCost?: { itemId: string; quantity: number }[] | undefined;
  quantity?: number | undefined;
  levelRequired?: number | undefined;
  placedCount?: number | undefined;
  category?: string | undefined;
  isSeasonal?: boolean | undefined;
  eventType?: string | undefined;
}

interface KingdomPropertiesInventoryProps {
  open: boolean;
  onClose: () => void;
  inventory: any[];
  tiles: PropertyTile[];
  selectedTile: PropertyTile | null;
  setSelectedTile: (tile: PropertyTile | null) => void;
  onBuy?: (tile: PropertyTile, method: 'gold' | 'tokens' | 'materials' | 'gems', quantity: number) => void;
  onBuyToken?: () => void;
  tokens?: number | undefined;
  playerLevel?: number | undefined;
  grid?: Tile[][] | Record<string, Tile>;
  inventoryItems?: any[] | undefined;
  userId?: string | null | undefined;
}

// Tiles excluded from the Kingdom city-builder shop:
// - Kingdom-only navigation/hub tiles (already live on the Kingdom hub/header)
// - Realm-only world wonders & macro landmarks (belong in /realm)
// - Siege engines (belong in /realm on walkable battlefield terrain for Titan Raids)
// Note: siege_workshop and apotheca ARE buyable/placeable Kingdom workshops so they stay included!
const EXCLUDED_SHOP_TILE_IDS = new Set([
  'daily-hub',
  'dailyhub',
  'daily_hub',
  'quest-board',
  'questboard',
  'entrance',
  'monument',
  'housecup',
  'mystic_bazaar',
  'airship_harbor',
  'observatory',
  'hall_of_champions',
  'titan_watchtower',
  'dungeon',
  // Realm-only world wonders & landmarks
  'crystal_cavern',
  'floating_island',
  'crystal_cascades',
  'mystic-obelisk',
  'golden-pantheon',
  'astral_citadel_monument',
  // Realm-only siege engines
  'siege_catapult',
  'siege_scorpion',
  'siege_battering_ram',
  'siege_trebuchet',
  'siege_tower',
  'siege_flame_ballista',
  'siege_spring_cannon',
  'siege_ether_mortar',
  'siege_dragon_mortar',
  'siege_astral_projector',
]);

// Duplicate aliases / duplicate-art shop twins hidden from the Buy shop (existing placed/owned tiles stay functional)
const DUPLICATE_BUY_TILE_IDS = new Set([
  'zen_garden',
  'astral_citadel',
  'market', // duplicate art of market-stalls (MarketStalls.webp, 400g)
  'tavern', // duplicate art of inn (Inn.webp)
]);

type PropertyCategoryId =
  | 'roads'
  | 'workshops'
  | 'markets'
  | 'homes'
  | 'martial'
  | 'sanctuaries'
  | 'seasonal';

interface PropertyCategoryDef {
  id: PropertyCategoryId;
  label: string;
}

const PROPERTY_CATEGORIES: PropertyCategoryDef[] = [
  { id: 'roads', label: 'Roads & waterways' },
  { id: 'workshops', label: 'Workshops & resources' },
  { id: 'markets', label: 'Markets & taverns' },
  { id: 'homes', label: 'Homes & civic' },
  { id: 'martial', label: 'Martial & defense' },
  { id: 'sanctuaries', label: 'Sanctuaries & minigames' },
  { id: 'seasonal', label: 'Seasonal' },
];

const ROAD_TILE_IDS = new Set([
  'crossroad',
  'straightroad',
  'cornerroad',
  'tsplitroad',
  'waterway_canal',
  'serene_lake',
]);

const WORKSHOP_TILE_IDS = new Set([
  'siege_workshop',
  'apotheca',
  'blacksmith',
  'sawmill',
  'stone-quarry',
  'gold-mine',
  'iron-mine',
  'windmill',
  'granary',
  'vegetables',
  'fisherman',
  'stable',
  'well',
]);

const MARKET_TILE_IDS = new Set([
  'market',
  'market-stalls',
  'grocery',
  'foodcourt',
  'inn',
  'tavern',
  'jester_stage',
]);

const HOME_CIVIC_TILE_IDS = new Set([
  'house',
  'mansion',
  'mayor',
  'castle',
  'fountain',
  'pond',
  'library',
  'scriptorium',
]);

const MARTIAL_TILE_IDS = new Set([
  'training-grounds',
  'archery',
  'jousting',
  'watchtower',
  'falconer',
  'prison',
]);

const SANCTUARY_TILE_IDS = new Set([
  'zen-garden',
  'plank-labyrinth',
  'fortune_teller',
  'hangman_station',
  'temple',
  'monastery',
  'wizard',
  'traveler-camp',
  'dragon-hatchery',
  'dragon_den',
  'kraken_cove',
]);

function classifyPropertyTile(tile: PropertyTile): PropertyCategoryId {
  const id = (tile.id || '').toLowerCase();
  if (
    tile.isSeasonal ||
    id.includes('winter') ||
    id.includes('snowy') ||
    id.includes('ice-sculpture') ||
    id.includes('pumpkin') ||
    id.includes('harvest') ||
    id.includes('spring-park') ||
    id.includes('solstice') ||
    id.includes('fireworks') ||
    id.includes('royal-forge') ||
    id === 'bakery' ||
    id === 'brewery'
  ) {
    return 'seasonal';
  }
  if (ROAD_TILE_IDS.has(id)) return 'roads';
  if (WORKSHOP_TILE_IDS.has(id)) return 'workshops';
  if (MARKET_TILE_IDS.has(id)) return 'markets';
  if (HOME_CIVIC_TILE_IDS.has(id)) return 'homes';
  if (MARTIAL_TILE_IDS.has(id)) return 'martial';
  if (SANCTUARY_TILE_IDS.has(id)) return 'sanctuaries';
  return 'workshops';
}

export function KingdomPropertiesInventory({
  open,
  onClose,
  inventory = [],
  tiles = [],
  selectedTile,
  setSelectedTile,
  onBuy,
  tokens = 0,
  playerLevel = 1,
  grid = {},
}: KingdomPropertiesInventoryProps) {
  const [activeTab, setActiveTab] = useState<'place' | 'buy'>('place');
  const [selectedBuyCategory, setSelectedBuyCategory] = useState<PropertyCategoryId>('roads');
  const [selectedPlaceCategory, setSelectedPlaceCategory] = useState<PropertyCategoryId | 'all'>('all');
  const [playerGold, setPlayerGold] = useState(0);

  // Sync gold from local storage or events
  useEffect(() => {
    if (!open) return;
    const fetchGold = () => {
      try {
        const stats = JSON.parse(localStorage.getItem('character-stats') || '{}');
        setPlayerGold(stats.gold || 0);
      } catch {
        setPlayerGold(0);
      }
    };
    fetchGold();
    window.addEventListener('character-stats-update', fetchGold);
    return () => window.removeEventListener('character-stats-update', fetchGold);
  }, [open]);

  // Close on Escape key so players can inspect the map freely
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  // Deduplicated shop catalog with hub/realm/duplicate tiles removed
  const shopTiles = useMemo(() => {
    const seen = new Set<string>();
    return tiles.filter((tile) => {
      const id = (tile.id || '').toLowerCase();
      if (!id || EXCLUDED_SHOP_TILE_IDS.has(id) || DUPLICATE_BUY_TILE_IDS.has(id)) return false;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [tiles]);

  // Group shop tiles by category so only the selected category mounts & loads images
  const shopTilesByCategory = useMemo(() => {
    const groups: Record<PropertyCategoryId, PropertyTile[]> = {
      roads: [],
      workshops: [],
      markets: [],
      homes: [],
      martial: [],
      sanctuaries: [],
      seasonal: [],
    };
    shopTiles.forEach((tile) => {
      groups[classifyPropertyTile(tile)].push(tile);
    });
    return groups;
  }, [shopTiles]);

  const visibleBuyCategories = useMemo(
    () => PROPERTY_CATEGORIES.filter((cat) => shopTilesByCategory[cat.id].length > 0),
    [shopTilesByCategory]
  );

  // Owned placeable tiles (players can still place already-owned market/tavern tiles with zero regression)
  const ownedPlaceTiles = useMemo(() => {
    const seen = new Set<string>();
    return inventory.filter((item) => {
      if ((item.quantity || 0) <= 0) return false;
      const id = (item.id || item.type || '').toLowerCase();
      if (!id || EXCLUDED_SHOP_TILE_IDS.has(id) || id === 'zen_garden' || id === 'astral_citadel') return false;
      const existsInCatalog = tiles.some((t) => t.id === item.id || t.id === item.type);
      if (!existsInCatalog) return false;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [inventory, tiles]);

  const ownedPlaceCountsByCategory = useMemo(() => {
    const counts: Record<PropertyCategoryId, number> = {
      roads: 0,
      workshops: 0,
      markets: 0,
      homes: 0,
      martial: 0,
      sanctuaries: 0,
      seasonal: 0,
    };
    ownedPlaceTiles.forEach((item) => {
      const catalogMatch = tiles.find((t) => t.id === item.id || t.id === item.type);
      counts[classifyPropertyTile(catalogMatch || item)] += 1;
    });
    return counts;
  }, [ownedPlaceTiles, tiles]);

  const filteredPlaceTiles = useMemo(() => {
    if (selectedPlaceCategory === 'all') return ownedPlaceTiles;
    return ownedPlaceTiles.filter((item) => {
      const catalogMatch = tiles.find((t) => t.id === item.id || t.id === item.type);
      return classifyPropertyTile(catalogMatch || item) === selectedPlaceCategory;
    });
  }, [ownedPlaceTiles, selectedPlaceCategory, tiles]);

  if (!open) return null;

  const isLevelUnlocked = (tile: PropertyTile) => !tile.levelRequired || playerLevel >= tile.levelRequired;

  const getPlacedCount = (tileId: string) => {
    let count = 0;
    if (Array.isArray(grid)) {
      grid.forEach(row => {
        row.forEach(t => {
          if (t && t.type === tileId) count++;
        });
      });
    } else {
      Object.values(grid).forEach(t => {
        if (t && t.type === tileId) count++;
      });
    }
    return count;
  };

  const activeCategoryTiles = shopTilesByCategory[selectedBuyCategory] || [];

  return (
    /* Outer positioning wrapper MUST NOT have role="dialog" — theme CSS styles [role="dialog"] with an opaque background! */
    <div className="fixed inset-0 z-50 pointer-events-none flex flex-col justify-end sm:flex-row sm:justify-end">
      {/* Right-hand slide-over drawer: map remains completely visible and interactive on the left */}
      <div
        role="dialog"
        aria-modal="false"
        aria-label="Kingdom properties"
        className="pointer-events-auto bg-zinc-950/95 backdrop-blur-md w-full h-[58dvh] sm:h-full sm:max-w-sm md:max-w-md border-t sm:border-t-0 sm:border-l border-amber-900/40 rounded-t-2xl sm:rounded-none shadow-2xl flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-right duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b border-amber-900/25 bg-zinc-950 rounded-t-2xl sm:rounded-none shrink-0">
          <h2 className="text-lg sm:text-xl font-bold font-serif text-amber-300 flex items-center gap-2.5">
            <Castle className="w-5 h-5 text-amber-400 shrink-0" />
            Kingdom properties
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close properties panel"
            className="text-zinc-400 hover:text-white rounded-full w-11 h-11 min-h-[44px] min-w-[44px] shrink-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Tokens & Gold Row */}
        <div className="px-5 py-3 bg-zinc-950/90 border-b border-amber-900/20 flex items-center gap-6 shrink-0">
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400">Build tokens</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <ScrollText className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-lg font-mono font-bold text-amber-100">{tokens}</span>
            </div>
          </div>
          <div className="w-px h-8 bg-amber-900/25" />
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400">Kingdom gold</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <AnimatedNumber value={playerGold} className="text-lg font-mono font-bold text-amber-400" />
            </div>
          </div>
        </div>

        {/* Place / Buy Tabs + Category Dropdown */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'place' | 'buy')} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-amber-900/20 bg-zinc-900/50 shrink-0 space-y-3">
            <TabsList className="grid grid-cols-2 bg-zinc-950 border border-amber-900/30 p-1 rounded-xl w-full">
              <TabsTrigger
                value="place"
                className="rounded-lg data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-xs font-bold flex items-center gap-2"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Place ({ownedPlaceTiles.length})
              </TabsTrigger>
              <TabsTrigger
                value="buy"
                className="rounded-lg data-[state=active]:bg-amber-600 data-[state=active]:text-white transition-all text-xs font-bold flex items-center gap-2"
              >
                <Coins className="w-3.5 h-3.5" />
                Buy
              </TabsTrigger>
            </TabsList>

            {/* Category Dropdown (lazy loads only the selected category's tiles) */}
            {activeTab === 'buy' && (
              <div className="relative">
                <select
                  value={selectedBuyCategory}
                  onChange={(e) => setSelectedBuyCategory(e.target.value as PropertyCategoryId)}
                  aria-label="Select property category"
                  className="w-full bg-zinc-950 border border-amber-900/40 hover:border-amber-500/60 text-zinc-100 rounded-lg px-3.5 py-2.5 pr-10 text-sm font-serif focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer appearance-none transition-colors min-h-[44px]"
                >
                  {visibleBuyCategories.map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-zinc-950 text-zinc-100">
                      {cat.label} ({shopTilesByCategory[cat.id].length})
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-amber-400">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            )}

            {activeTab === 'place' && ownedPlaceTiles.length > 0 && (
              <div className="relative">
                <select
                  value={selectedPlaceCategory}
                  onChange={(e) => setSelectedPlaceCategory(e.target.value as PropertyCategoryId | 'all')}
                  aria-label="Filter owned properties"
                  className="w-full bg-zinc-950 border border-amber-900/40 hover:border-amber-500/60 text-zinc-100 rounded-lg px-3.5 py-2.5 pr-10 text-sm font-serif focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer appearance-none transition-colors min-h-[44px]"
                >
                  <option value="all" className="bg-zinc-950 text-zinc-100">
                    All owned ({ownedPlaceTiles.length})
                  </option>
                  {PROPERTY_CATEGORIES.filter((cat) => ownedPlaceCountsByCategory[cat.id] > 0).map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-zinc-950 text-zinc-100">
                      {cat.label} ({ownedPlaceCountsByCategory[cat.id]})
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-amber-400">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 pb-28 sm:pb-10 pb-safe bg-zinc-950/60">
            {/* ── PLACE tab (1 column) ─────────────────────────────────── */}
            <TabsContent value="place" className="mt-4">
              {filteredPlaceTiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center text-zinc-400 border border-dashed border-amber-900/35 rounded-xl bg-zinc-950/80">
                  <Castle className="w-10 h-10 text-amber-500/60 mb-3" />
                  <h3 className="text-base font-semibold text-amber-200 mb-1">No properties ready</h3>
                  <p className="text-xs text-zinc-400 max-w-xs mb-4">
                    Buy buildings in the shop to expand your kingdom map.
                  </p>
                  <Button variant="default" size="sm" onClick={() => setActiveTab('buy')}>
                    Shop
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 pb-24 sm:pb-6">
                  {filteredPlaceTiles.map((tile) => (
                    <TileCard
                      key={`inv-${tile.id}`}
                      tile={tile}
                      owned={tile.quantity || 0}
                      placedCount={getPlacedCount(tile.id)}
                      mode="place"
                      isSelected={selectedTile?.id === tile.id}
                      onSelect={() => setSelectedTile(tile)}
                      catalogTiles={tiles}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ── BUY tab (1 column, lazy per selected category) ──────── */}
            <TabsContent value="buy" className="mt-4">
              <div className="grid grid-cols-1 gap-3 pb-24 sm:pb-6">
                {activeCategoryTiles.map((tile) => {
                  const invItem = inventory.find(i => i.id === tile.id);
                  const owned = invItem?.quantity || 0;
                  const placed = getPlacedCount(tile.id);
                  const unlocked = isLevelUnlocked(tile);

                  return (
                    <div key={`buy-${tile.id}`} className={cn("relative transition-opacity duration-200", !unlocked && "opacity-70")}>
                      {!unlocked && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/55 rounded-xl backdrop-blur-[1px]">
                          <div className="flex items-center gap-2 bg-zinc-950/95 px-3.5 py-2 rounded-lg border border-amber-900/40">
                            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                            <span className="text-xs font-semibold text-amber-200">Unlocks at level {tile.levelRequired}</span>
                          </div>
                        </div>
                      )}
                      <TileCard
                        tile={tile}
                        owned={owned}
                        placedCount={placed}
                        mode="buy"
                        playerLevel={playerLevel}
                        tokens={tokens}
                        onAction={(method, qty) => onBuy && onBuy(tile, method, qty)}
                        catalogTiles={tiles}
                      />
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

function getTileImageSrc(tile: PropertyTile, catalogTiles?: PropertyTile[]): string {
  if (tile.id?.startsWith('siege_')) {
    return `/images/kingdom-tiles/${tile.id}.webp`;
  }
  if (tile.id === 'fortune_teller' || tile.id === 'fortune-teller' || tile.name?.toLowerCase().includes('fortune teller')) {
    return '/images/kingdom-tiles/fortune_teller.webp';
  }

  if (catalogTiles && catalogTiles.length > 0) {
    const catalogMatch = catalogTiles.find(
      ct => ct.id === tile.id || ct.name?.toLowerCase() === tile.name?.toLowerCase()
    );
    if (catalogMatch?.image) {
      let catImg = catalogMatch.image;
      if (!catImg.startsWith('/')) {
        catImg = `/images/kingdom-tiles/${catImg}`;
      }
      return normalizeImagePath(catImg);
    }
  }

  let img = tile.image || '';
  if (!img) {
    img = `/images/kingdom-tiles/${tile.id || 'vacant'}.webp`;
  }
  if (!img.startsWith('/')) {
    img = `/images/kingdom-tiles/${img}`;
  }

  return normalizeImagePath(img);
}

function normalizeImagePath(path: string): string {
  const parts = path.split('/');
  const filename = parts.pop() || '';
  const cleanFilename = filename
    .replace('CornerRoad', 'Cornerroad')
    .replace('StraightRoad', 'Straightroad')
    .replace('TSplitRoad', 'Tsplitroad')
    .replace('CrossRoad', 'Crossroad');

  const webpFilename = cleanFilename.replace(/\.png$/i, '.webp');
  return [...parts, webpFilename].join('/');
}

// ─── TileCard (1-column horizontal layout, zero truncation) ─────────────────

function TileCard({
  tile,
  owned,
  placedCount,
  mode,
  playerLevel = 1,
  isSelected = false,
  onSelect,
  onAction,
  catalogTiles,
}: {
  tile: PropertyTile;
  owned: number;
  placedCount: number;
  mode: 'place' | 'buy';
  playerLevel?: number;
  tokens?: number;
  isSelected?: boolean;
  onSelect?: () => void;
  onAction?: (method: 'gold' | 'tokens' | 'materials' | 'gems', quantity: number) => void;
  catalogTiles?: PropertyTile[];
}) {
  const [qty, setQty] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);
  const isLevelUnlocked = !tile.levelRequired || playerLevel >= tile.levelRequired;
  const imageSrc = imgFailed ? '/images/tiles/empty-tile.webp' : getTileImageSrc(tile, catalogTiles);

  return (
    <div
      className={cn(
        "group relative rounded-xl border p-3.5 transition-colors",
        isSelected
          ? "bg-amber-950/30 border-amber-500/70"
          : mode === 'place' && owned > 0
            ? "bg-zinc-900/70 border-amber-900/40 hover:border-amber-600/60"
            : "bg-zinc-900/60 border-amber-900/25 hover:border-amber-800/50"
      )}
    >
      <div className="flex items-start gap-3.5">
        {/* Tile thumbnail — unoptimized + lazy so all images load reliably */}
        <div className="relative w-16 h-16 shrink-0 rounded-lg bg-zinc-950 border border-amber-900/30 overflow-hidden flex items-center justify-center p-1">
          <Image
            src={imageSrc}
            alt={tile.name || tile.id}
            fill
            sizes="64px"
            loading="lazy"
            unoptimized
            onError={() => setImgFailed(true)}
            className="object-contain"
          />
        </div>

        {/* Tile details — full width, never cramped */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="font-semibold text-zinc-100 text-sm leading-snug break-words">
              {tile.name}
            </h4>
            <span className="text-xs font-mono text-zinc-400 shrink-0">
              Owned {owned}{placedCount > 0 ? ` · Placed ${placedCount}` : ''}
            </span>
          </div>

          {tile.description && (
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              {tile.description}
            </p>
          )}

          {/* Yield info */}
          <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
            <span>Tier {placedCount + 1} yield</span>
            <span className="font-mono text-amber-300">+{(placedCount + 1) * 25} gold/hr</span>
          </div>
          <div className="mt-1 h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-amber-900/30">
            <div
              className="h-full bg-amber-500 rounded-full"
              style={{ width: `${Math.min(100, (placedCount + 1) * 20)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Buy controls */}
      {mode === 'buy' && (
        <div className="mt-3 pt-3 border-t border-amber-900/20 flex items-center justify-between gap-3">
          {/* Price summary */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono min-w-0">
            {tile.cost && tile.cost > 0 ? (
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <Coins className="w-3.5 h-3.5 shrink-0" />
                {(tile.cost * qty).toLocaleString()} gold
              </span>
            ) : null}
            {tile.tokenCost && tile.tokenCost > 0 ? (
              <span className="inline-flex items-center gap-1 text-amber-200/80">
                <ScrollText className="w-3.5 h-3.5 shrink-0" />
                {tile.tokenCost * qty} {tile.tokenCost * qty === 1 ? 'token' : 'tokens'}
              </span>
            ) : null}
            {tile.gemCost && tile.gemCost > 0 ? (
              <span className="inline-flex items-center gap-1 text-amber-200/80">
                <Gem className="w-3.5 h-3.5 shrink-0" />
                {tile.gemCost * qty} gems
              </span>
            ) : null}
          </div>

          {/* Quantity stepper + primary confirm button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-zinc-950 border border-amber-900/40 rounded-lg p-0.5 h-9">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setQty(p => Math.max(1, p - 1)); }}
                disabled={!isLevelUnlocked || qty <= 1}
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-zinc-800 text-amber-300 font-bold text-sm disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 disabled:cursor-not-allowed transition-colors"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="font-mono text-xs font-bold text-amber-100 px-2 min-w-[24px] text-center">
                {qty}
              </span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setQty(p => p + 1); }}
                disabled={!isLevelUnlocked}
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-zinc-800 text-amber-300 font-bold text-sm disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 disabled:cursor-not-allowed transition-colors"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={!isLevelUnlocked}
              onClick={(e) => {
                e.stopPropagation();
                if (!isLevelUnlocked) return;
                const method = tile.tokenCost ? 'tokens' : tile.cost ? 'gold' : tile.gemCost ? 'gems' : 'materials';
                onAction?.(method, qty);
                setQty(1);
              }}
              className="h-9 px-3.5 shrink-0"
              aria-label="Confirm purchase"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
            </Button>
          </div>
        </div>
      )}

      {/* Place control */}
      {mode === 'place' && (
        <div className="mt-3 pt-2.5 border-t border-amber-900/20">
          <Button
            type="button"
            variant="default"
            size="sm"
            className="w-full"
            onClick={onSelect}
            disabled={owned <= 0}
          >
            {owned > 0 ? "Place" : "Empty"}
          </Button>
        </div>
      )}
    </div>
  );
}
