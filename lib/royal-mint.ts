export interface RoyalMintRelicDef {
  id: string;
  name: string;
  subtitle: string;
  maxEdition: number;
  image: string;
  dropRate: number; // e.g. 0.005 = 0.5%
  sourceLabel: string;
}

export interface RoyalMintClaim {
  serialNumber: number;
  ownerId: string;
  ownerName: string;
  claimedAt: string;
  source: 'dungeon_boss' | 'mint_draw';
}

export interface RoyalMintRelicState extends RoyalMintRelicDef {
  claimedCount: number;
  remainingCount: number;
  claims: RoyalMintClaim[];
  ownedSerialByUser: number | null;
}

/**
 * Silkroad-inspired globally serialized ultra-rare relics (only 10 in the world each).
 * Reuses existing painted artwork with CSS gold-foil & serial plate framing (0 new art assets).
 */
export const ROYAL_MINT_RELICS: RoyalMintRelicDef[] = [
  {
    id: 'mint-sun-wyrm-crest',
    name: 'Seal of the Sun crest',
    subtitle: 'Numbered sovereign emblem of the golden dragon',
    maxEdition: 10,
    image: '/images/titans/crown_golden_dragon.webp',
    dropRate: 0.005,
    sourceLabel: 'Floor 15–20 boss (0.5%) or Royal Mint',
  },
  {
    id: 'mint-astral-wyrm-sigil',
    name: 'Astral wyrm sigil',
    subtitle: 'Star-forged insignia from the deepest rift',
    maxEdition: 10,
    image: '/images/titans/astral_wyrm.webp',
    dropRate: 0.005,
    sourceLabel: 'Floor 10–20 boss (0.5%) or Royal Mint',
  },
  {
    id: 'mint-abyssal-crown',
    name: 'Abyssal sovereign pearl',
    subtitle: 'Tide-carved heirloom limited to ten holders',
    maxEdition: 10,
    image: '/images/items/materials/material-abyssal-pearl.webp',
    dropRate: 0.006,
    sourceLabel: 'Floor 15 boss (0.6%) or Royal Mint',
  },
  {
    id: 'mint-molten-wyrmscale',
    name: 'First-ember dragon scale',
    subtitle: 'Unbroken scale shed by the primordial wyrm',
    maxEdition: 10,
    image: '/images/items/materials/material-dragon-scale.webp',
    dropRate: 0.006,
    sourceLabel: 'Floor 20 boss (0.6%) or Royal Mint',
  },
  {
    id: 'mint-solar-titan-seal',
    name: 'Solar titan signet',
    subtitle: 'Radiant war-seal struck at the high forge',
    maxEdition: 10,
    image: '/images/titans/solar_sun_titan.webp',
    dropRate: 0.005,
    sourceLabel: 'Floor 10–20 boss (0.5%) or Royal Mint',
  },
  {
    id: 'mint-shadowflame-medallion',
    name: 'Shadowflame medallion',
    subtitle: 'Dark-gold proof coin of the obsidian keep',
    maxEdition: 10,
    image: '/images/titans/shadowflame_drake.webp',
    dropRate: 0.005,
    sourceLabel: 'Floor 20 boss (0.5%) or Royal Mint',
  },
];

export const ROYAL_MINT_DRAW_COST = 250_000;
export const ROYAL_MINT_DRAW_ODDS = 0.04; // 4% chance per 250k Royal Mint Seal Draw
