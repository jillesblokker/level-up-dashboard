export type CreatureType = 'Fire' | 'Water' | 'Grass' | 'Rock' | 'Ice';

export interface CreatureDef {
    id: string;
    name: string;
    type: CreatureType;
    level?: number;
    stats: {
        atk: number;
        def: number;
        spd: number;
    };
    description?: string;
    isMythic?: boolean;
    filename?: string;
    image?: string;
    hueFilter?: string;
    rarity?: string;
    cardId?: number;
    variantId?: number;
    evolutionRequirement?: {
        essenceType: 'ember_essence' | 'frost_essence' | 'tide_essence' | 'verdant_essence';
        amount: number;
        evolvesTo: string;
    };
}

export const BASE_CREATURE_DATA: Record<string, CreatureDef> = {
    // Fire
    '001': { id: '001', name: 'Flamio', type: 'Fire', stats: { atk: 12, def: 8, spd: 10 }, description: 'A fiery spirit.', evolutionRequirement: { essenceType: 'ember_essence', amount: 100, evolvesTo: '002' } },
    '002': { id: '002', name: 'Embera', type: 'Fire', stats: { atk: 15, def: 10, spd: 12 }, description: 'Burning with intensity.', evolutionRequirement: { essenceType: 'ember_essence', amount: 300, evolvesTo: '003' } },
    '003': { id: '003', name: 'Vulcana', type: 'Fire', stats: { atk: 20, def: 15, spd: 15 }, description: 'Master of volcanoes.' },

    // Water
    '004': { id: '004', name: 'Dolphio', type: 'Water', stats: { atk: 10, def: 10, spd: 12 }, description: 'Playful water guide.', evolutionRequirement: { essenceType: 'tide_essence', amount: 100, evolvesTo: '005' } },
    '005': { id: '005', name: 'Divero', type: 'Water', stats: { atk: 12, def: 12, spd: 14 }, description: 'Deep sea diver.', evolutionRequirement: { essenceType: 'tide_essence', amount: 300, evolvesTo: '006' } },
    '006': { id: '006', name: 'Flippur', type: 'Water', stats: { atk: 18, def: 18, spd: 16 }, description: 'Ocean master.' },

    // Grass
    '007': { id: '007', name: 'Leaf', type: 'Grass', stats: { atk: 8, def: 12, spd: 10 }, description: 'Small leaf spirit.', evolutionRequirement: { essenceType: 'verdant_essence', amount: 100, evolvesTo: '008' } },
    '008': { id: '008', name: 'Oaky', type: 'Grass', stats: { atk: 10, def: 15, spd: 12 }, description: 'Sturdy oak guardian.', evolutionRequirement: { essenceType: 'verdant_essence', amount: 300, evolvesTo: '009' } },
    '009': { id: '009', name: 'Seqoio', type: 'Grass', stats: { atk: 14, def: 22, spd: 14 }, description: 'Ancient giant.' },

    // Rock
    '010': { id: '010', name: 'Rockie', type: 'Rock', stats: { atk: 14, def: 14, spd: 6 }, description: 'Solid rock.', evolutionRequirement: { essenceType: 'verdant_essence', amount: 100, evolvesTo: '011' } },
    '011': { id: '011', name: 'Buldour', type: 'Rock', stats: { atk: 18, def: 18, spd: 8 }, description: 'Rolling stone.', evolutionRequirement: { essenceType: 'verdant_essence', amount: 300, evolvesTo: '012' } },
    '012': { id: '012', name: 'Montano', type: 'Rock', stats: { atk: 24, def: 24, spd: 10 }, description: 'Mountain peak.' },

    // Ice
    '013': { id: '013', name: 'IceCube', type: 'Ice', stats: { atk: 12, def: 8, spd: 14 }, description: 'Cold and sharp.', evolutionRequirement: { essenceType: 'frost_essence', amount: 100, evolvesTo: '014' } },
    '014': { id: '014', name: 'Iciclo', type: 'Ice', stats: { atk: 15, def: 10, spd: 16 }, description: 'Piercing cold.', evolutionRequirement: { essenceType: 'frost_essence', amount: 300, evolvesTo: '015' } },
    '015': { id: '015', name: 'Glacior', type: 'Ice', stats: { atk: 22, def: 15, spd: 20 }, description: 'Frozen wasteland ruler.' },
};

