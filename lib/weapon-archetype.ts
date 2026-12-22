export type WeaponArchetypeId = 'blade' | 'bow' | 'heavy' | 'blunt';

export interface WeaponArchetype {
  id: WeaponArchetypeId;
  label: string;
  cue: string;
}

const ARCHETYPES: Record<WeaponArchetypeId, WeaponArchetype> = {
  blade: { id: 'blade', label: 'Blade', cue: 'Double cut' },
  bow: { id: 'bow', label: 'Bow', cue: 'First volley' },
  heavy: { id: 'heavy', label: 'Heavy', cue: 'Guard crack' },
  blunt: { id: 'blunt', label: 'Blunt', cue: 'Staggered' },
};

export function getWeaponArchetype(
  item?: { id?: string; name?: string; image?: string } | null
): WeaponArchetype {
  if (!item) return ARCHETYPES.blade;
  const hay = `${item.id || ''} ${item.name || ''} ${item.image || ''}`.toLowerCase();

  if (/\b(bow|crossbow|arbalest|quiver|longbow|shortbow)\b/.test(hay) || hay.includes('bow-')) {
    return ARCHETYPES.bow;
  }
  if (/\b(axe|halberd|poleaxe|cleaver|solaraxe)\b/.test(hay) || hay.includes('halberd-') || hay.includes('solaraxe')) {
    return ARCHETYPES.heavy;
  }
  if (/\b(flail|morningstar|mace|hammer|club)\b/.test(hay) || hay.includes('flail-')) {
    return ARCHETYPES.blunt;
  }
  return ARCHETYPES.blade;
}
