import { logger } from "@/lib/logger";
import { useEffect, useRef, useState, memo, useCallback } from "react";
import Image from "next/image";
import { Tile } from "@/types/tiles";
import { RotateCw, Trash2, ArrowRightLeft, LocateFixed } from "lucide-react";
import { CreatureLayer } from '@/components/creature-layer';
import { MonsterSpawn } from "@/types/monsters";
import type { WanderingEncounter } from "@/lib/realm-wandering-encounters";
import type { RealmTaleCreatureSpawn } from "@/lib/realm-tale-encounters";
import { BookOpen } from "lucide-react";
import { AnimatedCharacterSprite } from "./AnimatedCharacterSprite";

interface MapGridProps {
  grid: Tile[][];
  playerPosition: { x: number; y: number };
  onTileClick: (x: number, y: number) => void;
  className?: string;
  playerLevel?: number;
  onTileSizeChange?: (tileSize: number) => void;
  onTileMove?: (x: number, y: number) => void;
  onTileRotate?: (x: number, y: number) => void;
  onTileDelete?: (x: number, y: number) => void;
  // Animal props
  penguinPos?: { x: number; y: number } | null;
  horsePos?: { x: number; y: number } | null;
  sheepPos?: { x: number; y: number } | null;
  eaglePos?: { x: number; y: number } | null;
  isPenguinPresent?: boolean;
  isHorsePresent?: boolean;
  isSheepPresent?: boolean;
  horseCaught?: boolean;
  sheepCaught?: boolean;
  penguinCaught?: boolean;
  monsters?: MonsterSpawn[];
  onMonsterClick?: (monster: MonsterSpawn) => void;
  wanderingEncounters?: WanderingEncounter[];
  onWanderingEncounterClick?: (encounter: WanderingEncounter) => void;
  taleSpawns?: RealmTaleCreatureSpawn[];
  onTaleSpawnClick?: (spawn: RealmTaleCreatureSpawn) => void;
  onCenterHero?: () => void;
}

const getTileImage = (tileType: string) => {
  if (tileType?.startsWith('siege_')) {
    return `/images/kingdom-tiles/${tileType}.webp`;
  }
  switch (tileType) {
    case 'grass': return '/images/tiles/grass-tile.webp';
    case 'forest': return '/images/tiles/forest-tile.webp';
    case 'water': return '/images/tiles/water-tile.webp';
    case 'mountain': return '/images/tiles/mountain-tile.webp';
    case 'desert': return '/images/tiles/desert-tile.webp';
    case 'ice': return '/images/tiles/ice-tile.webp';
    case 'city': return '/images/tiles/city-tile.webp';
    case 'town': return '/images/tiles/town-tile.webp';
    case 'mystery': return '/images/tiles/mystery-tile.webp';
    case 'portal-entrance': return '/images/tiles/portal-entrance-tile.webp';
    case 'portal-exit': return '/images/tiles/portal-exit-tile.webp';
    case 'cave': return '/images/tiles/cave-tile.webp';
    case 'dungeon': return '/images/tiles/dungeon-tile.webp';
    case 'castle': return '/images/tiles/castle-tile.webp';
    case 'crossroad': return '/images/kingdom-tiles/Crossroad.webp';
    case 'straightroad': return '/images/kingdom-tiles/Straightroad.webp';
    case 'cornerroad': return '/images/kingdom-tiles/Cornerroad.webp';
    case 'tsplitroad': return '/images/kingdom-tiles/Tsplitroad.webp';
    case 'pyramid': return '/images/tiles/pyramid-tile.webp';
    case 'whispering-well': return '/images/tiles/whispering-well-tile.webp';
    case 'sphinx-gates': return '/images/tiles/sphinx-gates-tile.webp';
    case 'whispering-canopy': return '/images/tiles/whispering-canopy-tile.webp';
    case 'frostfire-obelisk': return '/images/tiles/frostfire-obelisk-tile.webp';
    case 'fairy-ring': return '/images/tiles/fairy-ring-tile.webp';
    case 'settlement': return '/images/tiles/settlement-tile.webp';
    case 'megapolis': return '/images/tiles/megapolis-tile.webp';
    case 'prison': return '/images/tiles/prison-tile.webp';
    case 'apotheca': return '/images/tiles/apotheca-tile.webp';
    case 'abbey': return '/images/tiles/abbey-tile.webp';
    case 'waterway_canal': return '/images/kingdom-tiles/WaterwayCanal.webp';
    case 'astral_citadel_monument': return '/images/kingdom-tiles/AstralCitadelMonument.webp';
    case 'serene_lake': return '/images/kingdom-tiles/SereneLake.webp';
    default: return '/images/tiles/grass-tile.webp';
  }
};