export const MYTHIC_CREATURE_DATA: Record<string, CreatureDef> = {
    'mythic-1': { id: 'mythic-1', name: 'Minotaur', type: 'Grass', isMythic: true, filename: 'Mythic1red.png', cardId: 1, stats: { atk: 22, def: 20, spd: 14 }, description: 'Ancient horned guardian of the labyrinth.' },
    'mythic-2': { id: 'mythic-2', name: 'Cyclops', type: 'Rock', isMythic: true, filename: 'Mythic2red.png', cardId: 2, stats: { atk: 24, def: 22, spd: 10 }, description: 'One-eyed behemoth forged from volcanic stone.' },
    'mythic-3': { id: 'mythic-3', name: 'Gryphon', type: 'Grass', isMythic: true, filename: 'Mythic3red.png', cardId: 3, stats: { atk: 20, def: 18, spd: 22 }, description: 'Feathered apex predator of mountain crests.' },
    'mythic-4': { id: 'mythic-4', name: 'Kraken', type: 'Water', isMythic: true, filename: 'Mythic4red.png', cardId: 4, stats: { atk: 26, def: 24, spd: 14 }, description: 'Terrifying sea beast from oceanic abysses.' },
    'mythic-5': { id: 'mythic-5', name: 'Wyvern', type: 'Fire', isMythic: true, filename: 'Mythic5red.png', cardId: 5, stats: { atk: 25, def: 18, spd: 20 }, description: 'Winged dragon breathing scorching infernos.' },
    'mythic-6': { id: 'mythic-6', name: 'Chimera', type: 'Rock', isMythic: true, filename: 'Mythic6red.png', cardId: 6, stats: { atk: 24, def: 20, spd: 16 }, description: 'Triple-headed mythic beast of ancient legend.' },
    'mythic-7': { id: 'mythic-7', name: 'Behemoth', type: 'Water', isMythic: true, filename: 'Mythic7red.png', cardId: 7, stats: { atk: 28, def: 26, spd: 12 }, description: 'Colossal land-shaking leviathan.' },
    'mythic-8': { id: 'mythic-8', name: 'Hydra', type: 'Fire', isMythic: true, filename: 'Mythic8red.png', cardId: 8, stats: { atk: 27, def: 22, spd: 18 }, description: 'Nine-headed serpent with dragonfire blood.' },
    'mythic-9': { id: 'mythic-9', name: 'Phoenix', type: 'Fire', isMythic: true, filename: 'Mythic9red.png', cardId: 9, stats: { atk: 30, def: 20, spd: 26 }, description: 'Immortal bird of pure incandescent flames.' },
    'mythic-10': { id: 'mythic-10', name: 'Leviathan', type: 'Water', isMythic: true, filename: 'Mythic10red.png', cardId: 10, stats: { atk: 30, def: 28, spd: 22 }, description: 'Abyssal sovereign of deep ocean abysses.' },
};

export const MYTHIC_CREATURE_IDS = Object.keys(MYTHIC_CREATURE_DATA);

export const DUNGEON_ENEMY_DATA: Record<string, CreatureDef> = {
    'enemy-goblin-sapper': {
        id: 'enemy-goblin-sapper',
        name: 'Goblin sapper',
        type: 'Fire',
        image: '/images/Monsters/GoblinSapper.webp',
        stats: { atk: 16, def: 10, spd: 15 },
        description: 'A sneaky tunnel alchemist lobbing unstable ember bombs.'
    },
    'enemy-stone-golem': {
        id: 'enemy-stone-golem',
        name: 'Stone golem',
        type: 'Rock',
        image: '/images/Monsters/StoneGolem.webp',
        stats: { atk: 18, def: 22, spd: 7 },
        description: 'A rune-carved granite sentinel guarding the lower vaults.'
    },
    'enemy-shadow-wraith': {
        id: 'enemy-shadow-wraith',
        name: 'Shadow wraith',
        type: 'Ice',
        image: '/images/Monsters/ShadowWraith.webp',
        stats: { atk: 20, def: 12, spd: 18 },
        description: 'A hooded dungeon spectre carrying a chill rune lantern.'
    },
    'enemy-frost-drake': {
        id: 'enemy-frost-drake',
        name: 'Frost drake',
        type: 'Ice',
        image: '/images/Monsters/FrostDrake.webp',
        stats: { atk: 22, def: 15, spd: 16 },
        description: 'A crystalline-horned drake breathing sub-zero gusts.'
    },
    'enemy-ember-sapper': {
        id: 'enemy-ember-sapper',
        name: 'Ember sapper',
        type: 'Fire',
        image: '/images/Monsters/GoblinSapper.webp',
        hueFilter: 'hue-rotate(-18deg) saturate(1.25)',
        stats: { atk: 20, def: 12, spd: 17 },
        description: 'A veteran pyromancer sapper armed with molten charges.'
    },
    'enemy-moss-golem': {
        id: 'enemy-moss-golem',
        name: 'Mossback golem',
        type: 'Grass',
        image: '/images/Monsters/StoneGolem.webp',
        hueFilter: 'hue-rotate(65deg) saturate(1.15)',
        stats: { atk: 20, def: 24, spd: 8 },
        description: 'An overgrown ruin guardian bound with deeproot vines.'
    },
    'enemy-tide-wraith': {
        id: 'enemy-tide-wraith',
        name: 'Tidebound wraith',
        type: 'Water',
        image: '/images/Monsters/ShadowWraith.webp',
        hueFilter: 'hue-rotate(-65deg) saturate(1.2)',
        stats: { atk: 22, def: 14, spd: 19 },
        description: 'A sunken crypt phantom wreathed in abyssal mist.'
    },
    'enemy-glacier-drake': {
        id: 'enemy-glacier-drake',
        name: 'Glacier drake',
        type: 'Water',
        image: '/images/Monsters/FrostDrake.webp',
        hueFilter: 'hue-rotate(25deg) saturate(1.2)',
        stats: { atk: 24, def: 18, spd: 17 },
        description: 'A deep-cavern drake armored in frozen tidal scales.'
    },
    'boss-floor-5': {
        id: 'boss-floor-5',
        name: 'Mossback warden',
        type: 'Grass',
        isMythic: true,
        image: '/images/titans/verdant_chimera.webp',
        stats: { atk: 24, def: 22, spd: 14 },
        description: 'Keep boss of floor 5, guardian of the deeproot vaults.'
    },
    'boss-floor-10': {
        id: 'boss-floor-10',
        name: 'Frostspire sentinel',
        type: 'Ice',
        isMythic: true,
        image: '/images/titans/glacial_colossus.webp',
        stats: { atk: 27, def: 25, spd: 16 },
        description: 'Keep boss of floor 10, forged from glacial starlight.'
    },
    'boss-floor-15': {
        id: 'boss-floor-15',
        name: 'Abyssal leviathan',
        type: 'Water',
        isMythic: true,
        image: '/images/titans/abyssal_leviathan.webp',
        stats: { atk: 30, def: 27, spd: 18 },
        description: 'Keep boss of floor 15, sovereign of the flooded depths.'
    },
    'boss-floor-20': {
        id: 'boss-floor-20',
        name: 'Obsidian wyrmlord',
        type: 'Fire',
        isMythic: true,
        image: '/images/titans/shadowflame_drake.webp',
        stats: { atk: 34, def: 30, spd: 22 },
        description: 'Keep boss of floor 20, ancient tyrant of the ember keep.'
    },
};

