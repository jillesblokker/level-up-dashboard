import { useState, useEffect, useCallback, useRef } from 'react';
import { Tile, TileType } from '@/types/core-interfaces';
type TileInventoryItem = Tile;
import { useDataLoaders } from './use-data-loaders';
import { initialInventory, getTileImage } from '@/app/realm/realm-utils';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { addTileToInventory, removeTileFromInventory } from '@/lib/tile-inventory-manager';

function buildInventoryMap(items: TileInventoryItem[]): Record<string, Tile> {
    const mergedInventory: Record<string, Tile> = { ...initialInventory };
    items.forEach(item => {
        const existing = mergedInventory[item.type];
        const qty = item.quantity ?? 0;
        const resolvedImg = item.image && !item.image.endsWith('.png')
            ? item.image
            : getTileImage(item.type);
        if (existing) {
            mergedInventory[item.type] = {
                ...existing,
                ...item,
                id: item.id || existing.id || item.type,
                image: resolvedImg,
                quantity: qty,
                owned: qty,
            } as Tile;
        } else {
            mergedInventory[item.type] = {
                ...item,
                id: item.id || item.type,
                image: resolvedImg,
                quantity: qty,
                owned: qty,
            } as Tile;
        }
    });
    return mergedInventory;
}

export function useRealmInventory(userId: string | undefined, isMounted: boolean) {
    const { loadTileInventory } = useDataLoaders();

    const [inventory, setInventory] = useState<Record<string, Tile>>(initialInventory);
    const [inventoryAsItems, setInventoryAsItemsState] = useState<TileInventoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const latestLoadSeqRef = useRef(0);
    const inventoryAsItemsRef = useRef<TileInventoryItem[]>([]);

    // Keep legacy `inventory` map and localStorage backup in lockstep whenever items change
    const setInventoryAsItems = useCallback((nextOrUpdater: React.SetStateAction<TileInventoryItem[]>) => {
        const next = typeof nextOrUpdater === 'function' ? nextOrUpdater(inventoryAsItemsRef.current) : nextOrUpdater;
        inventoryAsItemsRef.current = next;
        setInventoryAsItemsState(next);
        setInventory(buildInventoryMap(next));
        try {
            const asRecord: Record<string, Tile> = {};
            next.forEach(item => {
                asRecord[item.id || item.type] = item;
            });
            localStorage.setItem('tileInventory', JSON.stringify(asRecord));
        } catch {}
    }, []);

    const loadInventory = useCallback(async () => {
        if (!userId || !isMounted) return;
        const seq = ++latestLoadSeqRef.current;

        try {
            setIsLoading(true);
            const userLevel = (() => {
                try {
                    const stats = JSON.parse(localStorage.getItem('character-stats') || '{}');
                    return stats.level || 1;
                } catch { return 1; }
            })();

            // Primary: read straight from /api/tile-inventory (same endpoint POST/DELETE use)
            let rawItems: any[] | null = null;
            try {
                const res = await fetchWithAuth('/api/tile-inventory');
                if (res && res.ok) {
                    const json = await res.json();
                    if (Array.isArray(json)) {
                        rawItems = json;
                    }
                }
            } catch {}

            // Fallback: use legacy loader if direct endpoint wasn't available
            if (!rawItems) {
                const inventoryResult = await loadTileInventory(userId);
                if (inventoryResult && typeof inventoryResult === 'object') {
                    rawItems = Object.values(inventoryResult);
                }
            }

            // Ignore stale out-of-order responses
            if (seq !== latestLoadSeqRef.current) return;

            if (rawItems) {
                const items: TileInventoryItem[] = rawItems
                    .filter((t: any) => t && t.type !== 'empty' && !['sheep', 'horse', 'special', 'swamp', 'treasure', 'monster'].includes(t.type))
                    .map((t: any) => {
                        const tileType = t.type || t.tile_type || t.id;
                        const existingImg = typeof t.image === 'string' && t.image && !t.image.endsWith('.png')
                            ? t.image
                            : getTileImage(tileType);
                        return {
                            ...t,
                            id: t.id || t.tile_id || tileType,
                            type: tileType as TileType,
                            name: t.name || tileType,
                            cost: t.cost ?? 0,
                            quantity: t.quantity || 0,
                            image: existingImg,
                        };
                    });

                const foundationTiles = ['grass', 'water', 'forest', 'mountain'];
                const hasFoundationTiles = items.some(item => foundationTiles.includes(item.type) && (item.quantity ?? 0) > 0);

                if (!hasFoundationTiles && userLevel >= 1) {
                    foundationTiles.forEach(tileType => {
                        const existingItem = items.find(item => item.type === tileType);
                        if (!existingItem || (existingItem.quantity ?? 0) === 0) {
                            items.push({
                                id: tileType,
                                name: tileType.charAt(0).toUpperCase() + tileType.slice(1),
                                type: tileType as TileType,
                                quantity: 5,
                                cost: 25,
                                connections: [],
                                description: '',
                                rotation: 0,
                                revealed: true,
                                isVisited: false,
                                x: 0,
                                y: 0,
                                ariaLabel: `${tileType} tile`,
                                image: getTileImage(tileType),
                            });
                        }
                    });
                }

                // MERGE MISSING DEFAULT TILES (Fix for new tiles not showing up)
                Object.entries(initialInventory).forEach(([key, val]) => {
                    if (val.owned && val.owned > 0 && !items.some(i => i.type === key)) {
                        items.push({
                            ...val,
                            quantity: val.owned,
                            id: val.id || key,
                            image: getTileImage(key)
                        } as TileInventoryItem);
                    }
                });

                // MERGE CLAIMED SIEGE WEAPONS & SANDBOX TILES (1/month per claimed engine)
                const localSandbox = (() => {
                    try { return JSON.parse(localStorage.getItem('sandbox-inventory') || '{}'); }
                    catch { return {}; }
                })();
                const claimedWeapons = (() => {
                    try { return JSON.parse(localStorage.getItem('claimed-siege-weapons') || '[]'); }
                    catch { return []; }
                })();
                const gridTiles = (() => {
                    try { return JSON.parse(localStorage.getItem('kingdom-grid') || '[]'); }
                    catch { return []; }
                })();

                const siegeNames: Record<string, string> = {
                    siege_catapult: 'Catapult',
                    siege_scorpion: 'Scorpion',
                    siege_battering_ram: 'Battering ram',
                    siege_trebuchet: 'Trebuchet',
                    siege_tower: 'Siegetower',
                    siege_flame_ballista: 'Balista',
                    siege_spring_cannon: 'Canon',
                    siege_ether_mortar: 'Flaming catapult',
                    siege_dragon_mortar: 'Flaming scorpion',
                    siege_astral_projector: 'Flaming trebuchet',
                };

                const allSiegeKeys = Array.from(new Set([...claimedWeapons, ...Object.keys(localSandbox)]));

                allSiegeKeys.forEach((tileType) => {
                    let isPlacedOnGrid = false;
                    if (Array.isArray(gridTiles)) {
                        gridTiles.forEach((row: any) => {
                            if (Array.isArray(row)) {
                                row.forEach((t: any) => {
                                    if (t?.placedSiegeEngine?.id === tileType || t?.placedSiegeEngine?.type === tileType) {
                                        isPlacedOnGrid = true;
                                    }
                                });
                            }
                        });
                    }

                    const isClaimed = claimedWeapons.includes(tileType) || (localSandbox[tileType] || 0) > 0;
                    const storedQty = localSandbox[tileType];
                    const quantity = isClaimed ? (storedQty !== undefined ? storedQty : (isPlacedOnGrid ? 0 : 1)) : 0;

                    if (quantity > 0 || isClaimed) {
                        const existingIdx = items.findIndex(i => i.type === tileType || i.id === tileType);
                        const img = getTileImage(tileType);
                        if (existingIdx >= 0) {
                            const curItem = items[existingIdx];
                            if (curItem) {
                                items[existingIdx] = {
                                    ...curItem,
                                    quantity: quantity,
                                    image: curItem.image && !curItem.image.endsWith('.png') ? curItem.image : img
                                };
                            }
                        } else {
                            items.push({
                                id: tileType,
                                name: siegeNames[tileType] || tileType,
                                type: tileType as TileType,
                                quantity: quantity,
                                cost: 500,
                                connections: [],
                                description: 'Deployable siege engine (1/month)',
                                rotation: 0,
                                revealed: true,
                                isVisited: false,
                                x: 0,
                                y: 0,
                                ariaLabel: `${tileType} tile`,
                                image: img,
                            });
                        }
                    }
                });

                setInventoryAsItems(items);
            }
        } catch (error) {
            console.error('Failed to load inventory', error);
        } finally {
            if (seq === latestLoadSeqRef.current) {
                setIsLoading(false);
            }
        }
    }, [userId, isMounted, loadTileInventory, setInventoryAsItems]);

    useEffect(() => {
        loadInventory();

        window.addEventListener('tile-inventory-update', loadInventory);
        window.addEventListener('inventory-updated', loadInventory);
        window.addEventListener('add-realm-tile-inventory', loadInventory);
        window.addEventListener('storage', loadInventory);

        return () => {
            window.removeEventListener('tile-inventory-update', loadInventory);
            window.removeEventListener('inventory-updated', loadInventory);
            window.removeEventListener('add-realm-tile-inventory', loadInventory);
            window.removeEventListener('storage', loadInventory);
        };
    }, [loadInventory]);

    const updateTileQuantity = useCallback(async (tileType: TileType, delta: number) => {
        if (delta === 0) return;

        // Optimistically update both inventoryAsItems and inventory map
        setInventoryAsItems(prev => {
            let found = false;
            const newItems = prev.map(item => {
                if (item.type === tileType || item.id === tileType) {
                    found = true;
                    return { ...item, quantity: Math.max(0, (item.quantity || 0) + delta) };
                }
                return item;
            });

            if (!found && delta > 0) {
                newItems.push({
                    id: tileType,
                    type: tileType,
                    name: tileType,
                    quantity: delta,
                    cost: 0,
                    connections: [],
                    description: `${tileType} tile`,
                    rotation: 0,
                    revealed: true,
                    isVisited: false,
                    x: 0,
                    y: 0,
                    ariaLabel: tileType,
                    image: getTileImage(tileType),
                } as TileInventoryItem);
            }

            return newItems;
        });

        // Persist the delta via the per-tile endpoint (never wipes the table)
        if (userId && !String(tileType).startsWith('siege_')) {
            if (delta > 0) {
                await addTileToInventory(
                    userId,
                    { id: tileType, type: tileType, name: tileType, quantity: delta },
                    { skipEvent: true }
                );
            } else {
                await removeTileFromInventory(userId, tileType, Math.abs(delta), { skipEvent: true });
            }
        }
    }, [userId, setInventoryAsItems]);

    return {
        inventory,
        inventoryAsItems,
        setInventoryAsItems,
        isLoading,
        updateTileQuantity
    };
}