const getMonsterImageUrl = (monsterType: string) => {
  const type = monsterType.toLowerCase();
  switch (type) {
    case 'dragon': return '/images/Monsters/Dragoni.webp';
    case 'goblin': return '/images/Monsters/Orci.webp';
    case 'troll': return '/images/Monsters/Trollie.webp';
    case 'wizard': return '/images/Monsters/Sorceror.webp';
    case 'pegasus': return '/images/Monsters/Peggie.webp';
    case 'fairy': return '/images/Monsters/Fairiel.webp';
    case 'sapper': return '/images/Monsters/GoblinSapper.webp';
    case 'golem': return '/images/Monsters/StoneGolem.webp';
    case 'wraith': return '/images/Monsters/ShadowWraith.webp';
    case 'frostdrake': return '/images/Monsters/FrostDrake.webp';
    default: return '/images/Monsters/Dragoni.webp';
  }
};

const getCharacterImage = (level: number) => {
  if (level >= 100) return '/images/character/god.webp';
  if (level >= 90) return '/images/character/emperor.webp';
  if (level >= 80) return '/images/character/king.webp';
  if (level >= 70) return '/images/character/prince.webp';
  if (level >= 60) return '/images/character/duke.webp';
  if (level >= 50) return '/images/character/marquis.webp';
  if (level >= 40) return '/images/character/count.webp';
  if (level >= 30) return '/images/character/viscount.webp';
  if (level >= 20) return '/images/character/baron.webp';
  if (level >= 10) return '/images/character/knight.webp';
  return '/images/character/squire.webp';
};

