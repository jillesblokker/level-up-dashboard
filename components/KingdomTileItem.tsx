"use client"

import React, { useState, useEffect, useRef, useMemo } from 'react'
import Image from "next/image"
import { cn } from '@/lib/utils'
import { Tile } from '@/types/tiles'
import { ArrowRightLeft, Clock, RotateCw, Sparkles, Trash2, Check } from 'lucide-react'

interface KingdomTileItemProps {
  x: number
  y: number
  tile: Tile
  timer?: {
    endTime: number
    isReady: boolean
  } | undefined
  kingdomTile?: any
  currentTier: number
  placementMode: boolean
  readOnly: boolean
  focusCategory: string | null
  pendingHabits: string[]
  hasChaosRift?: boolean
  season?: KingdomSeason
  onClick: (x: number, y: number, tile: Tile) => void
  onMove: (x: number, y: number, tile: Tile) => void
  onDelete: (x: number, y: number, tile: Tile) => void
  onRotate: (x: number, y: number, tile: Tile) => void
  formatTimeRemaining: (endTime: number) => string
}

import { KINGDOM_TILES } from '@/lib/kingdom-tiles'
import {
  KingdomSeason,
  SEASON_THEMES,
  getSeasonalTileImageOverride,
  resolveKingdomSeason,
} from '@/lib/kingdom-seasons'

const REDIRECT_TILES = [
  'daily-hub', 'dailyhub', 'daily_hub', 'quest-board', 'market', 'market-stalls',
  'dungeon', 'dungeon-keep', 'monument', 'hall_of_fame',
  'mystic_bazaar', 'airship_harbor', 'airship-harbor', 'housecup', 'observatory',
  'hall_of_champions', 'titan_watchtower', 'titan-watchtower', 'castle', 'library',
  'barracks', 'training-grounds', 'training_grounds', 'tavern', 'inn', 'town-hall',
  'town_hall', 'mayor', 'apotheca', 'siege_workshop', 'prison', 'monastery', 'abbey'
];

const MINIGAME_TILES = [
  'dungeon', 'dungeon-keep', 'zen-garden', 'zen_garden', 'plank-labyrinth',
  'labyrinth', 'plank_labyrinth', 'fortune_teller', 'fortune-teller'
];

