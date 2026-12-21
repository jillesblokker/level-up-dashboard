export interface KingdomSynergyResult {
  id: string;
  name: string;
  goldBonusPercent: number;
  itemDropBonusPercent: number;
  summary: string;
  matchedNeighborType: string;
}

export interface TileSynergySummary {
  activeSynergies: KingdomSynergyResult[];
  totalGoldBonusPercent: number;
  totalItemDropBonusPercent: number;
  tip?: string;
}

interface SynergyRule {
  id: string;
  name: string;
  targetTypes: string[];
  neighborTypes: string[];
  goldBonusPercent: number;
  itemDropBonusPercent: number;
  summary: string;
  tip: string;
}

const ROAD_TYPES = ['crossroad', 'straightroad', 'cornerroad', 'tsplitroad'];

const SYNERGY_RULES: SynergyRule[] = [
  {
    id: 'timber-trade',
    name: 'Timber trade',
    targetTypes: ['sawmill'],
    neighborTypes: ['market-stalls', 'inn', 'windmill', 'snowy-inn'],
    goldBonusPercent: 25,
    itemDropBonusPercent: 15,
    summary: '+25% gold and +15% wood drop chance',
    tip: 'Place next to a Market, Inn, or Windmill for +25% gold and wood drops.',
  },
  {
    id: 'forge-supply',
    name: 'Forge supply',
    targetTypes: ['blacksmith', 'royal-forge'],
    neighborTypes: ['stone-quarry', 'castle', 'watchtower'],
    goldBonusPercent: 25,
    itemDropBonusPercent: 15,
    summary: '+25% gold and +15% steel/gear drop chance',
    tip: 'Place next to a Quarry, Castle, or Watchtower for +25% gold and forge drops.',
  },
  {
    id: 'sacred-spring',
    name: 'Sacred spring',
    targetTypes: ['well', 'pond', 'fountain', 'winter-fountain'],
    neighborTypes: ['zen-garden', 'temple', 'wizard', 'library', 'apotheca'],
    goldBonusPercent: 25,
    itemDropBonusPercent: 15,
    summary: '+25% gold and +15% water/crystal drop chance',
    tip: 'Place next to a Zen garden, Temple, Wizard, or Library for +25% yield.',
  },
  {
    id: 'royal-thoroughfare',
    name: 'Royal thoroughfare',
    targetTypes: ['castle', 'inn', 'snowy-inn', 'mansion', 'market-stalls', 'bakery', 'brewery', 'mayor'],
    neighborTypes: ROAD_TYPES,
    goldBonusPercent: 15,
    itemDropBonusPercent: 0,
    summary: '+15% road-connected tax gold',
    tip: 'Connect a road beside this building for +15% tax gold.',
  },
  {
    id: 'harvest-district',
    name: 'Harvest district',
    targetTypes: ['windmill', 'bakery', 'brewery', 'grocery', 'vegetables', 'foodcourt', 'harvest-barn', 'pumpkin-patch'],
    neighborTypes: ['windmill', 'harvest-barn', 'pumpkin-patch', 'well', 'bakery', 'brewery', 'grocery', 'vegetables'],
    goldBonusPercent: 20,
    itemDropBonusPercent: 10,
    summary: '+20% harvest district gold',
    tip: 'Place beside another farm, mill, or well for +20% harvest gold.',
  },
];

function normalizeTileType(tile: { type?: string } | null | undefined): string {
  return (tile?.type || '').toLowerCase().trim();
}

export function getKingdomTileSynergies(
  grid: Array<Array<{ type?: string } | null | undefined>>,
  x: number,
  y: number
): TileSynergySummary {
  const empty: TileSynergySummary = {
    activeSynergies: [],
    totalGoldBonusPercent: 0,
    totalItemDropBonusPercent: 0,
  };

  const row = grid[y];
  if (!row) return empty;
  const tile = row[x];
  const tileType = normalizeTileType(tile);
  if (!tileType || tileType === 'vacant' || tileType === 'empty') return empty;

  const neighborCoords: Array<[number, number]> = [
    [x, y - 1],
    [x, y + 1],
    [x - 1, y],
    [x + 1, y],
  ];

  const neighborTypes = neighborCoords
    .map(([nx, ny]) => normalizeTileType(grid[ny]?.[nx]))
    .filter((t) => Boolean(t) && t !== 'vacant' && t !== 'empty');

  const matchingRules = SYNERGY_RULES.filter((rule) => rule.targetTypes.includes(tileType));
  if (matchingRules.length === 0) return empty;

  const activeSynergies: KingdomSynergyResult[] = [];
  let firstInactiveTip: string | undefined;

  for (const rule of matchingRules) {
    const matched = neighborTypes.find((nType) => rule.neighborTypes.includes(nType));
    if (matched) {
      activeSynergies.push({
        id: rule.id,
        name: rule.name,
        goldBonusPercent: rule.goldBonusPercent,
        itemDropBonusPercent: rule.itemDropBonusPercent,
        summary: rule.summary,
        matchedNeighborType: matched,
      });
    } else if (!firstInactiveTip) {
      firstInactiveTip = rule.tip;
    }
  }

  // Cap combined tile synergy at +40% gold and +25% item chance to keep economy balanced
  const totalGoldBonusPercent = Math.min(
    40,
    activeSynergies.reduce((sum, s) => sum + s.goldBonusPercent, 0)
  );
  const totalItemDropBonusPercent = Math.min(
    25,
    activeSynergies.reduce((sum, s) => sum + s.itemDropBonusPercent, 0)
  );

  return {
    activeSynergies,
    totalGoldBonusPercent,
    totalItemDropBonusPercent,
    ...(firstInactiveTip ? { tip: firstInactiveTip } : {}),
  };
}

export function applySynergyGoldMultiplier(baseGold: number, goldBonusPercent: number): number {
  if (baseGold <= 0 || goldBonusPercent <= 0) return baseGold;
  return Math.round(baseGold * (1 + goldBonusPercent / 100));
}