export const DUNGEON_BASE_ENEMY_IDS = [
    'enemy-goblin-sapper',
    'enemy-stone-golem',
    'enemy-shadow-wraith',
    'enemy-frost-drake',
];

export const DUNGEON_ELITE_ENEMY_IDS = [
    'enemy-ember-sapper',
    'enemy-moss-golem',
    'enemy-tide-wraith',
    'enemy-glacier-drake',
];

export const DUNGEON_BOSS_BY_TIER: Record<number, string> = {
    1: 'boss-floor-5',
    2: 'boss-floor-10',
    3: 'boss-floor-15',
    4: 'boss-floor-20',
};

export const CREATURE_DATA: Record<string, CreatureDef> = new Proxy({ ...BASE_CREATURE_DATA, ...MYTHIC_CREATURE_DATA, ...DUNGEON_ENEMY_DATA }, {
    get: (target, prop: string) => {
        if (target[prop]) return target[prop];
        if (typeof prop === 'string' && prop.startsWith('mythic-')) {
            const parts = prop.split('-');
            const cardId = parseInt(parts[1] || '1', 10);
            const variantId = parseInt(parts[2] || '0', 10);
            const colors = ['red', 'green', 'blue', 'white', 'black'];
            const colorName = colors[variantId] || 'red';
            const base = MYTHIC_CREATURE_DATA[`mythic-${cardId}`] || MYTHIC_CREATURE_DATA['mythic-1']!;
            const colorTitle = colorName.charAt(0).toUpperCase() + colorName.slice(1);
            return {
                ...base,
                id: prop,
                name: `${colorTitle} ${base.name.toLowerCase()}`,
                filename: `Mythic${cardId}${colorName}.png`,
                cardId,
                variantId,
                isMythic: true
            };
        }
        return target[prop];
    }
});

export const CREATURE_IDS = Object.keys(BASE_CREATURE_DATA);

export interface HabitCombatBuffs {
  atkBonusPercent: number; // From Might habits (+5% per habit, max 25%)
  defBonusPercent: number; // From Knowledge habits (+5% per habit, max 25%)
  hpBonusPercent: number;  // From Vitality habits (+5% per habit, max 25%)
  regenPerTurn: number;    // From Wellness habits (+4 HP per turn)
}

export function calculateHabitCombatBuffs(completedCategories: string[]): HabitCombatBuffs {
  const counts: Record<string, number> = {};
  completedCategories.forEach(cat => {
    const slug = (cat || 'might').toLowerCase();
    counts[slug] = (counts[slug] || 0) + 1;
  });

  return {
    atkBonusPercent: Math.min(25, (counts['might'] || 0) * 5),
    defBonusPercent: Math.min(25, (counts['knowledge'] || 0) * 5),
    hpBonusPercent: Math.min(25, (counts['vitality'] || 0) * 5),
    regenPerTurn: Math.min(20, (counts['wellness'] || 0) * 4),
  };
}

export function getMatchupMultiplier(attacker: CreatureType, defender: CreatureType): number {
    if (attacker === defender) return 1;

    switch (attacker) {
        case 'Fire':
            if (['Grass', 'Ice'].includes(defender)) return 2;
            if (['Water', 'Rock'].includes(defender)) return 0.5;
            return 1;
        case 'Water':
            if (['Fire', 'Rock'].includes(defender)) return 2;
            if (['Grass'].includes(defender)) return 0.5;
            return 1;
        case 'Grass':
            if (['Water', 'Rock'].includes(defender)) return 2;
            if (['Fire', 'Ice'].includes(defender)) return 0.5;
            return 1;
        case 'Rock':
            if (['Fire', 'Ice'].includes(defender)) return 2;
            if (['Water', 'Grass', 'Rock'].includes(defender)) return 0.5;
            return 1;
        case 'Ice':
            if (['Grass'].includes(defender)) return 2;
            if (['Fire', 'Rock'].includes(defender)) return 0.5;
            return 1;
        default:
            return 1;
    }
}

export function getTypeEmoji(type: CreatureType): string {
    switch (type) {
        case 'Fire': return '🔥';
        case 'Water': return '💧';
        case 'Grass': return '🍃';
        case 'Rock': return '🪨';
        case 'Ice': return '❄️';
        default: return '❓';
    }
}

// Colors for UI
export function getTypeColor(type: CreatureType): string {
    switch (type) {
        case 'Fire': return 'text-orange-500 border-orange-500 bg-orange-950/30';
        case 'Water': return 'text-blue-500 border-blue-500 bg-blue-950/30';
        case 'Grass': return 'text-green-500 border-green-500 bg-green-950/30';
        case 'Rock': return 'text-zinc-500 border-zinc-500 bg-zinc-950/30';
        case 'Ice': return 'text-cyan-400 border-cyan-400 bg-cyan-950/30';
        default: return 'text-zinc-500 border-zinc-500 bg-zinc-950/30';
    }
}

// Map habit categories to creature elements
export function getHabitElementMapping(category: string): CreatureType {
    switch (category.toLowerCase()) {
        case 'might':
        case 'vitality':
            return 'Fire';
        case 'wellness':
        case 'exploration':
            return 'Water';
        case 'castle':
        case 'honor':
            return 'Rock';
        case 'knowledge':
            return 'Ice';
        case 'craft':
            return 'Grass';
        default:
            return 'Rock'; // fallback
    }
}

