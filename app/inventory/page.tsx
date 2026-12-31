'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { getInventory, removeFromInventory, type InventoryItem } from '@/lib/inventory-manager';
import { comprehensiveItems, getItemById, type ComprehensiveItem } from '@/app/lib/comprehensive-items';
import { KINGDOM_TILES } from '@/lib/kingdom-tiles';
import { gainGold } from '@/lib/gold-manager';
import { addToCharacterStat } from '@/lib/character-stats-service';
import { toast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';
import {
  RoyalVaultInteractiveScene,
  type VaultCategoryFilter,
} from '@/components/inventory/RoyalVaultInteractiveScene';
import { PageGuide } from '@/components/page-guide';
import { getPageGuideProps } from '@/lib/page-guides-content';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  Package,
  Search,
  ShoppingBag,
  Sword,
  Coins,
  Utensils,
  FlaskConical,
  ScrollText,
  ChevronDown,
} from 'lucide-react';

const KINGDOM_TILE_IDS = new Set<string>(
  KINGDOM_TILES.flatMap((t) => [
    t.id.toLowerCase(),
    t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    t.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
  ])
);

const EXTRA_NON_ITEM_TILE_IDS = new Set<string>([
  'crystal_cavern',
  'crystal-cavern',
  'blacksmith',
  'serene_lake',
  'serene-lake',
  'apotheca',
  'prison',
  'waterway_canal',
  'waterway-canal',
  'astral_citadel_monument',
  'astral-citadel-monument',
  'floating-island',
  'floating_island',
  'sword-in-stone',
  'sword_in_stone',
]);

const LEGACY_ITEM_ALIASES: Record<string, string> = {
  crystal: 'material-crystal',
  'essence-crystal': 'material-crystal',
  wood: 'material-logs',
  logs: 'material-logs',
  planks: 'material-planks',
  stone: 'material-stone',
  water: 'material-water',
  steel: 'material-steel',
  iron: 'material-iron',
  gold: 'material-gold',
  silver: 'material-silver',
  'draft-horse': 'horse-stelony',
  'ancient-artifact': 'artifact-chalice',
};