export const KingdomTileItem = React.memo(({
  x,
  y,
  tile,
  timer,
  kingdomTile,
  currentTier,
  placementMode,
  readOnly,
  focusCategory,
  pendingHabits,
  hasChaosRift = false,
  season: seasonProp,
  onClick,
  onMove,
  onDelete,
  onRotate,
  formatTimeRemaining
}: KingdomTileItemProps) => {
  const isKingdomTile = tile.type !== 'vacant'
  const type = tile.type?.toLowerCase() || ''
  const libraryTile = KINGDOM_TILES.find(t => t.id === type)
  const season = seasonProp ?? resolveKingdomSeason(
    typeof window !== 'undefined' ? localStorage.getItem('active-seasonal-event-override') : null
  )
  const seasonTheme = SEASON_THEMES[season]

  const [isNewlyPlaced, setIsNewlyPlaced] = useState(false)
  const prevTypeRef = useRef(tile.type)

  useEffect(() => {
    let timeoutId: NodeJS.Timeout | undefined
    if (tile.type !== 'vacant' && prevTypeRef.current === 'vacant') {
      setIsNewlyPlaced(true)
      timeoutId = setTimeout(() => setIsNewlyPlaced(false), 500)
    }
    prevTypeRef.current = tile.type
    return () => {
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [tile.type])

  const seasonalOverride = getSeasonalTileImageOverride(type, season);
  const actualImage = (type === 'fortune_teller' || type === 'fortune-teller')
    ? '/images/kingdom-tiles/fortune_teller.webp'
    : (seasonalOverride?.src || libraryTile?.image || tile.image || '');
  const isNativeSeasonArt = Boolean(seasonalOverride?.isNativeSeasonArt);
  const needsGroundBase = type === 'traveler-camp' || type.startsWith('siege_') || !actualImage;
  const seasonalGroundImg = season === 'winter'
    ? '/images/kingdom-tiles/props/snow-ground.webp'
    : '/images/kingdom-tiles/Vacant.webp';

  // Deterministic per-tile seed so seasonal props never flicker
  const tileSeed = (x * 13 + y * 29) % 12;
  const isRoadOrWater = type.includes('road') || type.includes('path') || type.includes('cobble') || type.includes('dirt') || type === 'water' || type === 'waterway_canal' || type === 'serene_lake' || type === 'kraken_cove';
  const showPumpkinProp = season === 'autumn' && !isNativeSeasonArt && !isRoadOrWater && (isKingdomTile ? tileSeed % 2 === 0 : tileSeed % 5 === 0);
  const showSnowCap = season === 'winter' && !isNativeSeasonArt && !isRoadOrWater && isKingdomTile;
  const showSpringBlossom = season === 'spring' && !isNativeSeasonArt && (isKingdomTile || tileSeed % 3 === 0);

  const isNonProducerTile = useMemo(() => {
    if (!type || type === 'vacant' || type === 'empty') return true;
    if (REDIRECT_TILES.includes(type) || MINIGAME_TILES.includes(type)) return true;
    if (libraryTile && libraryTile.timerMinutes === 0) return true;
    if (kingdomTile && kingdomTile.timerMinutes === 0) return true;
    return type.includes('road') || type.includes('path') || type.includes('cobble') || type.includes('dirt') || type === 'water' || type === 'grass' || type === 'wall' || type === 'waterway_canal';
  }, [type, libraryTile, kingdomTile]);

  const isReady = !isNonProducerTile && timer ? (timer.isReady || Date.now() >= timer.endTime) : false;

  // Synergy Aura logic hoisted for efficiency
  let auraColor = ''
  let synergyLabel = ''
  if (type === 'library') { auraColor = 'blue'; synergyLabel = '+10% Knowledge XP'; }
  else if (type === 'training-grounds' || type === 'iron-mine') { auraColor = 'red'; synergyLabel = '+10% Might XP'; }
  else if (type === 'zen-garden' || type === 'temple' || type === 'monastery' || type === 'abbey') { auraColor = 'emerald'; synergyLabel = '+15% Wellness XP'; }
  else if (type === 'castle' || type === 'hangman_station') { auraColor = 'amber'; synergyLabel = '+10% Honor XP'; }

  const isPending = pendingHabits.includes(type)
  const isFocused = focusCategory && (
    (focusCategory === 'might' && ['training-grounds', 'blacksmith', 'archery', 'jousting', 'watchtower', 'iron-mine', 'gold-mine'].includes(type)) ||
    (focusCategory === 'knowledge' && ['library', 'wizard', 'temple', 'monument', 'monastery', 'abbey'].includes(type)) ||
    (focusCategory === 'wellness' && ['zen-garden', 'temple', 'fountain', 'well', 'pond', 'park', 'monastery', 'abbey'].includes(type)) ||
    (focusCategory === 'honor' && ['castle', 'mansion', 'mayor', 'monument', 'hangman_station'].includes(type))
  )

  return (
    <button
      onClick={() => onClick(x, y, tile)}
      className={cn(
        "relative aspect-square group transition-all duration-200 ease-out overflow-hidden touch-manipulation select-none active:scale-95 active:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",
        // Seamless edges in normal play; subtle guides only when placing or hovering
        placementMode
          ? "border border-amber-400/25 hover:border-amber-400/70"
          : "border-0 hover:z-10 hover:ring-1 hover:ring-amber-400/50 hover:shadow-[0_6px_16px_rgba(0,0,0,0.45)]",
        isNewlyPlaced && "animate-building-drop",
        isReady && "animate-harvest-glow-subtle",
        placementMode && tile.type === 'vacant' && "ring-2 ring-inset ring-amber-500/80 animate-pulse bg-amber-500/10",
        isFocused && "ring-2 ring-amber-400 z-10 shadow-[0_0_15px_rgba(245,158,11,0.4)]",
        focusCategory && !isFocused && "opacity-40 grayscale-[0.5]"
      )}
      style={{ willChange: 'transform, opacity' }} // GPU Acceleration
    >
      {/* Shared seasonal grass / snow ground underneath transparent tiles */}
      {needsGroundBase && (
        <Image
          src={seasonalGroundImg}
          alt="Ground"
          fill
          sizes="(max-width: 768px) 14vw, 8vw"
          className={cn(
            "object-cover pointer-events-none",
            season !== 'winter' && seasonTheme.imageFilterClass
          )}
          unoptimized={true}
        />
      )}

      {/* Primary edge-to-edge tile artwork */}
      <div 
        className="absolute inset-0 flex items-center justify-center transition-transform duration-500"
        style={{ transform: `rotate(${tile.rotation || 0}deg)` }}
      >
        {actualImage && (
          <Image
            src={actualImage.startsWith('/') ? actualImage : `/images/kingdom-tiles/${actualImage}`}
            alt={tile.name || tile.type}
            fill
            sizes="(max-width: 768px) 14vw, 8vw"
            className={cn(
              "transition-transform duration-500 group-hover:scale-105",
              needsGroundBase ? "object-contain p-1" : "object-cover",
              !isNativeSeasonArt && seasonTheme.imageFilterClass
            )}
            unoptimized={true}
          />
        )}
      </div>

      {/* Winter snow-drift & frost accents on non-native buildings */}
      {showSnowCap && (
        <div className="absolute inset-0 pointer-events-none z-10">
          <div className="absolute top-0 inset-x-0 h-[18%] bg-gradient-to-b from-white/75 via-sky-100/40 to-transparent rounded-t-sm" />
          <div className="absolute bottom-0 inset-x-0 h-[14%] bg-gradient-to-t from-sky-100/45 to-transparent" />
          <div className="absolute inset-0 shadow-[inset_0_0_8px_rgba(224,242,254,0.35)]" />
        </div>
      )}

      {/* Autumn pumpkins & golden leaf speckles */}
      {showPumpkinProp && (
        <div className="absolute inset-0 pointer-events-none z-10">
          <div
            className={cn(
              "absolute bottom-[5%] w-[24%] h-[24%] drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]",
              tileSeed % 4 < 2 ? "left-[6%]" : "right-[6%]"
            )}
          >
            <Image
              src="/images/kingdom-tiles/props/autumn-pumpkin.webp"
              alt="Autumn pumpkin"
              fill
              sizes="32px"
              className="object-contain"
              unoptimized={true}
            />
          </div>
          {isKingdomTile && tileSeed % 3 === 0 && (
            <div
              className={cn(
                "absolute bottom-[7%] w-[16%] h-[16%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]",
                tileSeed % 4 < 2 ? "right-[8%]" : "left-[8%]"
              )}
            >
              <Image
                src="/images/kingdom-tiles/props/autumn-pumpkin.webp"
                alt="Small pumpkin"
                fill
                sizes="24px"
                className="object-contain"
                unoptimized={true}
              />
            </div>
          )}
        </div>
      )}

      {/* Spring cherry-blossom petals */}
      {showSpringBlossom && (
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-85"
          aria-hidden="true"
        >
          <circle cx={16 + (tileSeed * 3) % 18} cy={18 + (tileSeed * 5) % 16} r="2.2" fill="#f9a8d4" />
          <circle cx={72 - (tileSeed * 2) % 16} cy={22 + (tileSeed * 4) % 18} r="1.9" fill="#fbcfe8" />
          <circle cx={24 + (tileSeed * 7) % 24} cy={78 - (tileSeed * 3) % 14} r="2.3" fill="#f472b6" />
          <circle cx={78 - (tileSeed * 5) % 18} cy={74 - (tileSeed * 2) % 12} r="1.8" fill="#fbcfe8" />
        </svg>
      )}

      {/* Placed Siege Engine Overlay */}
      {tile.placedSiegeEngine && (
        <div 
          className="absolute inset-0 flex items-center justify-center p-1 z-20 transition-transform duration-500 pointer-events-none"
          style={{ transform: `rotate(${tile.placedSiegeEngine.rotation || 0}deg)` }}
        >
          <Image
            src={`/images/kingdom-tiles/${tile.placedSiegeEngine.type}.webp`}
            alt={tile.placedSiegeEngine.name}
            fill
            sizes="(max-width: 768px) 10vw, 5vw"
            className="object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] animate-in zoom-in-90 duration-300"
            unoptimized={true}
          />
        </div>
      )}

      {/* Castle Story Overlay (Desktop Only) */}
      {type === 'castle' && (
        <div className="absolute inset-0 bg-zinc-950 hidden md:flex flex-col items-center justify-center p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none">
          <p className="text-[10px] text-amber-200 text-center font-serif leading-tight">
            &quot;The world fell to ruin, but with Necrion&apos;s aid, the King&apos;s legacy shall be rebuilt.&quot;
          </p>
        </div>
      )}

      {/* Efficiency Badge - Desktop Only to prevent mobile tile overlaps */}
      {tile.type !== 'vacant' && !['path', 'dirt-path', 'road', 'cobblestone', 'water', 'grass', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad', 'waterway_canal'].includes(tile.type) && (
        <div className="hidden md:block absolute bottom-1 right-1 bg-zinc-950 px-1 rounded border border-white/10 text-[7px] font-bold text-amber-500/90 tracking-tighter z-40">
          {currentTier > 2 ? 'III' : currentTier > 1 ? 'II' : 'I'}
        </div>
      )}

      {/* Aura Effect */}
      {auraColor && (
        <div className={cn(
          "absolute inset-0 transition-opacity duration-1000",
          auraColor === 'blue' ? "bg-blue-400/5 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]" :
          auraColor === 'red' ? "bg-red-400/5 shadow-[inset_0_0_20px_rgba(239,68,68,0.1)]" :
          auraColor === 'emerald' ? "bg-emerald-400/5 shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]" :
          auraColor === 'amber' ? "bg-amber-400/5 shadow-[inset_0_0_20px_rgba(245,158,11,0.1)]" : ""
        )} />
      )}

      {/* Pending Habit Indicator */}
      {isPending && (
        <div className="absolute top-1 left-1 animate-bounce z-40 bg-white/90 rounded-full w-4 h-4 flex items-center justify-center shadow-lg border border-amber-200">
           <span className="text-[8px]">📜</span>
        </div>
      )}

      {/* Ruins Overlay - triggered when >10 daily habits are missed */}
      {hasChaosRift && (
        <>
          {/* Dark pulsing vignette */}
          <div
            className="absolute inset-0 z-30 pointer-events-none animate-pulse"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(88,28,135,0.7) 0%, rgba(15,5,35,0.85) 70%)',
              boxShadow: 'inset 0 0 20px rgba(139,0,255,0.6), inset 0 0 40px rgba(80,0,180,0.4)'
            }}
          />
          {/* Rift cracks (CSS-drawn via borders) */}
          <div
            className="absolute inset-0 z-31 pointer-events-none"
            style={{
              background:
                'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(200,100,255,0.15) 4px, rgba(200,100,255,0.15) 5px)',
            }}
          />
          {/* Ruins icon badge */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col items-center">
            <span
              className="text-base md:text-lg drop-shadow-[0_0_8px_rgba(200,0,255,1)] animate-pulse select-none"
              title="The Ruins creep in! Complete your daily habits to restore order."
            >
              🌀
            </span>
          </div>
          {/* Tooltip on hover */}
          <div className="absolute inset-x-0 bottom-0 z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="bg-purple-950/95 border border-purple-500/40 rounded-t px-1 py-0.5 text-[8px] text-purple-200 text-center leading-tight">
              ⚠️ The Ruins<br/>
              <span className="text-purple-400">Complete 10+ habits</span>
            </div>
          </div>
        </>
      )}

      {/* Redirect Tile Hover "Go" Button (Desktop Only) */}
      {REDIRECT_TILES.includes(type) && (
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-black/40 backdrop-blur-[1px] transition-all duration-200 pointer-events-none hidden md:flex items-center justify-center z-50">
          <div className="btn-rpg-emerald text-xs font-serif font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5 transform scale-90 group-hover:scale-100 transition-transform">
            <span>Go</span>
            <span className="text-[10px]">➔</span>
          </div>
        </div>
      )}

      {/* Other Interactive / Aura Tiles Hover Info-Card (Desktop Only) */}
      {!REDIRECT_TILES.includes(type) && (['zen-garden', 'plank-labyrinth', 'fortune_teller', 'fortune-teller', 'apotheca', 'siege_workshop', 'prison', 'serene_lake', 'astral_citadel_monument'].includes(type) || auraColor) && (
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-zinc-950/80 transition-all pointer-events-none hidden md:flex flex-col items-center justify-center p-1 z-50">
          <div className="bg-zinc-900/95 border border-white/10 rounded-lg p-2 shadow-2xl scale-75 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <p className="text-[10px] font-bold text-amber-100 uppercase tracking-tighter text-center">{libraryTile?.name || kingdomTile?.name || tile.name || tile.type}</p>
            <div className="h-px bg-white/10 my-1 w-full" />
            <p className="text-[8px] text-zinc-400 text-center italic">
              {type.includes('zen') ? 'Minigame: Sacred meditation' :
               type.includes('labyrinth') ? 'Minigame: River plank puzzle' :
               type.includes('fortune') ? 'Minigame: Daily tarot reading' :
               type === 'apotheca' ? 'Workshop: Potion brewing' :
               type === 'siege_workshop' ? 'Workshop: Titan siege engines' :
               type.includes('prison') ? 'Settlement: Royal prison' :
               type === 'astral_citadel_monument' ? 'Monument: Cosmic crystal spire' :
               auraColor ? synergyLabel : 'Interactive waypoint'}
            </p>
            
            <div className="flex items-center justify-between text-[10px] text-zinc-400 border-t border-white/5 pt-2 mt-2">
              <span>Current tier</span>
              <span className="text-amber-500">Tier {currentTier}</span>
            </div>
          </div>
        </div>
      )}

      {/* Move/Rotate/Delete Controls - Desktop Hover & Edit Overlay */}
      {isKingdomTile && !placementMode && !readOnly && (
        <div className="absolute top-1 right-1 flex gap-1 z-[60] opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex">
          <div
            role="button"
            title="Rotate 90°"
            className="bg-amber-600 text-white p-1 rounded hover:bg-amber-700 shadow-md transform hover:scale-110 transition-transform cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              onRotate(x, y, tile)
            }}
          >
            <RotateCw className="w-3 h-3" />
          </div>
          <div
            role="button"
            title="Move Tile"
            className="bg-blue-600 text-white p-1 rounded hover:bg-blue-700 shadow-md transform hover:scale-110 transition-transform cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              onMove(x, y, tile)
            }}
          >
            <ArrowRightLeft className="w-3 h-3" />
          </div>
          <div
            role="button"
            title="Store in Inventory"
            className="bg-red-600 text-white p-1 rounded hover:bg-red-700 shadow-md transform hover:scale-110 transition-transform cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(x, y, tile)
            }}
          >
            <Trash2 className="w-3 h-3" />
          </div>
        </div>
      )}

      {/* Minigame Attempt Badge (Always visible on minigame tiles) */}
      {(() => {
        if (!isKingdomTile) return null;
        const isNonProducer = (libraryTile && libraryTile.timerMinutes === 0) ||
          (kingdomTile && kingdomTile.timerMinutes === 0) ||
          ['vacant', 'empty', 'path', 'dirt-path', 'road', 'cobblestone', 'water', 'grass', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad', 'wall', 'fountain', 'monument', 'statue'].includes(type) ||
          type.includes('road') ||
          type.includes('path') ||
          type.includes('cobble') ||
          type.includes('dirt');

        if (isNonProducer) return null;

        const getMinigameBadgeState = (t: string) => {
          if (typeof window === 'undefined') return { badge: '1/1', isClosed: false };
          const today = new Date().toISOString().split('T')[0];
          const now = new Date();
          const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
          const msRemaining = Math.max(0, midnight.getTime() - now.getTime());
          const hours = Math.floor(msRemaining / (1000 * 60 * 60));
          const minutes = Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60));
          const timerStr = `⏳ ${hours}h ${minutes}m`;

          if (t === 'dungeon' || t === 'dungeon-keep') {
            try {
              const storage = localStorage.getItem('dungeon_daily_limit');
              let data = storage ? JSON.parse(storage) : { date: today, count: 0 };
              if (data.date !== today) data = { date: today, count: 0 };
              const remaining = Math.max(0, 3 - (data.count || 0));
              if (remaining <= 0) return { badge: '0/3', isClosed: true, formattedTimer: timerStr };
              return { badge: `${remaining}/3`, isClosed: false };
            } catch {
              return { badge: '3/3', isClosed: false };
            }
          }

          if (t === 'fortune_teller' || t === 'fortune-teller') {
            try {
              const lastDrawDate = localStorage.getItem('tarot-last-draw-date');
              const drawnToday = lastDrawDate === today;
              if (drawnToday) return { badge: '0/1', isClosed: true, formattedTimer: timerStr };
              return { badge: '1/1', isClosed: false };
            } catch {
              return { badge: '1/1', isClosed: false };
            }
          }

          if (t === 'plank-labyrinth' || t === 'labyrinth' || t === 'plank_labyrinth') {
            try {
              const storage = localStorage.getItem('labyrinth_daily_limit');
              let data = storage ? JSON.parse(storage) : { date: today, count: 0 };
              if (data.date !== today) data = { date: today, count: 0 };
              const remaining = Math.max(0, 1 - (data.count || 0));
              if (remaining <= 0) return { badge: '0/1', isClosed: true, formattedTimer: timerStr };
              return { badge: `${remaining}/1`, isClosed: false };
            } catch {
              return { badge: '1/1', isClosed: false };
            }
          }

          if (t === 'zen-garden' || t === 'zen_garden') {
            try {
              const storage = localStorage.getItem('zen_daily_limit');
              let data = storage ? JSON.parse(storage) : { date: today, count: 0 };
              if (data.date !== today) data = { date: today, count: 0 };
              const remaining = Math.max(0, 1 - (data.count || 0));
              if (remaining <= 0) return { badge: '0/1', isClosed: true, formattedTimer: timerStr };
              return { badge: '1/1', isClosed: false };
            } catch {
              return { badge: '1/1', isClosed: false };
            }
          }

          return { badge: '1/1', isClosed: false };
        };

        if (type === 'dungeon' || type === 'dungeon-keep') {
          const state = getMinigameBadgeState(type);
          return (
            <div className={cn(
              "absolute top-1 left-1 z-40 px-1 py-0.5 rounded-md border text-[8px] font-mono font-black flex items-center gap-0.5 shadow-md",
              state.isClosed ? "bg-red-950/90 border-red-500/50 text-red-300" : "bg-purple-950/90 border-purple-500/50 text-purple-200"
            )}>
              <span>⚔️</span>
              <span>{state.badge}</span>
            </div>
          );
        }
        if (type === 'plank-labyrinth' || type === 'labyrinth' || type === 'plank_labyrinth') {
          const state = getMinigameBadgeState(type);
          return (
            <div className={cn(
              "absolute top-1 left-1 z-40 px-1 py-0.5 rounded-md border text-[8px] font-mono font-black flex items-center gap-0.5 shadow-md",
              state.isClosed ? "bg-red-950/90 border-red-500/50 text-red-300" : "bg-cyan-950/90 border-cyan-500/50 text-cyan-200"
            )}>
              <span>🧩</span>
              <span>{state.badge}</span>
            </div>
          );
        }
        if (type === 'fortune_teller' || type === 'fortune-teller') {
          const state = getMinigameBadgeState(type);
          return (
            <div className={cn(
              "absolute top-1 left-1 z-40 px-1 py-0.5 rounded-md border text-[8px] font-mono font-black flex items-center gap-0.5 shadow-md",
              state.isClosed ? "bg-red-950/90 border-red-500/50 text-red-300" : "bg-fuchsia-950/90 border-fuchsia-500/50 text-fuchsia-200"
            )}>
              <span>🔮</span>
              <span>{state.badge}</span>
            </div>
          );
        }
        if (type === 'zen-garden' || type === 'zen_garden') {
          const state = getMinigameBadgeState(type);
          return (
            <div className={cn(
              "absolute top-1 left-1 z-40 px-1 py-0.5 rounded-md border text-[8px] font-mono font-black flex items-center gap-0.5 shadow-md",
              state.isClosed ? "bg-red-950/90 border-red-500/50 text-red-300" : "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
            )}>
              <span>🧘</span>
              <span>{state.badge}</span>
            </div>
          );
        }
        return null;
      })()}

      {/* Timer overlay */}
      {isKingdomTile && (
        (() => {
          const isRoadOrTerrain = ['vacant', 'empty', 'path', 'dirt-path', 'road', 'cobblestone', 'water', 'grass', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad', 'wall', 'waterway_canal'].includes(type) ||
            type.includes('road') ||
            type.includes('path') ||
            type.includes('cobble') ||
            type.includes('dirt');

          const isMinigame = ['dungeon', 'dungeon-keep', 'plank-labyrinth', 'labyrinth', 'plank_labyrinth', 'fortune_teller', 'fortune-teller', 'zen-garden', 'zen_garden'].includes(type);

          const isNonProducer = ((libraryTile && libraryTile.timerMinutes === 0) ||
            (kingdomTile && kingdomTile.timerMinutes === 0) ||
            isRoadOrTerrain) && !isMinigame;

          if (isNonProducer) {
            if (isRoadOrTerrain || REDIRECT_TILES.includes(type)) return null;
            const landmarkName = libraryTile?.name || kingdomTile?.name || (type === 'daily-hub' ? 'Daily Hub' : type === 'monument' ? 'Hall of Fame' : '');
            if (!landmarkName) return null;

            return (
              <div className="hidden md:flex transition-opacity duration-200 absolute bottom-1 left-1/2 -translate-x-1/2 w-max max-w-[90%] pointer-events-none group-hover:opacity-100 opacity-0 z-30">
                <div className="text-xs px-2 py-0.5 rounded text-center font-mono font-bold shadow-md min-h-[20px] flex items-center justify-center shrink-0 border bg-zinc-950/90 border-amber-500/40 text-amber-200 truncate w-auto inline-flex">
                  <span className="truncate">{landmarkName}</span>
                </div>
              </div>
            );
          }
          
          if (!timer && !isMinigame) return null;

          const getMinigameBadgeState = (t: string) => {
            if (typeof window === 'undefined') return { badge: '1/1', isClosed: false };
            const today = new Date().toISOString().split('T')[0];
            const now = new Date();
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
            const msRemaining = Math.max(0, midnight.getTime() - now.getTime());
            const hours = Math.floor(msRemaining / (1000 * 60 * 60));
            const minutes = Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60));
            const timerStr = `⏳ ${hours}h ${minutes}m`;

            if (t === 'dungeon' || t === 'dungeon-keep') {
              try {
                const storage = localStorage.getItem('dungeon_daily_limit');
                let data = storage ? JSON.parse(storage) : { date: today, count: 0 };
                if (data.date !== today) data = { date: today, count: 0 };
                const remaining = Math.max(0, 3 - (data.count || 0));
                if (remaining <= 0) return { badge: '0/3', isClosed: true, formattedTimer: timerStr };
                return { badge: `${remaining}/3`, isClosed: false };
              } catch {
                return { badge: '3/3', isClosed: false };
              }
            }

            if (t === 'fortune_teller' || t === 'fortune-teller') {
              try {
                const lastDrawDate = localStorage.getItem('tarot-last-draw-date');
                const drawnToday = lastDrawDate === today;
                if (drawnToday) return { badge: '0/1', isClosed: true, formattedTimer: timerStr };
                return { badge: '1/1', isClosed: false };
              } catch {
                return { badge: '1/1', isClosed: false };
              }
            }

            if (t === 'plank-labyrinth' || t === 'labyrinth' || t === 'plank_labyrinth') {
              try {
                const storage = localStorage.getItem('labyrinth_daily_limit');
                let data = storage ? JSON.parse(storage) : { date: today, count: 0 };
                if (data.date !== today) data = { date: today, count: 0 };
                const remaining = Math.max(0, 1 - (data.count || 0));
                if (remaining <= 0) return { badge: '0/1', isClosed: true, formattedTimer: timerStr };
                return { badge: `${remaining}/1`, isClosed: false };
              } catch {
                return { badge: '1/1', isClosed: false };
              }
            }

            if (t === 'zen-garden' || t === 'zen_garden') {
              try {
                const storage = localStorage.getItem('zen_daily_limit');
                let data = storage ? JSON.parse(storage) : { date: today, count: 0 };
                if (data.date !== today) data = { date: today, count: 0 };
                const remaining = Math.max(0, 1 - (data.count || 0));
                if (remaining <= 0) return { badge: '0/1', isClosed: true, formattedTimer: timerStr };
                return { badge: '1/1', isClosed: false };
              } catch {
                return { badge: '1/1', isClosed: false };
              }
            }

            return { badge: '1/1', isClosed: false };
          };

          // If ready: show the glowing Collect badge on both mobile and desktop (short 'Get' on mobile)
          if (isReady) {
            return (
              <div className="transition-all duration-200 absolute bottom-1 left-1/2 -translate-x-1/2 w-max max-w-[90%] pointer-events-none z-30">
                <div className="text-[9px] md:text-xs px-2 py-0.5 rounded text-center font-serif shadow-md min-h-[16px] md:min-h-[20px] flex items-center justify-center shrink-0 border w-auto inline-flex gap-1 btn-rpg-emerald font-bold tracking-tight md:tracking-wide">
                  <span className="whitespace-nowrap font-bold text-[9px] md:text-xs text-[#fef9c3]">
                    <span className="md:hidden">Get</span>
                    <span className="hidden md:inline">Collect</span>
                  </span>
                </div>
              </div>
            );
          }

          // If not ready: keep the mobile interface completely clear!
          // On desktop only, show timer on hover.
          if (isMinigame) {
            const state = getMinigameBadgeState(type);
            return (
              <div className="hidden md:flex transition-opacity duration-200 absolute bottom-1 left-1/2 -translate-x-1/2 w-max max-w-[90%] pointer-events-none group-hover:opacity-100 opacity-0 z-30">
                <div className="text-[9px] md:text-xs px-2 py-0.5 rounded text-center font-mono shadow-md min-h-[16px] md:min-h-[20px] flex items-center justify-center shrink-0 border w-auto inline-flex gap-1 bg-zinc-950/90 border-amber-900/40 text-amber-200">
                  <span className="truncate">{state.badge} {state.isClosed ? `(${state.formattedTimer})` : 'Ready'}</span>
                </div>
              </div>
            );
          }

          return (
            <div className="hidden md:flex transition-opacity duration-200 absolute bottom-1 left-1/2 -translate-x-1/2 w-max max-w-[90%] pointer-events-none group-hover:opacity-100 opacity-0 z-30">
              <div className="text-[9px] md:text-xs px-2 py-0.5 rounded text-center font-mono shadow-md min-h-[16px] md:min-h-[20px] flex items-center justify-center shrink-0 border w-auto inline-flex gap-1 bg-zinc-950/90 border-amber-900/40 text-amber-200">
                <div className="flex items-center justify-center gap-0.5 md:gap-1">
                  <Clock className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 opacity-70 text-amber-400" />
                  <span className="whitespace-nowrap font-bold tracking-tighter">
                    {timer ? formatTimeRemaining(timer.endTime) : ''}
                  </span>
                </div>
              </div>
            </div>
          );
        })()
      )}
    </button>
  )
})

KingdomTileItem.displayName = 'KingdomTileItem'