// Optimized Tile Component
const MapTile = memo(({
  tile,
  x,
  y,
  tileSize,
  isPlayerHere,
  playerLevel,
  onTileClick,
  onTileMove,
  onTileRotate,
  onTileDelete
}: {
  tile: Tile,
  x: number,
  y: number,
  tileSize: number,
  isPlayerHere: boolean,
  playerLevel: number,
  onTileClick: (x: number, y: number) => void,
  onTileMove?: ((x: number, y: number) => void) | undefined,
  onTileRotate?: ((x: number, y: number) => void) | undefined,
  onTileDelete?: ((x: number, y: number) => void) | undefined
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTileClick(x, y);
    }
  };

  return (
    <div
      className={`relative tile ${tile.type} ${tile.isVisited ? 'visited' : ''} ${tile.isMainTile ? 'main-tile' : ''}`}
      style={{
        cursor: 'pointer',
        width: `${tileSize}px`,
        height: `${tileSize}px`,
        gridColumn: x + 1,
        gridRow: y + 1,
        touchAction: 'manipulation'
      }}
      onClick={() => onTileClick(x, y)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="button"
      tabIndex={0}
      aria-label={`${tile.type} tile at position ${x},${y}${isPlayerHere ? ' - Character is here' : ''}${tile.hasMonster ? ` - Contains ${tile.hasMonster} monster` : ''}`}
    >
      {(() => {
        const isLegacySiege = tile.type?.startsWith('siege_');
        const baseSrc = isLegacySiege ? '/images/tiles/grass-tile.webp' : (tile.image || getTileImage(tile.type));
        const siegeEngine = tile.placedSiegeEngine || (isLegacySiege ? { id: tile.type, type: tile.type as any, name: tile.name || 'Siege Engine', rotation: tile.rotation || 0 } : null);

        return (
          <>
            <Image
              src={baseSrc}
              alt={tile.name || tile.type}
              width={tileSize}
              height={tileSize}
              className="tile-image"
              onError={(e) => {
                logger.warn(`Failed to load tile image for ${tile.type}, using fallback`);
                e.currentTarget.src = '/images/tiles/grass-tile.webp';
              }}
              style={{
                objectFit: 'cover',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                transform: `rotate(${tile.rotation || 0}deg)`,
                transition: 'transform 0.3s ease'
              }}
            />
            {/* Placed Siege Engine Overlay (Rendered ON TOP of base terrain tile) */}
            {siegeEngine && (
              <div
                className="absolute inset-0 flex items-center justify-center p-1 z-10 pointer-events-none"
                style={{ transform: `rotate(${siegeEngine.rotation || 0}deg)` }}
              >
                <Image
                  src={`/images/kingdom-tiles/${siegeEngine.type || siegeEngine.id}.webp`}
                  alt={siegeEngine.name || 'Siege Engine'}
                  width={tileSize}
                  height={tileSize}
                  className="object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
                  unoptimized={true}
                />
              </div>
            )}
          </>
        );
      })()}
      {isHovered && !isPlayerHere && !tile.hasMonster && tile.type !== 'empty' && (
        <div className="absolute top-1 right-1 z-20 flex gap-1">
          {onTileMove && (
            <div
              role="button"
              title={tile.placedSiegeEngine ? `Move ${tile.placedSiegeEngine.name}` : "Move Tile"}
              className="bg-blue-600/90 text-white p-1 rounded-full hover:bg-blue-700 shadow-md transform hover:scale-110 transition-transform cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onTileMove(x, y);
              }}
            >
              <ArrowRightLeft className="w-3 h-3" />
            </div>
          )}
          {onTileDelete && (
            <div
              role="button"
              title={tile.placedSiegeEngine ? `Store ${tile.placedSiegeEngine.name}` : "Delete Tile"}
              className="bg-red-600/90 text-white p-1 rounded-full hover:bg-red-700 shadow-md transform hover:scale-110 transition-transform cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onTileDelete(x, y);
              }}
            >
              <Trash2 className="w-3 h-3" />
            </div>
          )}
          {onTileRotate && (
            <div
              role="button"
              title={tile.placedSiegeEngine ? `Rotate ${tile.placedSiegeEngine.name}` : "Rotate 90°"}
              className="bg-amber-600/90 text-white p-1 rounded-full hover:bg-amber-700 shadow-md transform hover:scale-110 transition-transform cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onTileRotate(x, y);
              }}
            >
              <RotateCw className="w-3 h-3" />
            </div>
          )}
        </div>
      )}
      {tile.hasMonster && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src={getMonsterImageUrl(tile.hasMonster)}
            alt={`${tile.hasMonster} monster`}
            width={Math.floor(tileSize * 0.6)}
            height={Math.floor(tileSize * 0.6)}
            className="monster-image"
            onError={(e) => {
              logger.warn(`Failed to load monster image for ${tile.hasMonster}`);
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
    </div>
  );
}, (prev, next) => {
  return prev.tile === next.tile &&
    prev.isPlayerHere === next.isPlayerHere &&
    prev.tileSize === next.tileSize &&
    prev.playerLevel === next.playerLevel;
});

MapTile.displayName = 'MapTile';