export interface BossTelegraph {
    name: string;
    multiplier: number;
    type: 'heavy' | 'elemental' | 'guard';
    warningText: string;
}

export function getEnemyTelegraphAction(turnCount: number, enemyType: CreatureType): BossTelegraph {
    const cycle = turnCount % 3;
    if (cycle === 1) {
        return {
            name: `${enemyType} Blast`,
            multiplier: 1.5,
            type: 'elemental',
            warningText: `⚠️ Preparing ${enemyType} Surge (1.5x Dmg)! Use Counter Guard or swap fighter!`
        };
    } else if (cycle === 2) {
        return {
            name: 'Titan Slam',
            multiplier: 1.8,
            type: 'heavy',
            warningText: `💥 Winding up Titan Slam (1.8x Physical Dmg)! Mitigate with Counter Guard!`
        };
    } else {
        return {
            name: 'Standard Strike',
            multiplier: 1.0,
            type: 'guard',
            warningText: `⚔️ Preparing Basic Strike (1.0x Dmg).`
        };
    }
}

export function getElementalComboBuff(activeType: CreatureType, benchTypes: CreatureType[]): { name: string; bonusDmg: number; description: string } | null {
    if (activeType === 'Fire' && benchTypes.includes('Grass')) {
        return { name: '🔥🍃 Wildfire Combo', bonusDmg: 0.25, description: '+25% Burn Damage' };
    }
    if (activeType === 'Water' && benchTypes.includes('Ice')) {
        return { name: '💧❄️ Deep Freeze Combo', bonusDmg: 0.30, description: '+30% Frost Damage & Armor Piercing' };
    }
    if (activeType === 'Rock' && benchTypes.includes('Fire')) {
        return { name: '🪨🔥 Magma Smash Combo', bonusDmg: 0.25, description: '+25% Crushing Damage' };
    }
    if (activeType === 'Grass' && benchTypes.includes('Water')) {
        return { name: '🍃💧 Overgrowth Combo', bonusDmg: 0.20, description: '+20% Synergy & +5 HP Surge' };
    }
    return null;
}

export interface SignatureMove {
    name: string;
    emoji: string;
    multiplier: number;
    unlockedAtLevel: number;
    description: string;
}

