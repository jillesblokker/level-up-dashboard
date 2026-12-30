'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { getInventory, removeFromInventory, type InventoryItem } from '@/lib/inventory-manager';
import { comprehensiveItems, getItemById, type ComprehensiveItem } from '@/app/lib/comprehensive-items';
import { gainGold } from '@/lib/gold-manager';
import { addToCharacterStat } from '@/lib/character-stats-service';
import { toast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';
import {
  RoyalVaultInteractiveScene,
  type VaultCategoryFilter,
} from '@/components/inventory/RoyalVaultInteractiveScene';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Package, Search, ShoppingBag, Sword } from 'lucide-react';

function classifyVaultCategory(item: InventoryItem): Exclude<VaultCategoryFilter, 'all'> {
  const cat = String(item.category || '').toLowerCase();
  const type = String(item.type || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();

  if (
    ['weapon', 'weapons', 'shield', 'shields', 'armor', 'robe', 'footwear', 'mount', 'equipment'].includes(cat) ||
    ['weapon', 'shield', 'armor', 'robe', 'footwear', 'mount'].includes(type)
  ) {
    return 'gear';
  }
  if (
    cat.includes('potion') ||
    type.includes('potion') ||
    name.includes('potion') ||
    name.includes('elixir') ||
    name.includes('draught')
  ) {
    return 'potions';
  }
  if (
    cat.includes('material') ||
    cat.includes('resource') ||
    type.includes('material') ||
    item.id?.startsWith('material-')
  ) {
    return 'materials';
  }
  return 'relics';
}

const FILTER_LABELS: Array<{ id: VaultCategoryFilter; label: string }> = [
  { id: 'all', label: 'All items' },
  { id: 'gear', label: 'Equipment' },
  { id: 'potions', label: 'Potions' },
  { id: 'materials', label: 'Materials' },
  { id: 'relics', label: 'Relics & scrolls' },
];

interface StackedVaultItem extends InventoryItem {
  canonicalId: string;
  sourceIds: string[];
  catalogCost?: number | undefined;
}

function resolveCatalogItem(item: InventoryItem): ComprehensiveItem | undefined {
  const rawId = String(item.id || '').trim();
  if (!rawId && !item.name) return undefined;

  // 1. Exact ID match
  const exact = getItemById(rawId);
  if (exact) return exact;

  // 2. Strip trailing timestamp / instance suffix (e.g. "armor-blanko-1735123456-abc")
  const lowerId = rawId.toLowerCase().replace(/\.(webp|png|jpg|jpeg)$/i, '');
  const strippedId = lowerId.replace(/-\d{10,}(-[a-z0-9]+)?$/i, '').replace(/-\d+$/i, '');
  const byStripped = comprehensiveItems.find(
    (c) => c.id.toLowerCase() === lowerId || c.id.toLowerCase() === strippedId
  );
  if (byStripped) return byStripped;

  // 3. Match by normalized name slug (e.g. "Armor Blanko" -> "armor-blanko", "Artifact Staffy" -> "artifact-staffy")
  const nameSlug = String(item.name || '')
    .toLowerCase()
    .replace(/\.(webp|png|jpg|jpeg)$/i, '')
    .replace(/\s+\+\d+$/i, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-');
  const bySlug = comprehensiveItems.find(
    (c) =>
      c.id.toLowerCase() === nameSlug ||
      c.name.toLowerCase() === String(item.name || '').toLowerCase().trim()
  );
  if (bySlug) return bySlug;

  // 4. Prefix match for IDs that start with a known canonical item ID
  return comprehensiveItems.find((c) => lowerId.startsWith(`${c.id.toLowerCase()}-`));
}

function stackVaultItems(rawItems: InventoryItem[]): StackedVaultItem[] {
  const map = new Map<string, StackedVaultItem>();

  for (const item of rawItems) {
    const qty = item.quantity ?? 1;
    if (qty <= 0) continue;

    const def = resolveCatalogItem(item);
    const fallbackSlug = String(item.name || item.id || 'unknown')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const canonicalId = def ? def.id : fallbackSlug;

    const existing = map.get(canonicalId);
    if (existing) {
      existing.quantity = (existing.quantity ?? 1) + qty;
      if (!existing.sourceIds.includes(item.id)) {
        existing.sourceIds.push(item.id);
      }
    } else {
      map.set(canonicalId, {
        ...item,
        canonicalId,
        sourceIds: [item.id],
        name: def?.name || item.name,
        description: def?.description || item.description,
        type: def?.type || item.type,
        category: def?.category || item.category,
        rarity: def?.rarity || item.rarity,
        image: def?.image || item.image,
        quantity: qty,
        catalogCost: def?.cost,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
}

export default function InventoryPage() {
  const { user } = useUser();
  const router = useRouter();
  const [items, setItems] = useState<StackedVaultItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<VaultCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadVault = React.useCallback(async () => {
    try {
      const raw = await getInventory(user?.id || 'guest');
      setItems(Array.isArray(raw) ? stackVaultItems(raw) : []);
    } catch {
      setItems([]);
    }
  }, [user?.id]);

  useEffect(() => {
    loadVault();
    window.addEventListener('inventory-updated', loadVault);
    window.addEventListener('character-inventory-update', loadVault);
    return () => {
      window.removeEventListener('inventory-updated', loadVault);
      window.removeEventListener('character-inventory-update', loadVault);
    };
  }, [loadVault]);

  const getSellValue = (item: StackedVaultItem) => {
    const base = item.catalogCost && item.catalogCost > 0 ? item.catalogCost : 40;
    return Math.max(10, Math.floor(base * 0.5));
  };

  const handleUseItem = async (item: StackedVaultItem) => {
    if (!user?.id || busyId) return;
    const rawTargetId = item.sourceIds[0] || item.id;
    setBusyId(item.canonicalId);
    try {
      await removeFromInventory(user.id, rawTargetId, 1);
      const idLower = item.canonicalId.toLowerCase();
      let summary = 'Consumed 1x item.';
      if (idLower.includes('exp') || idLower.includes('scroll')) {
        await addToCharacterStat('experience', 75, `vault-use-${item.canonicalId}`);
        summary = '+75 XP gained.';
      } else if (idLower.includes('gold') || idLower.includes('currency')) {
        await gainGold(120, `vault-use-${item.canonicalId}`, { silent: true });
        summary = '+120 gold added to treasury.';
      } else {
        await addToCharacterStat('experience', 30, `vault-use-${item.canonicalId}`);
        summary = 'Restored vitality and +30 XP.';
      }
      toast({ title: `Used ${item.name}`, description: summary });
      window.dispatchEvent(new Event('character-stats-update'));
      window.dispatchEvent(new Event('character-inventory-update'));
      await loadVault();
    } finally {
      setBusyId(null);
    }
  };

  const handleSellOne = async (item: StackedVaultItem) => {
    if (!user?.id || busyId) return;
    const rawTargetId = item.sourceIds[0] || item.id;
    const price = getSellValue(item);
    setBusyId(item.canonicalId);
    try {
      await removeFromInventory(user.id, rawTargetId, 1);
      await gainGold(price, `vault-sell-${item.canonicalId}`, { silent: true });
      toast({
        title: `Sold ${item.name}`,
        description: `Received +${price.toLocaleString()} gold.`,
      });
      window.dispatchEvent(new Event('character-stats-update'));
      window.dispatchEvent(new Event('character-inventory-update'));
      await loadVault();
    } finally {
      setBusyId(null);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFilter !== 'all' && classifyVaultCategory(item) !== activeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (item.name || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
      );
    });
  }, [items, activeFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-black text-white pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-6">
        <RoyalVaultInteractiveScene
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          totalItems={items.length}
        />

        {/* Filter pills + Search bar */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-zinc-950/90 border border-amber-900/35 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {FILTER_LABELS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors shrink-0',
                    active
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                      : 'bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-amber-500/40 hover:text-amber-200'
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              type="text"
              placeholder="Search vault items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-zinc-900 border-zinc-700 focus:border-amber-500 text-white pl-9 h-9 text-xs"
            />
          </div>
        </div>

        {/* Large RPG Item Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl p-10 bg-zinc-950/95 border border-amber-900/35 text-center space-y-4">
            <Package className="w-8 h-8 text-amber-400/70 mx-auto" />
            <div className="space-y-1">
              <h2 className="font-serif font-bold text-lg text-amber-100">
                No items in this vault bay
              </h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Visit the Market or Kingdom to gather materials, brew potions, and forge equipment.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-2">
              <Link href="/market">
                <Button size="sm" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white">
                  <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
                  Visit market
                </Button>
              </Link>
              <Link href="/character">
                <Button size="sm" variant="outline" className="w-full sm:w-auto border-amber-500/40 text-amber-200">
                  <Sword className="w-3.5 h-3.5 mr-1.5" />
                  Hero equipment
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredItems.map((item) => {
              const bucket = classifyVaultCategory(item);
              const imgSrc = item.image || '/images/items/placeholder.webp';
              const sellPrice = getSellValue(item);
              const canUse =
                bucket === 'potions' ||
                item.type === 'food' ||
                item.type === 'scroll' ||
                item.canonicalId.startsWith('fish-') ||
                item.canonicalId.startsWith('food-');
              const isBusy = busyId === item.canonicalId;

              return (
                <Card
                  key={item.canonicalId}
                  className="relative overflow-hidden rounded-2xl surface-card border border-amber-800/40 hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-[0_6px_20px_rgba(245,158,11,0.12)] transition-all duration-200 group flex flex-col h-full"
                >
                  <div className="relative h-40 w-full bg-zinc-950/90 border-b border-amber-900/35 flex items-center justify-center p-4 overflow-hidden">
                    <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-zinc-950/85 border border-zinc-700/80 text-xs font-mono text-amber-200">
                      x{item.quantity ?? 1}
                    </span>
                    {item.rarity && (
                      <Badge
                        variant="outline"
                        className="absolute top-3 right-3 z-10 text-xs capitalize bg-zinc-950/85 border-amber-500/40 text-amber-200"
                      >
                        {item.rarity}
                      </Badge>
                    )}
                    <div className="relative w-28 h-28 transition-transform duration-300 group-hover:scale-105">
                      <Image
                        src={imgSrc}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.75)]"
                        unoptimized
                      />
                    </div>
                  </div>
                  <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif font-bold text-base text-amber-100 truncate">
                          {item.name}
                        </h3>
                        <span className="text-xs capitalize text-zinc-400 shrink-0">
                          {bucket}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 mt-auto">
                      {bucket === 'gear' ? (
                        <Button
                          size="sm"
                          variant="default"
                          disabled={isBusy}
                          onClick={() => router.push('/character')}
                          className="min-h-[38px] text-xs"
                        >
                          Equip
                        </Button>
                      ) : canUse ? (
                        <Button
                          size="sm"
                          variant="default"
                          disabled={isBusy}
                          onClick={() => handleUseItem(item)}
                          className="min-h-[38px] text-xs"
                        >
                          Use
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => router.push('/market')}
                          className="min-h-[38px] text-xs"
                        >
                          Trade
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => handleSellOne(item)}
                        className="min-h-[38px] text-xs"
                        title={`Sell 1x for ${sellPrice.toLocaleString()} gold`}
                      >
                        Sell ({sellPrice}g)
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
