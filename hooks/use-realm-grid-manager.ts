import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Tile, TileType } from '@/types/core-interfaces';
import { useDataLoaders } from './use-data-loaders';
import { createBaseGrid, GRID_COLS, INITIAL_ROWS, EXPANSION_INCREMENT, defaultTile, getTileImage, INITIAL_POS } from '@/app/realm/realm-utils';
import { getUserScopedItem, setUserScopedItem } from '@/lib/user-scoped-storage';
import { z } from 'zod';
import { loadAndProcessInitialGrid, createTileFromNumeric } from '@/lib/grid-loader';
import logger from '@/lib/logger';
import { useAuth } from '@clerk/nextjs';

// Schemas for validation
const TileSchema = z.object({
    x: z.number(),
    y: z.number(),
    type: z.string(),
    id: z.string().optional(),
    isVisited: z.boolean().optional(),
    hasMonster: z.string().optional(),
    monsterAchievementId: z.string().optional(),
    image: z.string().optional(),
    owned: z.number().optional()
});

const GridSchema = z.array(z.array(TileSchema));

export function useRealmGridManager(userId: string | undefined, isMounted: boolean) {
    const [grid, setGrid] = useState<Tile[][]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    const [characterPosition, setCharacterPosition] = useState<{ x: number, y: number }>(INITIAL_POS);
    const [expansions, setExpansions] = useState(0);
    const [autoSave, setAutoSave] = useState(true);
    const [gridInitialized, setGridInitialized] = useState(false);
    const userPlacedTilesRef = useRef<Record<string, number>>({});

    const { loadGridData, saveGridData, loadCharacterPosition, saveCharacterPosition } = useDataLoaders();
    const { toast } = useToast();
    const { getToken } = useAuth();

    const loadAllData = useCallback(async () => {
        if (!userId || !isMounted) return;

        try {
            setIsLoading(true);

            // Load Grid
            const gridResult: any = await loadGridData(userId);
            logger.info(`[useRealmGridManager] Loaded grid data type: ${typeof gridResult}`, 'RealmGrid');

            let finalGrid: Tile[][] | null = null;

            if (gridResult && gridResult.tiles && Array.isArray(gridResult.tiles)) {
                // Normalized Grid Data
                logger.info('[useRealmGridManager] Detected normalized grid data. Reconstructing...');
                const tiles = gridResult.tiles;

                const newGrid = createBaseGrid();
                let maxY = INITIAL_ROWS - 1;
                tiles.forEach((t: any) => { if (t.y > maxY) maxY = t.y; });

                while (newGrid.length <= maxY) {
                    const y = newGrid.length;
                    const row = Array.from({ length: GRID_COLS }, (_, x) => ({
                        ...defaultTile('empty'),
                        x,
                        y,
                        id: `${x}-${y}`,
                        image: getTileImage('empty')
                    }));
                    newGrid.push(row);
                }

                tiles.forEach((t: any) => {
                    if (newGrid[t.y] && newGrid[t.y]![t.x]) {
                        const reconstructedTile = createTileFromNumeric(t.tile_type, t.x, t.y);
                        if (t.meta) {
                            Object.assign(reconstructedTile, t.meta);
                        }

                        // FIX: Force correct image path for road tiles, overriding any stale metadata
                        if (reconstructedTile.type === 'crossroad') {
                            reconstructedTile.image = '/images/kingdom-tiles/Crossroad.webp';
                        } else if (reconstructedTile.type === 'straightroad') {
                            reconstructedTile.image = '/images/kingdom-tiles/Straightroad.webp';
                        } else if (reconstructedTile.type === 'cornerroad') {
                            reconstructedTile.image = '/images/kingdom-tiles/Cornerroad.webp';
                        } else if (reconstructedTile.type === 'pyramid') {
                            reconstructedTile.image = '/images/tiles/pyramid-tile.webp';
                        } else if (reconstructedTile.type === 'whispering-well') {
                            reconstructedTile.image = '/images/tiles/whispering-well-tile.webp';
                        } else if (reconstructedTile.type === 'sphinx-gates') {
                            reconstructedTile.image = '/images/tiles/sphinx-gates-tile.webp';
                        } else if (reconstructedTile.type === 'whispering-canopy') {
                            reconstructedTile.image = '/images/tiles/whispering-canopy-tile.webp';
                        } else if (reconstructedTile.type === 'frostfire-obelisk') {
                            reconstructedTile.image = '/images/tiles/frostfire-obelisk-tile.webp';
                        } else if (reconstructedTile.type === 'fairy-ring') {
                            reconstructedTile.image = '/images/tiles/fairy-ring-tile.webp';
                        } else if (reconstructedTile.type === 'newyear') {
                            reconstructedTile.image = '/images/kingdom-tiles/FireworksStand.webp';
                        } else if (reconstructedTile.type === 'valentine') {
                            reconstructedTile.image = '/images/kingdom-tiles/ZenGardenSpring.webp';
                        } else if (reconstructedTile.type === 'eastern') {
                            reconstructedTile.image = '/images/kingdom-tiles/SpringPark.webp';
                        } else if (reconstructedTile.type === 'orange') {
                            reconstructedTile.image = '/images/kingdom-tiles/SolsticeAltar.webp';
                        } else if (reconstructedTile.type === 'mango') {
                            reconstructedTile.image = '/images/kingdom-tiles/HarvestBarn.webp';
                        } else if (reconstructedTile.type === 'christmas' || reconstructedTile.type === 'fifth') {
                            reconstructedTile.image = '/images/kingdom-tiles/WinterFountain.webp';
                        } else if ((reconstructedTile as any).type?.startsWith('siege_')) {
                            const engineId = (reconstructedTile as any).type;
                            const metaEngine = t.meta && 'placedSiegeEngine' in t.meta ? t.meta.placedSiegeEngine : undefined;

                            if (metaEngine === null) {
                                // Explicitly cleared/moved siege engine -> keep cleared
                                (reconstructedTile as any).placedSiegeEngine = null;
                            } else if (metaEngine) {
                                (reconstructedTile as any).placedSiegeEngine = metaEngine;
                            } else {
                                // Legacy tile missing metadata -> populate engine overlay
                                (reconstructedTile as any).placedSiegeEngine = {
                                    id: engineId,
                                    type: engineId as any,
                                    name: (reconstructedTile as any).name || engineId,
                                    rotation: (reconstructedTile as any).rotation || 0,
                                    image: `/images/kingdom-tiles/${engineId}.webp`
                                };
                            }
                            (reconstructedTile as any).type = 'grass';
                            (reconstructedTile as any).name = 'Grass Meadow';
                            (reconstructedTile as any).image = '/images/tiles/grass-tile.webp';
                        }

                        newGrid[t.y]![t.x] = reconstructedTile;
                    }
                });

                finalGrid = newGrid;

                const inferredExpansions = Math.max(0, Math.ceil((newGrid.length - INITIAL_ROWS) / EXPANSION_INCREMENT));
                if (inferredExpansions > 0) {
                    setExpansions(inferredExpansions);
                }

            } else if (Array.isArray(gridResult) && gridResult.length > 0) {
                // Legacy Blob Format
                try {
                    const validatedGrid = GridSchema.parse(gridResult);
                    finalGrid = validatedGrid as unknown as Tile[][];
                    logger.info('[useRealmGridManager] Loaded legacy blob grid. Migrating to normalized storage...');

                    // Auto-migrate to new persistence (Fire and forget)
                    (async () => {
                        try {
                            const { tileTypeToNumeric } = await import('@/lib/grid-loader');
                            const tilesToMigrate: any[] = [];

                            finalGrid?.forEach(row => {
                                row.forEach(tile => {
                                    tilesToMigrate.push({
                                        x: tile.x,
                                        y: tile.y,
                                        tile_type: tileTypeToNumeric[tile.type] || 0,
                                        meta: {
                                            isVisited: tile.isVisited,
                                            hasMonster: tile.hasMonster,
                                            monsterAchievementId: tile.monsterAchievementId,
                                            image: tile.image
                                        }
                                    });
                                });
                            });

                            if (tilesToMigrate.length > 0) {
                                const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
                                await fetchWithAuth('/api/realm-tiles', {
                                    method: 'POST',
                                    body: JSON.stringify(tilesToMigrate)
                                });
                                logger.info('[useRealmGridManager] Migration successful: ' + tilesToMigrate.length + ' tiles.');
                            }
                        } catch (err) {
                            console.error('[useRealmGridManager] Migration failed:', err);
                        }
                    })();

                } catch (e) {
                    console.warn('Grid validation failed, using raw data', e);
                    finalGrid = gridResult;
                }
            }

            if (finalGrid) {
                setGrid(finalGrid);
            } else {
                logger.info('[useRealmGridManager] No saved grid found, loading initial seed...');
                const initialGrid = await loadAndProcessInitialGrid();
                setGrid(initialGrid);
            }

            // Load Position
            const posResult = await loadCharacterPosition(userId);
            if (posResult && typeof posResult.x === 'number' && typeof posResult.y === 'number') {
                setCharacterPosition(posResult);
            } else {
                setCharacterPosition(INITIAL_POS);
            }

            // Load Expansions
            const savedExpansions = localStorage.getItem('realm-expansions');
            if (savedExpansions) setExpansions(parseInt(savedExpansions));

            setGridInitialized(true);

        } catch (error) {
            console.error('Failed to load realm data', error);
            toast({ title: 'Error', description: 'Failed to load your realm progress.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    }, [userId, isMounted, loadGridData, loadCharacterPosition, toast, getToken]);

    useEffect(() => {
        loadAllData();
    }, [loadAllData]);

    // Debounced Auto-save
    useEffect(() => {
        if (!autoSave || isLoading || !userId || !gridInitialized) return;

        const saveTimeout = setTimeout(async () => {
            try {
                // Only save the whole grid periodically if autoSave is on
                // We rely on per-tile saves for placement/deletion
                setSaveStatus('saving');
                const result = await saveGridData(userId, grid);
                if (result.success) {
                    setSaveStatus('saved');
                    setTimeout(() => setSaveStatus('idle'), 2000);
                } else {
                    setSaveStatus('error');
                }
            } catch (error) {
                setSaveStatus('error');
            }
        }, 30000); // Increased to 30 seconds to save egress

        return () => clearTimeout(saveTimeout);
    }, [grid, autoSave, isLoading, userId, gridInitialized, saveGridData]);

    const expandMapByRows = useCallback(async (rowsToAdd: number) => {
        const diffTiles: Tile[] = [];
        let finalRowCount = INITIAL_ROWS;

        setGrid(prevGrid => {
            const newSize = Math.max(prevGrid.length, INITIAL_ROWS) + rowsToAdd;
            finalRowCount = newSize;
            const newGrid = Array.from({ length: newSize }, (_, y) =>
                Array.from({ length: GRID_COLS }, (_, x) => {
                    const existingTile = prevGrid[y]?.[x];
                    if (existingTile) return existingTile;

                    let randomType: TileType = 'empty';
                    const roll = Math.random();
                    if (roll < 0.01) {
                        randomType = 'pyramid';
                    } else if (roll < 0.02) {
                        randomType = 'whispering-well';
                    } else if (roll < 0.03) {
                        randomType = 'sphinx-gates';
                    } else if (roll < 0.04) {
                        randomType = 'whispering-canopy';
                    } else if (roll < 0.05) {
                        randomType = 'frostfire-obelisk';
                    } else if (roll < 0.06) {
                        randomType = 'fairy-ring';
                    }

                    const newTile = {
                        ...defaultTile(randomType),
                        x,
                        y,
                        id: `${x}-${y}`,
                        image: getTileImage(randomType)
                    };
                    diffTiles.push(newTile);
                    return newTile;
                })
            );
            return newGrid;
        });

        const inferredNextExpansions = Math.max(expansions + 1, Math.ceil((finalRowCount - INITIAL_ROWS) / EXPANSION_INCREMENT));
        setExpansions(inferredNextExpansions);
        try {
            localStorage.setItem('realm-expansions', inferredNextExpansions.toString());
        } catch {}

        if (userId && diffTiles.length > 0) {
            setSaveStatus('saving');
            try {
                const { tileTypeToNumeric } = await import('@/lib/grid-loader');

                const payload = diffTiles.map(t => ({
                    x: t.x,
                    y: t.y,
                    tile_type: tileTypeToNumeric[t.type] || 0,
                    meta: {}
                }));

                const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
                const res = await fetchWithAuth('/api/realm-tiles', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });

                if (!res.ok) {
                    throw new Error('Failed to save expansion tiles');
                }

                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            } catch (error) {
                console.error('Failed to save expanded map:', error);
                setSaveStatus('error');
                toast({ title: 'Error', description: 'Failed to save expanded map.', variant: 'destructive' });
            }
        }

        toast({
            title: "Realm expanded",
            description: `Added ${rowsToAdd} new rows. Your realm now reaches ${finalRowCount} rows deep.`,
        });
    }, [expansions, userId, toast]);

    const expandMap = useCallback(async () => {
        await expandMapByRows(EXPANSION_INCREMENT);
    }, [expandMapByRows]);

    const updateCharacterPosition = useCallback((x: number, y: number) => {
        setCharacterPosition({ x, y });
        if (userId) saveCharacterPosition(userId, { x, y });
    }, [userId, saveCharacterPosition]);

    const recordTilePlacement = useCallback((tileType: string) => {
        const key = `${tileType}_tiles_placed`;
        userPlacedTilesRef.current[key] = (userPlacedTilesRef.current[key] || 0) + 1;
        setUserScopedItem('user-placed-tile-counts', JSON.stringify(userPlacedTilesRef.current));
    }, []);

    return {
        grid, setGrid,
        isLoading,
        saveStatus,
        characterPosition, setCharacterPosition: updateCharacterPosition,
        expansions, expandMap, expandMapByRows,
        autoSave, setAutoSave,
        gridInitialized,
        userPlacedTilesRef,
        recordTilePlacement
    };
}