export function getSignatureMoveForLevel(type: CreatureType, level: number = 1, creatureName?: string): SignatureMove {
    const nameLower = (creatureName || '').toLowerCase();

    // Mythic Specific Moves
    if (nameLower.includes('minotaur')) {
        return { name: 'Earthshaker Stampede', emoji: '🦬🍃', multiplier: Math.min(3.2, 1.8 + level * 0.03), unlockedAtLevel: 1, description: 'Tramples target with labyrinth fury.' };
    }
    if (nameLower.includes('cyclops')) {
        return { name: 'Monocular Cataclysm', emoji: '👁️🪨', multiplier: Math.min(3.2, 1.8 + level * 0.03), unlockedAtLevel: 1, description: 'Fires concentrated volcanic stone beam.' };
    }
    if (nameLower.includes('gryphon')) {
        return { name: 'Tempest Wing Strike', emoji: '🦅🍃', multiplier: Math.min(3.2, 1.8 + level * 0.03), unlockedAtLevel: 1, description: 'Slashes with mountain gale talons.' };
    }
    if (nameLower.includes('kraken')) {
        return { name: 'Abyssal Maelstrom Crush', emoji: '🦑💧', multiplier: Math.min(3.2, 2.0 + level * 0.03), unlockedAtLevel: 1, description: 'Crushes target in oceanic whirlpool.' };
    }
    if (nameLower.includes('wyvern')) {
        return { name: 'Dragonfire Sweep', emoji: '🐉🔥', multiplier: Math.min(3.2, 2.0 + level * 0.03), unlockedAtLevel: 1, description: 'Rains scorching inferno from above.' };
    }
    if (nameLower.includes('chimera')) {
        return { name: 'Tri-Element Calamity', emoji: '🦁🔥', multiplier: Math.min(3.2, 2.0 + level * 0.03), unlockedAtLevel: 1, description: 'Triple-element ancestral blast.' };
    }
    if (nameLower.includes('behemoth')) {
        return { name: 'Tectonic Tidal Crush', emoji: '🦣💧', multiplier: Math.min(3.2, 2.1 + level * 0.03), unlockedAtLevel: 1, description: 'Colossal shockwave shaking earth and sea.' };
    }
    if (nameLower.includes('hydra')) {
        return { name: 'Nine-Headed Inferno', emoji: '🐍🔥', multiplier: Math.min(3.2, 2.2 + level * 0.03), unlockedAtLevel: 1, description: 'Volley of dragonfire venom bursts.' };
    }
    if (nameLower.includes('phoenix')) {
        return { name: 'Solar Rebirth Pyre', emoji: '✨🔥', multiplier: Math.min(3.2, 2.4 + level * 0.03), unlockedAtLevel: 1, description: 'Celestial burst of incandescent flame.' };
    }
    if (nameLower.includes('leviathan')) {
        return { name: 'Oceanic Extinction Wave', emoji: '🌊⚡', multiplier: Math.min(3.2, 2.5 + level * 0.03), unlockedAtLevel: 1, description: 'Summons abyssal tidal obliteration.' };
    }

    if (level >= 100) {
        switch (type) {
            case 'Fire': return { name: 'God-King Pyre', emoji: '🔱🔥', multiplier: 3.2, unlockedAtLevel: 100, description: 'Unleashes divine cataclysmic fire.' };
            case 'Water': return { name: 'Oceanic Overlord Strike', emoji: '🔱💧', multiplier: 3.2, unlockedAtLevel: 100, description: 'Summons tidal obliteration.' };
            case 'Grass': return { name: 'Primordial Gaia Wrath', emoji: '🔱🍃', multiplier: 3.2, unlockedAtLevel: 100, description: 'Crushes with primordial nature energy.' };
            case 'Rock': return { name: 'Titan Core Rupture', emoji: '🔱🪨', multiplier: 3.2, unlockedAtLevel: 100, description: 'Shatters tectonic core for heavy damage.' };
            case 'Ice': return { name: 'Ragnarok Frost Realm', emoji: '🔱❄️', multiplier: 3.2, unlockedAtLevel: 100, description: 'Freezes spacetime into absolute zero.' };
        }
    }
    if (level >= 50) {
        switch (type) {
            case 'Fire': return { name: 'Solar Flare Nova', emoji: '☀️', multiplier: 2.5, unlockedAtLevel: 50, description: 'Blasts enemy with concentrated solar beam.' };
            case 'Water': return { name: 'Leviathan Torrent', emoji: '🐋', multiplier: 2.5, unlockedAtLevel: 50, description: 'Crushes target in abyssal whirlpool.' };
            case 'Grass': return { name: 'Yggdrasil Bloom', emoji: '🌺', multiplier: 2.5, unlockedAtLevel: 50, description: 'Bursts with world-tree essence.' };
            case 'Rock': return { name: 'Adamantine Rupture', emoji: '💎', multiplier: 2.5, unlockedAtLevel: 50, description: 'Pierces through all defenses.' };
            case 'Ice': return { name: 'Absolute Zero Shatter', emoji: '🌌', multiplier: 2.5, unlockedAtLevel: 50, description: 'Deep freezes target armor.' };
        }
    }
    if (level >= 30) {
        switch (type) {
            case 'Fire': return { name: 'Inferno Cataclysm', emoji: '☄️', multiplier: 2.0, unlockedAtLevel: 30, description: 'Rain of molten meteors.' };
            case 'Water': return { name: 'Abyssal Maelstrom', emoji: '🌀', multiplier: 2.0, unlockedAtLevel: 30, description: 'Vortex of deep sea currents.' };
            case 'Grass': return { name: 'Ancient Timber Smash', emoji: '🌲', multiplier: 2.0, unlockedAtLevel: 30, description: 'Crushes with ancient trunk strikes.' };
            case 'Rock': return { name: 'Tectonic Avalanche', emoji: '🌋', multiplier: 2.0, unlockedAtLevel: 30, description: 'Quake that causes rockslides.' };
            case 'Ice': return { name: 'Glacial Avalanche', emoji: '🌨️', multiplier: 2.0, unlockedAtLevel: 30, description: 'Piercing ice spears.' };
        }
    }
    if (level >= 20) {
        switch (type) {
            case 'Fire': return { name: 'Ember Blast', emoji: '🌋', multiplier: 1.6, unlockedAtLevel: 20, description: 'Explosive ember wave.' };
            case 'Water': return { name: 'Tidal Surge', emoji: '🌊', multiplier: 1.6, unlockedAtLevel: 20, description: 'Crashing tidal wave.' };
            case 'Grass': return { name: 'Thorn Barrage', emoji: '🌿', multiplier: 1.6, unlockedAtLevel: 20, description: 'Volley of razor thorns.' };
            case 'Rock': return { name: 'Seismic Fracture', emoji: '⛰️', multiplier: 1.6, unlockedAtLevel: 20, description: 'Ground splitting shockwave.' };
            case 'Ice': return { name: 'Blizzard Nova', emoji: '🧊', multiplier: 1.6, unlockedAtLevel: 20, description: 'Swirling freezing blizzard.' };
        }
    }
    if (level >= 10) {
        switch (type) {
            case 'Fire': return { name: 'Flame Lash', emoji: '🔥', multiplier: 1.3, unlockedAtLevel: 10, description: 'Whip of scorching flames.' };
            case 'Water': return { name: 'Aqua Spike', emoji: '💧', multiplier: 1.3, unlockedAtLevel: 10, description: 'Pressurized water needle.' };
            case 'Grass': return { name: 'Vine Whip', emoji: '🍃', multiplier: 1.3, unlockedAtLevel: 10, description: 'Swift whip attack.' };
            case 'Rock': return { name: 'Boulderdash', emoji: '🪨', multiplier: 1.3, unlockedAtLevel: 10, description: 'Heavy rolling stone impact.' };
            case 'Ice': return { name: 'Frost Shard', emoji: '❄️', multiplier: 1.3, unlockedAtLevel: 10, description: 'Sharp icicle burst.' };
        }
    }

    // Default Level 1-9 Move
    switch (type) {
        case 'Fire': return { name: 'Spark Touch', emoji: '🔥', multiplier: 1.1, unlockedAtLevel: 1, description: 'Basic fire ember strike.' };
        case 'Water': return { name: 'Splash Impact', emoji: '💧', multiplier: 1.1, unlockedAtLevel: 1, description: 'Basic water burst.' };
        case 'Grass': return { name: 'Leaf Flick', emoji: '🍃', multiplier: 1.1, unlockedAtLevel: 1, description: 'Basic leaf strike.' };
        case 'Rock': return { name: 'Pebble Toss', emoji: '🪨', multiplier: 1.1, unlockedAtLevel: 1, description: 'Basic rock throwing.' };
        case 'Ice': return { name: 'Chilling Gust', emoji: '❄️', multiplier: 1.1, unlockedAtLevel: 1, description: 'Basic cold gust.' };
    }
}

