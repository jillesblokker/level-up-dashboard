"use client"

import React from 'react'
import Image from 'next/image'
import { cn } from "@/lib/utils"
import { Tile } from '@/types/tiles'

interface TileVisualProps {
  tile: Tile
  isSelected?: boolean
  isHovered?: boolean
  isCharacterPresent?: boolean
  onClick?: () => void
  onHover?: () => void
  onHoverEnd?: () => void
  className?: string
}

export function TileVisual({
  tile,
  isSelected,
  isHovered,
  isCharacterPresent,
  onClick,
  onHover,
  onHoverEnd,
  className
}: TileVisualProps) {
  const getTileImage = () => {
    const t = String(tile.type || '');
    if (t.startsWith('siege_')) return `/images/kingdom-tiles/${t}.webp`;
    switch (t) {
      case 'grass':
        return '/images/tiles/grass-tile.webp'
      case 'forest':
        return '/images/tiles/forest-tile.webp'
      case 'water':
        return '/images/tiles/water-tile.webp'
      case 'mountain':
        return '/images/tiles/mountain-tile.webp'
      case 'desert':
        return '/images/tiles/desert-tile.webp'
      case 'ice':
        return '/images/tiles/ice-tile.webp'
      case 'city':
        return '/images/tiles/city-tile.webp'
      case 'town':
        return '/images/tiles/town-tile.webp'
      case 'mystery':
        return '/images/tiles/mystery-tile.webp'
      case 'portal-entrance':
        return '/images/tiles/portal-entrance-tile.webp'
      case 'portal-exit':
        return '/images/tiles/portal-exit-tile.webp'
      case 'cave':
        return '/images/tiles/cave-tile.webp'
      case 'dungeon':
        return '/images/tiles/dungeon-tile.webp'
      case 'castle':
        return '/images/tiles/castle-tile.webp'
      case 'snow':
        return '/images/tiles/snow-tile.webp'
      case 'lava':
        return '/images/tiles/lava-tile.webp'
      case 'volcano':
        return '/images/tiles/volcano-tile.webp'
      case 'pyramid':
        return '/images/tiles/pyramid-tile.webp'
      case 'whispering-well':
        return '/images/tiles/whispering-well-tile.webp'
      case 'sphinx-gates':
        return '/images/tiles/sphinx-gates-tile.webp'
      case 'whispering-canopy':
        return '/images/tiles/whispering-canopy-tile.webp'
      case 'frostfire-obelisk':
        return '/images/tiles/frostfire-obelisk-tile.webp'
      case 'fairy-ring':
        return '/images/tiles/fairy-ring-tile.webp'
      case 'sword-in-stone':
        return '/images/tiles/sword-in-stone-tile.webp'
      case 'newyear':
        return '/images/kingdom-tiles/FireworksStand.webp'
      case 'valentine':
        return '/images/kingdom-tiles/ZenGardenSpring.webp'
      case 'eastern':
        return '/images/kingdom-tiles/SpringPark.webp'
      case 'orange':
        return '/images/kingdom-tiles/SolsticeAltar.webp'
      case 'mango':
        return '/images/kingdom-tiles/HarvestBarn.webp'
      case 'christmas':
      case 'fifth':
        return '/images/kingdom-tiles/WinterFountain.webp'
      case 'settlement':
        return '/images/tiles/settlement-tile.webp'
      case 'megapolis':
        return '/images/tiles/megapolis-tile.webp'
      case 'mystic-obelisk':
        return '/images/tiles/mystic-obelisk-tile.webp'
      case 'golden-pantheon':
        return '/images/tiles/golden-pantheon-tile.webp'
      case 'plank-labyrinth':
        return '/images/tiles/plank-labyrinth-tile.webp'
      case 'prison':
        return '/images/tiles/prison-tile.webp'
      case 'apotheca':
        return '/images/tiles/apotheca-tile.webp'
      case 'abbey':
        return '/images/tiles/abbey-tile.webp'
      case 'waterway_canal':
        return '/images/kingdom-tiles/WaterwayCanal.webp'
      case 'astral_citadel_monument':
        return '/images/kingdom-tiles/AstralCitadelMonument.webp'
      case 'serene_lake':
        return '/images/kingdom-tiles/SereneLake.webp'
      case 'mystic_bazaar':
        return '/images/kingdom-tiles/Mystic_bazaar.webp'
      case 'airship_harbor':
        return '/images/kingdom-tiles/Airship_harbor.webp'
      case 'housecup':
        return '/images/kingdom-tiles/Housecup.webp'
      case 'observatory':
        return '/images/kingdom-tiles/Observatory.webp'
      case 'hall_of_champions':
        return '/images/kingdom-tiles/Hall_of_champions.webp'
      case 'titan_watchtower':
        return '/images/kingdom-tiles/Titan_watchtower.webp'
      default:
        return `/images/tiles/${tile.type}-tile.webp`
    }
  }

  return (
    <div
      className={cn(
        'relative w-full h-full',
        {
          'ring-2 ring-white': isSelected,
          'opacity-75': isHovered,
          'cursor-pointer': onClick
        },
        !tile.revealed && 'bg-zinc-800',
        className
      )}
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={onHoverEnd}
      style={{
        transform: `rotate(${tile.rotation}deg)`
      }}
    >
      {tile.revealed && (
        <>
          <Image
            src={getTileImage()}
            alt={tile.type}
            fill
            className="object-cover"
            priority={true}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {tile.isMainTile && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-xs font-bold text-black z-10">
              M
            </div>
          )}
        </>
      )}
    </div>
  )
}

