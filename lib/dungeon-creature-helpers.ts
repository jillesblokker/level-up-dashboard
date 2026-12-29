import { CREATURE_DATA, type CreatureDef } from '@/app/dungeon/game-logic';

export const DEFAULT_CREATURE: CreatureDef = {
  id: 'starter',
  name: 'Wanderer',
  type: 'Rock',
  stats: { atk: 10, def: 10, spd: 10 },
  description: 'A brave adventurer.',
};

export function normalizeCreatureLevel(rawLevel: number = 1): number {
  if (rawLevel > 100) {
    return Math.min(100, Math.max(1, Math.floor(rawLevel / 100)));
  }
  return Math.min(100, Math.max(1, rawLevel));
}

export function isMythicCreature(id?: string, filename?: string, isMythic?: boolean): boolean {
  return !!(isMythic || id?.startsWith('mythic-') || filename?.startsWith('Mythic'));
}

export const PET_IMAGE_MAP: Record<string, string> = {
  'ember-drake': '/images/creatures/EmberDrake.webp',
  'sage-owl': '/images/creatures/SageOwl.webp',
  'spirit-sprite': '/images/creatures/SpiritSprite.webp',
  'grove-fox': '/images/creatures/GroveFox.webp',
};

export const NAMED_CREATURE_CUTOUTS = new Set([
  'Blizzey', 'Boulty', 'Buldour', 'Castelo', 'Crafty', 'Crypto', 'Divero', 'Dolphio', 'Drakon',
  'EmberDrake', 'Embera', 'Exploro', 'Fireon', 'Flamio', 'Flippur', 'GroveFox', 'Hailey',
  'Honory', 'Icey', 'Knowl', 'Leaf', 'Mighty', 'Montano', 'Necrion', 'Oaky', 'Rockie',
  'SageOwl', 'Seqoio', 'Shello', 'Sparky', 'SpiritSprite', 'Turtlo', 'Turtoisy',
  'Valerion', 'Vitality', 'Voulty', 'Vulcana', 'Wenessy',
]);

export function getCreatureImage(id?: string, filename?: string, isMythic?: boolean): string {
  if (id && PET_IMAGE_MAP[id]) {
    return PET_IMAGE_MAP[id]!;
  }
  if (id && CREATURE_DATA[id]?.image) {
    return CREATURE_DATA[id]!.image!;
  }

  const isMyth = isMythicCreature(id, filename, isMythic);

  if (isMyth) {
    const mythFn = filename || (id ? (id.startsWith('mythic-') ? id.replace(/^mythic-/, '') : id) : 'Mythic1red');
    const cleanMyth = mythFn.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    return `/images/Mythics/${cleanMyth}.webp?v=7`;
  }

  // Mastery tier creatures (022-029) use their full carved-stone collector card in battle
  if (id && /^02[2-9]$/.test(id)) {
    return `/images/creatures/${id}.webp`;
  }

  // Named transparent cutouts if filename matches a known cutout (e.g. EmberDrake.webp)
  if (filename) {
    const stem = filename.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    if (NAMED_CREATURE_CUTOUTS.has(stem)) {
      return `/images/creatures/${stem}.webp`;
    }
  }

  if (id && !id.startsWith('mythic-')) {
    return `/images/creatures/${id}.webp`;
  }

  const rawFn = filename || '001';
  const cleanFn = rawFn.replace(/\.(png|jpg|jpeg|webp)$/i, '');
  return `/images/creatures/${cleanFn}.webp`;
}

export function getCreatureAvatarImage(creature: {
  id?: string;
  name?: string;
  filename?: string;
  isMythic?: boolean;
}): string {
  if (isMythicCreature(creature.id, creature.filename, creature.isMythic)) {
    return getCreatureImage(creature.id, creature.filename, true);
  }
  const cleanName = (creature.name || '').trim();
  if (cleanName && NAMED_CREATURE_CUTOUTS.has(cleanName)) {
    return `/images/creatures/${cleanName}.webp`;
  }
  if (creature.filename) {
    const stem = creature.filename.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    if (NAMED_CREATURE_CUTOUTS.has(stem)) {
      return `/images/creatures/${stem}.webp`;
    }
  }
  return getCreatureImage(creature.id, creature.filename, creature.isMythic);
}

export function pickDefaultBalancedSquad(creatures: CreatureDef[]): CreatureDef[] {
  const sorted = [...creatures].sort((a, b) => (b.level || 1) - (a.level || 1));
  const picked: CreatureDef[] = [];
  const usedTypes = new Set<string>();

  for (const creature of sorted) {
    if (picked.length >= 3) break;
    if (!usedTypes.has(creature.type)) {
      usedTypes.add(creature.type);
      picked.push(creature);
    }
  }

  for (const creature of sorted) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.id === creature.id)) {
      picked.push(creature);
    }
  }

  return picked;
}