export function calculateSmartEnemyAction(
    enemyLevel: number,
    enemyType: CreatureType,
    playerHp: number,
    playerMaxHp: number,
    turnCount: number,
    playerElement: CreatureType
): { actionType: 'strike' | 'elemental' | 'signature' | 'guard'; moveName: string; multiplier: number } {
    const signatureMove = getSignatureMoveForLevel(enemyType, enemyLevel);
    const matchup = getMatchupMultiplier(enemyType, playerElement);

    // 1. Low Level AI (Levels 1 - 15): Simple & predictable
    if (enemyLevel < 16) {
        if (turnCount % 3 === 0 && enemyLevel >= 10) {
            return { actionType: 'signature', moveName: signatureMove.name, multiplier: signatureMove.multiplier };
        }
        if (Math.random() < 0.25) {
            return { actionType: 'elemental', moveName: `${enemyType} Blast`, multiplier: 1.4 };
        }
        return { actionType: 'strike', moveName: 'Heavy Strike', multiplier: 1.0 };
    }

    // 2. Mid Level AI (Levels 16 - 49): Tactical awareness
    if (enemyLevel < 50) {
        if (turnCount % 2 === 0) {
            return { actionType: 'signature', moveName: signatureMove.name, multiplier: signatureMove.multiplier };
        }
        const playerAdvantage = getMatchupMultiplier(playerElement, enemyType) > 1;
        if (playerAdvantage && Math.random() < 0.4) {
            return { actionType: 'guard', moveName: 'Counter Guard Stance', multiplier: 0.8 };
        }
        if (matchup > 1) {
            return { actionType: 'elemental', moveName: `Super Effective ${enemyType} Burst`, multiplier: 1.8 };
        }
        return { actionType: 'strike', moveName: 'Heavy Strike', multiplier: 1.2 };
    }

    // 3. High Level & Boss AI (Levels 50 - 100+): Master Class
    const playerLowHp = (playerHp / playerMaxHp) < 0.35;
    if (playerLowHp) {
        return { actionType: 'signature', moveName: `🔥 EXECUTION: ${signatureMove.name}`, multiplier: signatureMove.multiplier * 1.2 };
    }

    if (turnCount % 2 === 1) {
        return { actionType: 'signature', moveName: signatureMove.name, multiplier: signatureMove.multiplier };
    }

    const playerAdvantage = getMatchupMultiplier(playerElement, enemyType) > 1;
    if (playerAdvantage && Math.random() < 0.6) {
        return { actionType: 'guard', moveName: '🛡️ Master Counter Guard', multiplier: 0.6 };
    }

    return { actionType: 'elemental', moveName: `🌌 Master ${enemyType} Surge`, multiplier: 2.0 };
}

export interface DungeonBounty {
    id: string;
    title: string;
    targetType: CreatureType;
    requiredKills: number;
    rewardGems: number;
    rewardGold: number;
    description: string;
}

export interface MonsterStatusState {
    burnTurns: number;
    sleepTurns: number;
    confusionTurns: number;
    soakTurns?: number;
    chillTurns?: number;
    leechTurns?: number;
    statusImmuneTurns?: number;
    bossShieldHits?: number;
    bossPhase2?: boolean;
}

export type DungeonTierId = 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4';

export interface DungeonTier {
    id: DungeonTierId;
    name: string;
    subtitle: string;
    recommendedMinLevel: number;
    recommendedMaxLevel: number;
    targetLevel: number;
    enemyStatScale: number;
    rewardMultiplier: number;
    lootHighlight: string;
    badgeColor: string;
}

export const DUNGEON_TIERS: DungeonTier[] = [
    {
        id: 'tier-1',
        name: 'Sunlit cellars',
        subtitle: 'Recommended squad Lv. 1–10',
        recommendedMinLevel: 1,
        recommendedMaxLevel: 10,
        targetLevel: 5,
        enemyStatScale: 1.0,
        rewardMultiplier: 1.0,
        lootHighlight: 'Common reagents & starter gold',
        badgeColor: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/40',
    },
    {
        id: 'tier-2',
        name: 'Iron catacombs',
        subtitle: 'Recommended squad Lv. 10–25',
        recommendedMinLevel: 10,
        recommendedMaxLevel: 25,
        targetLevel: 18,
        enemyStatScale: 1.45,
        rewardMultiplier: 1.8,
        lootHighlight: '1.8× gold/XP · Rare essences',
        badgeColor: 'text-sky-300 border-sky-500/40 bg-sky-950/40',
    },
    {
        id: 'tier-3',
        name: 'Obsidian depths',
        subtitle: 'Recommended squad Lv. 25–50',
        recommendedMinLevel: 25,
        recommendedMaxLevel: 50,
        targetLevel: 36,
        enemyStatScale: 2.1,
        rewardMultiplier: 3.0,
        lootHighlight: '3.0× gold/XP · Boss shields & scrolls',
        badgeColor: 'text-amber-300 border-amber-500/40 bg-amber-950/40',
    },
    {
        id: 'tier-4',
        name: 'Astral abyss',
        subtitle: 'Recommended squad Lv. 50–100',
        recommendedMinLevel: 50,
        recommendedMaxLevel: 100,
        targetLevel: 68,
        enemyStatScale: 3.0,
        rewardMultiplier: 4.5,
        lootHighlight: '4.5× gold/XP · Mythic essences & blueprints',
        badgeColor: 'text-purple-300 border-purple-500/40 bg-purple-950/40',
    },
];

export function getDungeonTier(tierId?: DungeonTierId | string | null): DungeonTier {
    return DUNGEON_TIERS.find((t) => t.id === tierId) || DUNGEON_TIERS[0]!;
}

/**
 * Scales a player's trained fighter stats cleanly from base stats + level.
 * Training fighters gives real, noticeable power (+4% ATK/DEF/SPD and +6 HP per level).
 */