function isTileOrBuildingEntry(item: InventoryItem, def?: ComprehensiveItem): boolean {
  const type = String(def?.type || item.type || '').toLowerCase();
  const cat = String(def?.category || item.category || '').toLowerCase();
  if (type === 'building' || type === 'tile' || cat === 'building' || cat === 'tile') {
    return true;
  }
  const rawId = String(item.id || '').toLowerCase().trim();
  const nameSlug = String(item.name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  if (
    !def &&
    (KINGDOM_TILE_IDS.has(rawId) ||
      KINGDOM_TILE_IDS.has(nameSlug) ||
      EXTRA_NON_ITEM_TILE_IDS.has(rawId) ||
      EXTRA_NON_ITEM_TILE_IDS.has(nameSlug))
  ) {
    return true;
  }
  const desc = String(item.description || '').toLowerCase();
  if (!def && (desc.startsWith('found from kingdom tile:') || desc.startsWith('found: crystal cavern'))) {
    return true;
  }
  return false;
}

function classifyVaultCategory(item: InventoryItem): Exclude<VaultCategoryFilter, 'all'> {
  const cat = String(item.category || '').toLowerCase();
  const type = String(item.type || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  const id = String(item.id || '').toLowerCase();

  if (
    ['weapon', 'weapons', 'shield', 'shields', 'armor', 'robe', 'footwear', 'mount', 'equipment'].includes(cat) ||
    ['weapon', 'shield', 'armor', 'robe', 'footwear', 'mount'].includes(type)
  ) {
    return 'gear';
  }
  if (
    type === 'food' ||
    id.startsWith('fish-') ||
    id.startsWith('food-') ||
    id.startsWith('drink-') ||
    id === 'golden_apple' ||
    id === 'honeyed_berries' ||
    name.includes('fish') ||
    name.includes('ration') ||
    name.includes('pastry') ||
    name.includes('beef') ||
    name.includes('mead') ||
    name.includes('berries') ||
    name.includes('apple')
  ) {
    return 'food';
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
    id.startsWith('material-') ||
    id.startsWith('reagent-') ||
    id.startsWith('crystal-') ||
    id.startsWith('storage-')
  ) {
    return 'materials';
  }
  return 'relics';
}

const FILTER_LABELS: Array<{ id: VaultCategoryFilter; label: string }> = [
  { id: 'all', label: 'All items' },
  { id: 'gear', label: 'Equipment' },
  { id: 'food', label: 'Food' },
  { id: 'potions', label: 'Potions' },
  { id: 'materials', label: 'Materials' },
  { id: 'relics', label: 'Relics & scrolls' },
];

const RARITY_RANK: Record<string, number> = {
  legendary: 5,
  epic: 4,
  rare: 3,
  uncommon: 2,
  common: 1,
};

interface StackedVaultItem extends InventoryItem {
  canonicalId: string;
  sources: Array<{ id: string; quantity: number }>;
  catalogCost?: number | undefined;
}

function resolveCatalogItem(item: InventoryItem): ComprehensiveItem | undefined {
  const rawId = String(item.id || '').trim();
  const lowerId = rawId.toLowerCase().replace(/\.(webp|png|jpg|jpeg)$/i, '');
  const nameSlug = String(item.name || '')
    .toLowerCase()
    .replace(/\.(webp|png|jpg|jpeg)$/i, '')
    .replace(/\s+\+\d+$/i, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-');

  // 0. Explicit legacy alias map (e.g. "crystal" -> "material-crystal")
  const aliasTarget = LEGACY_ITEM_ALIASES[lowerId] || LEGACY_ITEM_ALIASES[nameSlug];
  if (aliasTarget) {
    const aliased = getItemById(aliasTarget);
    if (aliased) return aliased;
  }

  if (!rawId && !item.name) return undefined;

  // 1. Exact ID match
  const exact = getItemById(rawId);
  if (exact) return exact;

  // 2. Strip trailing timestamp / instance suffix
  const strippedId = lowerId.replace(/-\d{10,}(-[a-z0-9]+)?$/i, '').replace(/-\d+$/i, '');
  const byStripped = comprehensiveItems.find(
    (c) => c.id.toLowerCase() === lowerId || c.id.toLowerCase() === strippedId
  );
  if (byStripped) return byStripped;

  // 3. Match by normalized name slug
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
    if (isTileOrBuildingEntry(item, def)) continue;

    const fallbackSlug = String(item.name || item.id || 'unknown')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const canonicalId = def ? def.id : fallbackSlug;

    const existing = map.get(canonicalId);
    if (existing) {
      existing.quantity = (existing.quantity ?? 1) + qty;
      const src = existing.sources.find((s) => s.id === item.id);
      if (src) src.quantity += qty;
      else existing.sources.push({ id: item.id, quantity: qty });
    } else {
      map.set(canonicalId, {
        ...item,
        id: canonicalId,
        canonicalId,
        sources: [{ id: item.id, quantity: qty }],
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

  return Array.from(map.values());
}

export default function InventoryPage() {
  const { user } = useUser();
  const router = useRouter();
  const [items, setItems] = useState<StackedVaultItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<VaultCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'value' | 'qty' | 'rarity'>('name');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [sellTarget, setSellTarget] = useState<StackedVaultItem | null>(null);
  const [sellQty, setSellQty] = useState<number>(1);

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

  const removeStackedQuantity = async (userId: string, item: StackedVaultItem, amount: number) => {
    let remaining = amount;
    for (const src of item.sources) {
      if (remaining <= 0) break;
      const take = Math.min(remaining, src.quantity);
      if (take > 0) {
        await removeFromInventory(userId, src.id, take);
        remaining -= take;
      }
    }
  };

  const handleUseItem = async (item: StackedVaultItem) => {
    if (!user?.id || busyId) return;
    setBusyId(item.canonicalId);
    try {
      await removeStackedQuantity(user.id, item, 1);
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

  const executeSell = async (item: StackedVaultItem, qty: number) => {
    if (!user?.id || busyId || qty <= 0) return;
    const clampedQty = Math.min(qty, item.quantity ?? 1);
    const totalGold = getSellValue(item) * clampedQty;
    setBusyId(item.canonicalId);
    try {
      await removeStackedQuantity(user.id, item, clampedQty);
      await gainGold(totalGold, `vault-sell-${item.canonicalId}`, { silent: true });
      toast({
        title: `Sold ${clampedQty}x ${item.name}`,
        description: `Received +${totalGold.toLocaleString()} gold.`,
      });
      setSellTarget(null);
      window.dispatchEvent(new Event('character-stats-update'));
      window.dispatchEvent(new Event('character-inventory-update'));
      await loadVault();
    } finally {
      setBusyId(null);
    }
  };

  const handleSellClick = (item: StackedVaultItem) => {
    const qty = item.quantity ?? 1;
    if (qty <= 1) {
      executeSell(item, 1);
    } else {
      setSellTarget(item);
      setSellQty(Math.max(1, qty - 1));
    }
  };

  const duplicateGearSummary = useMemo(() => {
    let extraCount = 0;
    let totalGold = 0;
    const targets: Array<{ item: StackedVaultItem; qty: number }> = [];
    for (const item of items) {
      if (classifyVaultCategory(item) !== 'gear') continue;
      const extra = (item.quantity ?? 1) - 1;
      if (extra > 0) {
        extraCount += extra;
        totalGold += extra * getSellValue(item);
        targets.push({ item, qty: extra });
      }
    }
    return { extraCount, totalGold, targets };
  }, [items]);

  const handleSellDuplicateGear = async () => {
    if (!user?.id || busyId || duplicateGearSummary.extraCount === 0) return;
    setBusyId('__duplicates__');
    try {
      for (const { item, qty } of duplicateGearSummary.targets) {
        await removeStackedQuantity(user.id, item, qty);
      }
      await gainGold(duplicateGearSummary.totalGold, 'vault-sell-duplicates', { silent: true });
      toast({
        title: `Sold ${duplicateGearSummary.extraCount} duplicate gear`,
        description: `Kept 1 of each piece and earned +${duplicateGearSummary.totalGold.toLocaleString()} gold.`,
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
    const list = items.filter((item) => {
      if (activeFilter !== 'all' && classifyVaultCategory(item) !== activeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (item.name || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
      );
    });

    return list.sort((a, b) => {
      if (sortBy === 'value') return getSellValue(b) - getSellValue(a);
      if (sortBy === 'qty') return (b.quantity ?? 1) - (a.quantity ?? 1);
      if (sortBy === 'rarity') {
        return (RARITY_RANK[String(b.rarity || '').toLowerCase()] || 0) - (RARITY_RANK[String(a.rarity || '').toLowerCase()] || 0);
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [items, activeFilter, searchQuery, sortBy]);

  const renderFallbackIcon = (bucket: Exclude<VaultCategoryFilter, 'all'>) => {
    if (bucket === 'gear') return <Sword className="w-10 h-10 text-amber-400/60" />;
    if (bucket === 'food') return <Utensils className="w-10 h-10 text-emerald-400/60" />;
    if (bucket === 'potions') return <FlaskConical className="w-10 h-10 text-purple-400/60" />;
    if (bucket === 'relics') return <ScrollText className="w-10 h-10 text-amber-300/60" />;
    return <Package className="w-10 h-10 text-zinc-400/60" />;
  };

  return (
    <div className="min-h-screen bg-black text-white pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 tracking-tight">
            Royal vault
          </h1>
          <PageGuide {...getPageGuideProps('inventory')} />
        </div>
        <RoyalVaultInteractiveScene
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          totalItems={items.length}
        />

        {/* Filter pills + Sort + Search + Sell Duplicate Gear */}
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between surface-card border border-amber-900/35 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {FILTER_LABELS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={cn(
                    'px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors shrink-0 min-h-[38px]',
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

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            {duplicateGearSummary.extraCount > 0 && (
              <Button
                size="sm"
                variant="outline"
                disabled={busyId !== null}
                onClick={handleSellDuplicateGear}
                className="min-h-[38px] text-xs whitespace-nowrap"
                title={`Keep 1 of each gear item and sell ${duplicateGearSummary.extraCount} extras`}
              >
                <Coins className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                Sell duplicates ({duplicateGearSummary.extraCount})
              </Button>
            )}

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort vault items"
                className="w-full sm:w-auto appearance-none bg-zinc-900 border border-zinc-700 text-zinc-200 rounded-xl pl-3 pr-8 py-2 text-xs min-h-[38px] focus:border-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="name">Name (A–Z)</option>
                <option value="value">Highest value</option>
                <option value="qty">Most owned</option>
                <option value="rarity">Rarity</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-amber-400/70" />
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <Input
                type="text"
                placeholder="Search vault items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-zinc-900 border-zinc-700 focus:border-amber-500 text-white pl-9 h-[38px] text-xs"
              />
            </div>
          </div>
        </div>

        {/* Large RPG Item Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl p-10 surface-card border border-amber-900/35 text-center space-y-4">
            <Package className="w-8 h-8 text-amber-400/70 mx-auto" />
            <div className="space-y-1">
              <h2 className="font-serif font-bold text-lg text-amber-100">
                No items in this vault bay
              </h2>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Visit the Market or Kingdom to gather materials, brew potions, and forge equipment.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-2">
              <Link href="/market">
                <Button size="sm" variant="default" className="w-full sm:w-auto min-h-[40px]">
                  <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
                  Visit market
                </Button>
              </Link>
              <Link href="/character">
                <Button size="sm" variant="outline" className="w-full sm:w-auto min-h-[40px]">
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
              const imgSrc = item.image || '';
              const showFallback = !imgSrc || Boolean(brokenImages[item.canonicalId]);
              const sellPrice = getSellValue(item);
              const canUse =
                bucket === 'potions' ||
                bucket === 'food' ||
                item.type === 'scroll';
              const isBusy = busyId === item.canonicalId || busyId === '__duplicates__';

              return (
                <Card
                  key={item.canonicalId}
                  className="relative overflow-hidden rounded-2xl surface-card border border-amber-800/40 hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-[0_6px_20px_rgba(245,158,11,0.12)] transition-all duration-200 group flex flex-col h-full"
                >
                  <div className="relative h-40 w-full bg-zinc-950/90 border-b border-amber-900/35 flex items-center justify-center p-4 overflow-hidden">
                    <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-zinc-950/85 border border-zinc-700/80 text-xs font-mono text-amber-200">
                      x{(item.quantity ?? 1).toLocaleString()}
                    </span>
                    {item.rarity && (
                      <Badge
                        variant="outline"
                        className="absolute top-3 right-3 z-10 text-xs capitalize bg-zinc-950/85 border-amber-500/40 text-amber-200"
                      >
                        {item.rarity}
                      </Badge>
                    )}
                    {showFallback ? (
                      <div className="w-24 h-24 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                        {renderFallbackIcon(bucket)}
                      </div>
                    ) : (
                      <div className="relative w-28 h-28 transition-transform duration-300 group-hover:scale-105">
                        <Image
                          src={imgSrc}
                          alt={item.name}
                          fill
                          sizes="112px"
                          className="object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.75)]"
                          unoptimized
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [item.canonicalId]: true }))
                          }
                        />
                      </div>
                    )}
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
                        onClick={() => handleSellClick(item)}
                        className="min-h-[38px] text-xs"
                        title={`Sell for ${sellPrice.toLocaleString()}g each`}
                      >
                        Sell ({sellPrice.toLocaleString()}g)
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Bulk Sell Dialog */}
      <Dialog open={Boolean(sellTarget)} onOpenChange={(open) => { if (!open) setSellTarget(null); }}>
        <DialogContent className="w-[92vw] max-w-sm surface-card border-amber-500/40 text-stone-100 rounded-2xl p-5 font-serif">
          {sellTarget && (() => {
            const maxQty = sellTarget.quantity ?? 1;
            const unitPrice = getSellValue(sellTarget);
            const clamped = Math.min(maxQty, Math.max(1, sellQty));
            const total = clamped * unitPrice;
            return (
              <div className="space-y-4">
                <DialogHeader>
                  <DialogTitle className="text-lg font-serif text-amber-200">
                    Sell {sellTarget.name}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-zinc-400">
                    Owned: {maxQty.toLocaleString()} · {unitPrice.toLocaleString()}g each
                  </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: '1', val: 1 },
                    { label: '10', val: Math.min(10, maxQty) },
                    { label: 'Keep 1', val: Math.max(1, maxQty - 1) },
                    { label: 'All', val: maxQty },
                  ].map((preset) => (
                    <Button
                      key={preset.label}
                      type="button"
                      size="sm"
                      variant={clamped === preset.val ? 'default' : 'outline'}
                      onClick={() => setSellQty(preset.val)}
                      className="min-h-[38px] text-xs px-2"
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    min={1}
                    max={maxQty}
                    value={clamped}
                    onChange={(e) => setSellQty(Math.min(maxQty, Math.max(1, parseInt(e.target.value, 10) || 1)))}
                    className="bg-zinc-900 border-zinc-700 text-white text-sm font-mono w-28"
                  />
                  <div className="flex-1 text-right">
                    <div className="text-xs text-zinc-400">Total payout</div>
                    <div className="text-base font-bold font-mono text-amber-300">
                      +{total.toLocaleString()}g
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSellTarget(null)}
                    className="min-h-[42px] text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="default"
                    disabled={busyId !== null}
                    onClick={() => executeSell(sellTarget, clamped)}
                    className="min-h-[42px] text-xs"
                  >
                    Sell {clamped.toLocaleString()}
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