export function MapGrid({
  grid,
  playerPosition,
  onTileClick,
  playerLevel = 0,
  onTileSizeChange,
  penguinPos,
  horsePos,
  sheepPos,
  eaglePos,
  isPenguinPresent = false,
  isHorsePresent = false,
  isSheepPresent = false,
  horseCaught = false,
  sheepCaught = false,
  penguinCaught = false,
  monsters = [],
  onMonsterClick,
  wanderingEncounters = [],
  onWanderingEncounterClick,
  taleSpawns = [],
  onTaleSpawnClick,
  onTileMove,
  onTileRotate,
  onTileDelete,
  onCenterHero
}: MapGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const cameraRafRef = useRef<number | null>(null);
  const hasCenteredOnceRef = useRef(false);
  const [tileSize, setTileSize] = useState(80);
  const [isLoading, setIsLoading] = useState(true);

  const cancelCameraAnimation = useCallback(() => {
    if (cameraRafRef.current !== null) {
      cancelAnimationFrame(cameraRafRef.current);
      cameraRafRef.current = null;
    }
  }, []);

  const animateCameraTo = useCallback(
    (targetLeft: number, targetTop: number, immediate: boolean = false) => {
      const el = gridRef.current;
      if (!el) return;

      cancelCameraAnimation();

      const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      const maxScrollTop = Math.max(0, el.scrollHeight - el.clientHeight);
      const clampedLeft = Math.max(0, Math.min(maxScrollLeft, targetLeft));
      const clampedTop = Math.max(0, Math.min(maxScrollTop, targetTop));

      if (immediate) {
        el.scrollLeft = clampedLeft;
        el.scrollTop = clampedTop;
        return;
      }

      const step = () => {
        const currentEl = gridRef.current;
        if (!currentEl) {
          cameraRafRef.current = null;
          return;
        }
        const dx = clampedLeft - currentEl.scrollLeft;
        const dy = clampedTop - currentEl.scrollTop;

        if (Math.abs(dx) < 0.75 && Math.abs(dy) < 0.75) {
          currentEl.scrollLeft = clampedLeft;
          currentEl.scrollTop = clampedTop;
          cameraRafRef.current = null;
          return;
        }

        currentEl.scrollLeft += dx * 0.24;
        currentEl.scrollTop += dy * 0.24;
        cameraRafRef.current = requestAnimationFrame(step);
      };

      cameraRafRef.current = requestAnimationFrame(step);
    },
    [cancelCameraAnimation]
  );

  const centerOnPlayer = useCallback(
    (options?: { immediate?: boolean; onlyIfOutsideDeadzone?: boolean }) => {
      const el = gridRef.current;
      if (!el || el.clientWidth === 0 || el.clientHeight === 0) return;

      const charCenterX = (playerPosition.x + 0.5) * tileSize;
      const charCenterY = (playerPosition.y + 0.5) * tileSize;

      const targetLeft = charCenterX - el.clientWidth / 2;
      const targetTop = charCenterY - el.clientHeight / 2;

      if (options?.onlyIfOutsideDeadzone) {
        const marginX = Math.min(el.clientWidth * 0.3, tileSize * 2.2);
        const marginY = Math.min(el.clientHeight * 0.3, tileSize * 1.8);
        const relX = charCenterX - el.scrollLeft;
        const relY = charCenterY - el.scrollTop;

        const insideX = relX >= marginX && relX <= el.clientWidth - marginX;
        const insideY = relY >= marginY && relY <= el.clientHeight - marginY;

        if (insideX && insideY) {
          return;
        }
      }

      animateCameraTo(targetLeft, targetTop, Boolean(options?.immediate));
    },
    [playerPosition.x, playerPosition.y, tileSize, animateCameraTo]
  );

  // Calculate responsive tile size based on container width
  useEffect(() => {
    function handleResize() {
      if (!gridRef.current) return;

      const containerWidth = gridRef.current.clientWidth;
      const containerHeight = gridRef.current.clientHeight;

      // Calculate optimal tile size to fill the container
      const maxCols = grid?.[0]?.length || 13;
      const maxRows = grid?.length || 7;

      const tileSizeX = containerWidth / maxCols;
      const tileSizeY = containerHeight / maxRows;

      // Use the larger dimension to fill available space, but cap at reasonable max
      const newTileSize = Math.min(Math.max(tileSizeX, tileSizeY), 120);
      const finalTileSize = Math.max(newTileSize, 60);
      setTileSize(finalTileSize);
    }

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [grid]);

  // Notify parent component when tile size changes
  useEffect(() => {
    if (onTileSizeChange) {
      onTileSizeChange(tileSize);
    }
  }, [tileSize, onTileSizeChange]);

  // Set loading state when grid changes
  useEffect(() => {
    if (grid && Array.isArray(grid) && grid.length > 0) {
      setIsLoading(false);
    }
  }, [grid]);

  // Smart camera: snap-center immediately on initial load, smooth-follow on subsequent moves
  useEffect(() => {
    if (isLoading || !gridRef.current) return;

    if (!hasCenteredOnceRef.current) {
      hasCenteredOnceRef.current = true;
      centerOnPlayer({ immediate: true });
    } else {
      centerOnPlayer({ onlyIfOutsideDeadzone: true });
    }
  }, [isLoading, playerPosition.x, playerPosition.y, tileSize, centerOnPlayer]);

  useEffect(() => {
    return () => cancelCameraAnimation();
  }, [cancelCameraAnimation]);

  // Handle touch events for mobile
  const handleTouchStart = () => {
    cancelCameraAnimation();
  };

  // Safety check: ensure grid is an array
  if (!grid || !Array.isArray(grid) || grid.length === 0) {
    return (
      <div className="relative w-full h-full overflow-hidden flex items-center justify-center" aria-label="map-container">
        <div className="text-zinc-500" role="status" aria-live="polite">Loading map...</div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden" aria-label="map-container">
      {isLoading && (
        <div className="absolute inset-0 bg-zinc-950 flex items-center justify-center z-50">
          <div className="text-white text-lg">Loading realm map...</div>
        </div>
      )}
      <div
        ref={gridRef}
        className="absolute inset-0 overflow-auto map-grid-scroll select-none"
        aria-label="map-grid-scroll-area"
        style={{
          WebkitOverflowScrolling: 'touch',
        }}
        onWheel={cancelCameraAnimation}
        onTouchStart={handleTouchStart}
      >
        <div
          className="relative map-grid-container"
          style={{
            width: grid[0] ? `${grid[0].length * tileSize}px` : '0px',
            height: `${grid.length * tileSize}px`,
            display: 'grid',
            gridTemplateColumns: grid[0] ? `repeat(${grid[0].length}, ${tileSize}px)` : 'none',
            gridTemplateRows: `repeat(${grid.length}, ${tileSize}px)`,
            gap: '0px',
            minWidth: '100%',
            minHeight: '100%'
          }}
          aria-label="map-grid-container"
        >
          {/* Living World Creature Layer */}
          <CreatureLayer grid={grid} mapType="realm" playerPosition={playerPosition} />

          {/* Persistent Player Avatar Overlay */}
          <div
            className="absolute z-20 pointer-events-none transition-all duration-300 ease-out flex items-center justify-center"
            style={{
              width: `${tileSize}px`,
              height: `${tileSize}px`,
              left: `${playerPosition.x * tileSize}px`,
              top: `${playerPosition.y * tileSize}px`
            }}
          >
            <AnimatedCharacterSprite
              playerLevel={playerLevel}
              tileSize={tileSize}
              playerPosition={playerPosition}
              isOnWater={['water', 'waterway_canal', 'serene_lake'].includes(
                (grid[playerPosition.y]?.[playerPosition.x]?.type || '').toLowerCase()
              )}
            />
          </div>

          {grid.map((row, y) => {
            if (!Array.isArray(row)) return null;
            return (
              <div key={`row-${y}`} aria-label={`map-row-${y}`} style={{ display: 'contents' }}>
                {row.map((tile, x) => {
                  if (!tile) return null;
                  return (
                    <MapTile
                      key={tile.id || `${x}-${y}`}
                      tile={tile}
                      x={x}
                      y={y}
                      tileSize={tileSize}
                      isPlayerHere={playerPosition.x === x && playerPosition.y === y}
                      playerLevel={playerLevel}
                      onTileClick={onTileClick}
                      onTileMove={onTileMove}
                      onTileRotate={onTileRotate}
                      onTileDelete={onTileDelete}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Animal Overlays */}
        {isPenguinPresent && penguinPos && !penguinCaught && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              window.dispatchEvent(new CustomEvent('open-animal-interaction', { detail: { animalType: 'penguin', animalName: 'Penguino' } }));
            }}
            className="absolute z-20 pointer-events-auto cursor-pointer hover:scale-110 active:scale-95 transition-transform group"
            style={{
              left: `${penguinPos.x * tileSize + tileSize / 2}px`,
              top: `${penguinPos.y * tileSize + tileSize / 2}px`,
              width: `${tileSize * 0.45}px`,
              height: `${tileSize * 0.45}px`,
              transform: 'translate(-50%, -50%)'
            }}
            title="Penguino"
          >
            <Image 
              src="/images/Animals/penguin.webp" 
              alt="Penguino" 
              fill
              sizes={`${tileSize * 0.45}px`}
              className="object-contain drop-shadow-md" 
            />
          </div>
        )}

        {isHorsePresent && horsePos && !horseCaught && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              window.dispatchEvent(new CustomEvent('open-animal-interaction', { detail: { animalType: 'horse', animalName: 'Horse' } }));
            }}
            className="absolute z-20 pointer-events-auto cursor-pointer hover:scale-110 active:scale-95 transition-transform group"
            style={{
              left: `${horsePos.x * tileSize + tileSize / 2}px`,
              top: `${horsePos.y * tileSize + tileSize / 2}px`,
              width: `${tileSize * 0.78}px`,
              height: `${tileSize * 0.78}px`,
              transform: 'translate(-50%, -50%)'
            }}
            title="Horse"
          >
            <Image 
              src="/images/Animals/horse.webp?v=3" 
              alt="Horse" 
              fill
              sizes={`${tileSize * 0.78}px`}
              className="object-contain drop-shadow-md" 
            />
          </div>
        )}

        {isSheepPresent && sheepPos && !sheepCaught && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              window.dispatchEvent(new CustomEvent('open-animal-interaction', { detail: { animalType: 'sheep', animalName: 'Sheep' } }));
            }}
            className="absolute z-20 pointer-events-auto cursor-pointer hover:scale-110 active:scale-95 transition-transform group"
            style={{
              left: `${sheepPos.x * tileSize + tileSize / 2}px`,
              top: `${sheepPos.y * tileSize + tileSize / 2}px`,
              width: `${tileSize * 0.52}px`,
              height: `${tileSize * 0.52}px`,
              transform: 'translate(-50%, -50%)'
            }}
            title="Sheep"
          >
            <Image 
              src="/images/Animals/sheep.webp?v=3" 
              alt="Sheep" 
              fill
              sizes={`${tileSize * 0.52}px`}
              className="object-contain drop-shadow-md" 
            />
          </div>
        )}

        {/* World-Triggered Creature Tale Spawns */}
        {taleSpawns && taleSpawns.map(spawn => (
          <div
            key={`tale-${spawn.story.id}`}
            className="absolute z-[25] cursor-pointer hover:scale-110 transition-transform"
            style={{
              left: `${spawn.x * tileSize}px`,
              top: `${spawn.y * tileSize}px`,
              width: `${tileSize}px`,
              height: `${tileSize}px`,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onTaleSpawnClick?.(spawn);
            }}
            role="button"
            title={`${spawn.creatureName} has a tale to share`}
            aria-label={`Meet ${spawn.creatureName}`}
          >
            <div className="relative w-full h-full flex items-center justify-center p-1">
              <div className="absolute inset-1.5 rounded-full bg-amber-300/20 blur-md pointer-events-none" />
              <div className="relative w-full h-full">
                <Image
                  src={spawn.creatureImage}
                  alt={spawn.creatureName}
                  fill
                  unoptimized
                  sizes={`${tileSize}px`}
                  className="object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]"
                />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-amber-950 border border-amber-400/80 flex items-center justify-center shadow-md pointer-events-none">
                <BookOpen className="w-2.5 h-2.5 text-amber-300" />
              </div>
            </div>
          </div>
        ))}

        {/* Daily Wandering Encounter Markers */}
        {wanderingEncounters && wanderingEncounters.map(encounter => (
          <div
            key={encounter.id}
            className="absolute z-[25] cursor-pointer hover:scale-110 transition-transform"
            style={{
              left: `${encounter.x * tileSize}px`,
              top: `${encounter.y * tileSize}px`,
              width: `${tileSize}px`,
              height: `${tileSize}px`,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onWanderingEncounterClick?.(encounter);
            }}
            role="button"
            title={encounter.title}
            aria-label={encounter.title}
          >
            <div className="relative w-full h-full flex items-center justify-center p-1.5">
              <div className="absolute inset-2 rounded-full bg-amber-400/20 blur-md pointer-events-none" />
              <div className="relative w-full h-full">
                <Image
                  src={encounter.image}
                  alt={encounter.title}
                  fill
                  unoptimized
                  sizes={`${tileSize}px`}
                  className="object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
                />
              </div>
            </div>
          </div>
        ))}

        {/* Monster Overlays */}
        {monsters && monsters.map(monster => (
          <div
            key={monster.id}
            className="absolute z-30 cursor-pointer hover:scale-110 transition-transform"
            style={{
              left: `${monster.x * tileSize}px`,
              top: `${monster.y * tileSize}px`,
              width: `${tileSize}px`,
              height: `${tileSize}px`,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onMonsterClick?.(monster);
            }}
            role="button"
            aria-label={`Fight ${monster.monster_type}`}
          >
            <div className="relative w-full h-full">
              <div className="absolute inset-0 bg-red-500/20 rounded-full blur-md animate-pulse"></div>
              <Image
                src={getMonsterImageUrl(monster.monster_type)}
                alt={monster.monster_type}
                fill
                sizes={`${tileSize}px`}
                className="relative z-10 object-contain drop-shadow-md"
                onError={(e) => {
                  (e.target as any).src = '/images/creatures/Drakon.webp';
                }}
              />

            </div>
          </div>
        ))}

        {eaglePos && (
          <div
            className="absolute z-20 pointer-events-none"
            style={{
              left: `${eaglePos.x * tileSize + tileSize / 2}px`,
              top: `${eaglePos.y * tileSize + tileSize / 2}px`,
              width: `${tileSize * 1.1}px`,
              height: `${tileSize * 1.1}px`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <Image 
              src="/images/Animals/eagle.webp" 
              alt="Eagle" 
              fill
              sizes={`${tileSize * 1.1}px`}
              className="object-contain drop-shadow-lg" 
            />
          </div>
        )}
      </div>

      {/* Floating Center-on-Hero Camera Button */}
      <button
        type="button"
        onClick={() => {
          onCenterHero?.();
          centerOnPlayer({ immediate: false });
        }}
        title="Center camera on hero"
        aria-label="Center camera on hero"
        className="absolute bottom-4 right-4 z-30 flex items-center gap-1.5 px-3 py-2 rounded-full bg-zinc-950/90 hover:bg-zinc-900 border border-amber-500/40 text-amber-300 text-xs font-serif font-bold shadow-xl backdrop-blur-md transition-all hover:scale-105 active:scale-95"
      >
        <LocateFixed className="w-4 h-4 text-amber-400" />
        <span className="hidden sm:inline">Center hero</span>
      </button>
    </div>
  );
}

export default MapGrid;