export function getScaledFighterStats(creature: CreatureDef): {
    atk: number;
    def: number;
    spd: number;
    maxHp: number;
    level: number;
} {
    const level = Math.max(1, Math.min(100, creature.level || 1));
    const statScale = 1 + (level - 1) * 0.04;
    const atk = Math.round((creature.stats?.atk || 10) * statScale);
    const def = Math.round((creature.stats?.def || 10) * statScale);
    const spd = Math.round((creature.stats?.spd || 10) * statScale);
    const maxHp = 50 + Math.floor(def * 2.5) + (level - 1) * 6;
    return { atk, def, spd, maxHp, level };
}

/**
 * Scales an enemy using Tier target level (75%) + gentle soft-band toward squad avg level (25%)
 * so leveling up always makes your squad noticeably stronger while higher tiers stay challenging & lucrative.
 */
export function calculateScaledEnemyStats(
    enemyDef: CreatureDef,
    tierId: DungeonTierId,
    roomNumber: number,
    squadAvgLevel: number,
    isBoss: boolean
): {
    effectiveLevel: number;
    atk: number;
    def: number;
    spd: number;
    maxHp: number;
    isUnderdog: boolean;
    rewardMultiplier: number;
} {
    const tier = getDungeonTier(tierId);
    const safeSquadLv = Math.max(1, squadAvgLevel);
    const effectiveLevel = Math.max(
        1,
        Math.round(tier.targetLevel * 0.75 + safeSquadLv * 0.25) + (Math.max(1, roomNumber) - 1) * 2
    );
    const levelFactor = 1 + (effectiveLevel - 1) * 0.032;
    const roomFactor = 1 + (Math.max(1, roomNumber) - 1) * 0.12;
    const bossHpMult = isBoss ? 1.55 : 1.0;
    const bossStatMult = isBoss ? 1.18 : 1.0;

    const atk = Math.round((enemyDef.stats?.atk || 12) * tier.enemyStatScale * Math.min(2.6, levelFactor * 0.65 + 0.35) * bossStatMult);
    const def = Math.round((enemyDef.stats?.def || 10) * tier.enemyStatScale * Math.min(2.4, levelFactor * 0.55 + 0.45) * bossStatMult);
    const spd = Math.round((enemyDef.stats?.spd || 10) * (1 + (tier.enemyStatScale - 1) * 0.35));
    const maxHp = Math.round((42 + roomNumber * 18) * tier.enemyStatScale * roomFactor * bossHpMult * (1 + (effectiveLevel - 1) * 0.025));

    const isUnderdog = safeSquadLv < tier.recommendedMinLevel;
    const rewardMultiplier = Number((tier.rewardMultiplier * (isUnderdog ? 1.35 : 1.0)).toFixed(2));

    return {
        effectiveLevel,
        atk,
        def,
        spd,
        maxHp,
        isUnderdog,
        rewardMultiplier,
    };
}

export interface ElementalSkillDef {
    name: string;
    emoji: string;
    multiplier: number;
    defIgnore: number;
    effect: 'burn' | 'soak' | 'chill' | 'fortify' | 'leech';
    shortDesc: string;
}

export function getElementalSkill(type: CreatureType): ElementalSkillDef {
    switch (type) {
        case 'Fire':
            return { name: 'Ember burst', emoji: '🔥', multiplier: 1.45, defIgnore: 0.2, effect: 'burn', shortDesc: '1.45x + Burn DoT' };
        case 'Water':
            return { name: 'Tidal soak', emoji: '🌊', multiplier: 1.3, defIgnore: 0.2, effect: 'soak', shortDesc: '1.3x + Soak (-25% enemy ATK)' };
        case 'Ice':
            return { name: 'Glacial shard', emoji: '❄️', multiplier: 1.35, defIgnore: 0.4, effect: 'chill', shortDesc: '1.35x armor pierce + Chill' };
        case 'Rock':
            return { name: 'Earth bastion', emoji: '🪨', multiplier: 1.25, defIgnore: 0.15, effect: 'fortify', shortDesc: '1.25x + Shield barrier' };
        case 'Grass':
            return { name: 'Briar leech', emoji: '🍃', multiplier: 1.25, defIgnore: 0.15, effect: 'leech', shortDesc: '1.25x + HP drain & Thorns' };
        default:
            return { name: 'Arc strike', emoji: '✨', multiplier: 1.3, defIgnore: 0.2, effect: 'burn', shortDesc: '1.3x elemental dmg' };
    }
}

export interface CreaturePassive {
    name: string;
    description: string;
    id: 'phoenix_rebirth' | 'stone_bulwark' | 'gale_ambush' | 'abyssal_pressure' | 'wildfire_fang' | 'frost_precision' | 'grove_vitality';
}

export function getCreaturePassive(creature: Pick<CreatureDef, 'name' | 'type' | 'isMythic'>): CreaturePassive {
    const n = (creature.name || '').toLowerCase();
    if (n.includes('phoenix')) {
        return { id: 'phoenix_rebirth', name: 'Ashen rebirth', description: 'Revives once per run at 30% HP.' };
    }
    if (n.includes('gryphon')) {
        return { id: 'gale_ambush', name: 'Tempest ambush', description: '+25% damage on Tag-In swap turns.' };
    }
    if (n.includes('buldour') || n.includes('montano') || n.includes('cyclops') || creature.type === 'Rock') {
        return { id: 'stone_bulwark', name: 'Stone bulwark', description: 'Takes 25% less damage from heavy telegraphs.' };
    }
    if (creature.type === 'Water') {
        return { id: 'abyssal_pressure', name: 'Tidal poise', description: 'Restores +6% HP when landing an elemental skill.' };
    }
    if (creature.type === 'Fire') {
        return { id: 'wildfire_fang', name: 'Scorch fury', description: '+20% damage against burning enemies.' };
    }
    if (creature.type === 'Ice') {
        return { id: 'frost_precision', name: 'Glacial edge', description: '+15% crit chance against chilled enemies.' };
    }
    return { id: 'grove_vitality', name: 'Grove thorns', description: 'Reflects 15% of incoming strike damage.' };
}

