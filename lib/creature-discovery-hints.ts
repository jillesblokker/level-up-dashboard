export interface CreatureDiscoveryHint {
  id: string;
  name: string;
  hint: string;
  lore: string;
}

export const CREATURE_DISCOVERY_HINTS: Record<string, CreatureDiscoveryHint> = {
  // Fire creatures
  '001': { id: '001', name: 'Flamio', hint: 'Clear 1 forest tile in your realm.', lore: 'A fiery creature awakened when woodlands are cleared.' },
  '002': { id: '002', name: 'Embera', hint: 'Clear 5 forest tiles in your realm.', lore: 'A stronger fire spirit drawn to the sparks of cleared forests.' },
  '003': { id: '003', name: 'Vulcana', hint: 'Clear 10 forest tiles in your realm.', lore: 'The elder flame spirit, master of cleared timberlands.' },
  // Water creatures
  '004': { id: '004', name: 'Dolphio', hint: 'Place 1 water tile in your realm.', lore: 'A playful water creature that appears when expanding waterways.' },
  '005': { id: '005', name: 'Divero', hint: 'Place 5 water tiles in your realm.', lore: 'A seasoned tide dweller, guardian of growing lakes.' },
  '006': { id: '006', name: 'Flippur', hint: 'Place 10 water tiles in your realm.', lore: 'The sovereign of vast waterways across the frontier.' },
  // Grass creatures
  '007': { id: '007', name: 'Leaf', hint: 'Place 1 forest tile in your realm.', lore: 'A small woodland spirit that appears when planting new trees.' },
  '008': { id: '008', name: 'Oaky', hint: 'Place 5 forest tiles in your realm.', lore: 'A sturdy forest guardian watching over growing groves.' },
  '009': { id: '009', name: 'Seqoio', hint: 'Place 10 forest tiles in your realm.', lore: 'The towering forest spirit, overseer of deep woodlands.' },
  // Rock creatures
  '010': { id: '010', name: 'Rockie', hint: 'Clear 1 mountain tile in your realm.', lore: 'A stone creature unearthed when quarrying mountain rock.' },
  '011': { id: '011', name: 'Buldour', hint: 'Clear 5 mountain tiles in your realm.', lore: 'A heavy granite spirit shaped by persistent quarrying.' },
  '012': { id: '012', name: 'Montano', hint: 'Clear 10 mountain tiles in your realm.', lore: 'The ancient mountain titan, master of carved peaks.' },
  // Ice creatures
  '013': { id: '013', name: 'Icey', hint: 'Place 1 ice tile in your realm.', lore: 'A frost spirit drawn to newly frozen tundra.' },
  '014': { id: '014', name: 'Blizzey', hint: 'Place 5 ice tiles in your realm.', lore: 'A playful snow spirit thriving in winter reaches.' },
  '015': { id: '015', name: 'Hailey', hint: 'Place 10 ice tiles in your realm.', lore: 'The frost sovereign ruling over vast frozen expanses.' },
  // Electric creatures
  '016': { id: '016', name: 'Sparky', hint: 'Clear 1 water tile in your realm.', lore: 'A crackling spark spirit awakened near redirected waterways.' },
  '017': { id: '017', name: 'Boulty', hint: 'Clear 5 water tiles in your realm.', lore: 'A swift storm creature drawn to reshaped canals.' },
  '018': { id: '018', name: 'Voulty', hint: 'Clear 10 water tiles in your realm.', lore: 'The high-voltage guardian of thriving city networks.' },
  // Special
  '019': { id: '019', name: 'Crypto', hint: 'Uncover hidden mysteries while exploring your realm.', lore: 'A rare, elusive companion sighted only by curious explorers.' },
  // Dragon creatures
  '101': { id: '101', name: 'Drakon', hint: 'Complete 100 daily quests.', lore: 'A young dragon awakened by steady daily persistence.' },
  '102': { id: '102', name: 'Fireon', hint: 'Complete 500 daily quests.', lore: 'A mighty dragon drawn to months of unbroken dedication.' },
  '103': { id: '103', name: 'Valerion', hint: 'Complete 1,000 daily quests.', lore: 'The legendary dragon lord of Valoreth.' },
  // Milestone turtles
  '104': { id: '104', name: 'Shello', hint: 'Reach your first major lifetime milestone.', lore: 'A calm turtle who honors those who dare to dream big.' },
  '105': { id: '105', name: 'Turtoisy', hint: 'Complete a grand milestone on your journey.', lore: 'A wise companion who celebrates steady, lasting achievements.' },
  '106': { id: '106', name: 'Turtlo', hint: 'Complete a world-tier lifetime milestone.', lore: 'The ancient world turtle, emblem of true mastery.' },
};

export function getCreatureDiscoveryHint(id?: string, name?: string): CreatureDiscoveryHint | undefined {
  if (id && CREATURE_DISCOVERY_HINTS[id]) {
    return CREATURE_DISCOVERY_HINTS[id];
  }
  if (name) {
    const lower = name.toLowerCase();
    return Object.values(CREATURE_DISCOVERY_HINTS).find((h) => h.name.toLowerCase() === lower);
  }
  return undefined;
}