export interface UnifiedEnemyIntent {
    actionType: 'strike' | 'elemental' | 'heavy' | 'signature' | 'guard';
    moveName: string;
    multiplier: number;
    isHeavyWarning: boolean;
    warningText: string;
}

/**
 * Single source of truth for BOTH the UI telegraph warning AND the enemy's actual turn action.
 */
export function rollNextEnemyIntent(
    enemyLevel: number,
    enemyType: CreatureType,
    turnNumber: number,
    isBoss: boolean,
    phase2Active: boolean,
    playerElement?: CreatureType
): UnifiedEnemyIntent {
    const signatureMove = getSignatureMoveForLevel(enemyType, enemyLevel);
    const cycle = turnNumber % 3;

    if (isBoss && phase2Active && cycle === 2) {
        const mult = Number(Math.min(2.3, signatureMove.multiplier * 1.15).toFixed(2));
        return {
            actionType: 'signature',
            moveName: `Enraged ${signatureMove.name}`,
            multiplier: mult,
            isHeavyWarning: true,
            warningText: `💥 Enraged ${signatureMove.name} (${mult}x)! Guard or swap to a resistant fighter!`,
        };
    }

    if (cycle === 1) {
        const mult = isBoss ? 1.55 : 1.4;
        return {
            actionType: 'elemental',
            moveName: `${enemyType} surge`,
            multiplier: mult,
            isHeavyWarning: true,
            warningText: `⚠️ Charging ${enemyType} surge (${mult}x ${enemyType} dmg) — Guard or swap!`,
        };
    }

    if (cycle === 2) {
        const mult = isBoss ? 1.85 : 1.65;
        return {
            actionType: 'heavy',
            moveName: 'Titan slam',
            multiplier: mult,
            isHeavyWarning: true,
            warningText: `💥 Winding up Titan slam (${mult}x heavy dmg) — Counter Guard to riposte!`,
        };
    }

    const playerHasAdvantage = playerElement ? getMatchupMultiplier(playerElement, enemyType) > 1 : false;
    if (enemyLevel >= 16 && playerHasAdvantage && turnNumber > 0 && turnNumber % 6 === 0) {
        return {
            actionType: 'guard',
            moveName: 'Iron ward',
            multiplier: 0.75,
            isHeavyWarning: false,
            warningText: `🛡️ Bracing in Iron ward (reduced attack, bolsters defense).`,
        };
    }

    return {
        actionType: 'strike',
        moveName: 'Fierce strike',
        multiplier: 1.0,
        isHeavyWarning: false,
        warningText: `⚔️ Preparing Fierce strike (1.0x dmg).`,
    };
}

export interface DungeonForecast {
    dominantElements: CreatureType[];
    bossElement: CreatureType;
    bossId: string;
    bossName: string;
    recommendedCounter: CreatureType;
}

export function generateDungeonForecast(tierId: DungeonTierId, seedOffset: number = 0): DungeonForecast {
    const tierIndex = DUNGEON_TIERS.findIndex((t) => t.id === tierId);
    const daySeed = new Date().getDate() + Math.max(0, tierIndex) * 7 + seedOffset;
    const bossId = MYTHIC_CREATURE_IDS[daySeed % MYTHIC_CREATURE_IDS.length] || 'mythic-1';
    const bossDef = CREATURE_DATA[bossId] || MYTHIC_CREATURE_DATA['mythic-1']!;
    const allTypes: CreatureType[] = ['Fire', 'Water', 'Grass', 'Rock', 'Ice'];
    const secondary = allTypes[(allTypes.indexOf(bossDef.type) + 2) % allTypes.length]!;
    const counter = allTypes.find((t) => getMatchupMultiplier(t, bossDef.type) > 1) || 'Water';

    return {
        dominantElements: [bossDef.type, secondary],
        bossElement: bossDef.type,
        bossId,
        bossName: bossDef.name,
        recommendedCounter: counter,
    };
}

export function getStatusSpell(element: CreatureType) {
    switch (element) {
        case 'Water': return { name: 'Tidal mend', emoji: '💧', type: 'heal', desc: '+35% HP & cleanse' };
        case 'Grass': return { name: 'Spore lull', emoji: '💤', type: 'sleep', desc: 'Sleep (75% / 45% boss)' };
        case 'Rock': return { name: 'Stone dust', emoji: '💫', type: 'confusion', desc: 'Confuse enemy' };
        case 'Ice': return { name: 'Deep freeze', emoji: '❄️', type: 'sleep', desc: 'Freeze (75% / 45% boss)' };
        case 'Fire': default: return { name: 'Hearth mend', emoji: '💚', type: 'heal', desc: '+30% HP' };
    }
}

export function getDailyDungeonBounties(): DungeonBounty[] {
    return [
        {
            id: 'bounty-fire',
            title: 'Flame Fiend Hunt',
            targetType: 'Fire',
            requiredKills: 2,
            rewardGems: 25,
            rewardGold: 300,
            description: 'Vanquish 2 Fire Element monsters in the Dungeon Keep.'
        },
        {
            id: 'bounty-water',
            title: 'Tidal Beast Extraction',
            targetType: 'Water',
            requiredKills: 2,
            rewardGems: 25,
            rewardGold: 300,
            description: 'Defeat 2 Water Element monsters to restore coastal trade routes.'
        },
        {
            id: 'bounty-rock',
            title: 'Tectonic Titan Suppression',
            targetType: 'Rock',
            requiredKills: 2,
            rewardGems: 30,
            rewardGold: 400,
            description: 'Quell 2 Rock Guardians to clear the deep mine caverns.'
        }
    ];
}
