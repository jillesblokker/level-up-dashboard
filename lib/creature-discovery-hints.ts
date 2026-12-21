export interface CreatureDiscoveryHint {
  id: string;
  name: string;
  hint: string;
  solution: string;
  revealCost: number;
  lore: string;
}

export const CREATURE_DISCOVERY_HINTS: Record<string, CreatureDiscoveryHint> = {
  // Fire creatures (clearing forests)
  '001': { id: '001', name: 'Flamio', hint: 'Where timber falls to the axe, a tiny ember wakes.', solution: 'Clear 1 forest tile in your realm.', revealCost: 100, lore: 'A fiery creature awakened when woodlands are cleared.' },
  '002': { id: '002', name: 'Embera', hint: 'Cleared groves feed a bolder, restless flame.', solution: 'Clear 5 forest tiles in your realm.', revealCost: 250, lore: 'A stronger fire spirit drawn to the sparks of cleared forests.' },
  '003': { id: '003', name: 'Vulcana', hint: 'When whole woodlands turn to open ash, the elder fire answers.', solution: 'Clear 10 forest tiles in your realm.', revealCost: 500, lore: 'The elder flame spirit, master of cleared timberlands.' },
  // Water creatures (placing water)
  '004': { id: '004', name: 'Dolphio', hint: 'Bring fresh water to dry earth and listen for a splash.', solution: 'Place 1 water tile in your realm.', revealCost: 100, lore: 'A playful water creature that appears when expanding waterways.' },
  '005': { id: '005', name: 'Divero', hint: 'Wider ponds and winding streams call a deeper swimmer.', solution: 'Place 5 water tiles in your realm.', revealCost: 250, lore: 'A seasoned tide dweller, guardian of growing lakes.' },
  '006': { id: '006', name: 'Flippur', hint: 'Let water claim the frontier to wake the tide sovereign.', solution: 'Place 10 water tiles in your realm.', revealCost: 500, lore: 'The sovereign of vast waterways across the frontier.' },
  // Grass creatures (placing forests)
  '007': { id: '007', name: 'Leaf', hint: 'Plant new trees and something small peeks through the branches.', solution: 'Place 1 forest tile in your realm.', revealCost: 100, lore: 'A small woodland spirit that appears when planting new trees.' },
  '008': { id: '008', name: 'Oaky', hint: 'Growing groves give an ancient sapling room to stand.', solution: 'Place 5 forest tiles in your realm.', revealCost: 250, lore: 'A sturdy forest guardian watching over growing groves.' },
  '009': { id: '009', name: 'Seqoio', hint: 'Raise a deep forest and the canopy itself begins to walk.', solution: 'Place 10 forest tiles in your realm.', revealCost: 500, lore: 'The towering forest spirit, overseer of deep woodlands.' },
  // Rock creatures (clearing mountains)
  '010': { id: '010', name: 'Rockie', hint: 'Chip away at stubborn stone and watch what tumbles out.', solution: 'Clear 1 mountain tile in your realm.', revealCost: 100, lore: 'A stone creature unearthed when quarrying mountain rock.' },
  '011': { id: '011', name: 'Buldour', hint: 'Shattered crags wake a heavier pair of granite shoulders.', solution: 'Clear 5 mountain tiles in your realm.', revealCost: 250, lore: 'A heavy granite spirit shaped by persistent quarrying.' },
  '012': { id: '012', name: 'Montano', hint: 'Carve down the high peaks and the mountain walks on its own.', solution: 'Clear 10 mountain tiles in your realm.', revealCost: 500, lore: 'The ancient mountain titan, master of carved peaks.' },
  // Ice creatures (placing ice)
  '013': { id: '013', name: 'Icey', hint: 'Invite the frost onto your map and a cold little shadow follows.', solution: 'Place 1 ice tile in your realm.', revealCost: 100, lore: 'A frost spirit drawn to newly frozen tundra.' },
  '014': { id: '014', name: 'Blizzey', hint: 'Spreading snowfields bring a playful chill with a grin.', solution: 'Place 5 ice tiles in your realm.', revealCost: 250, lore: 'A playful snow spirit thriving in winter reaches.' },
  '015': { id: '015', name: 'Hailey', hint: 'Turn the frontier into deep winter to wake the frost sovereign.', solution: 'Place 10 ice tiles in your realm.', revealCost: 500, lore: 'The frost sovereign ruling over vast frozen expanses.' },
  // Electric creatures (clearing water)
  '016': { id: '016', name: 'Sparky', hint: 'Drain a quiet pool and a stray spark leaps from the mud.', solution: 'Clear 1 water tile in your realm.', revealCost: 100, lore: 'A crackling spark spirit awakened near redirected waterways.' },
  '017': { id: '017', name: 'Boulty', hint: 'Reclaim the waterways and the air begins to crackle.', solution: 'Clear 5 water tiles in your realm.', revealCost: 250, lore: 'A swift storm creature drawn to reshaped canals.' },
  '018': { id: '018', name: 'Voulty', hint: 'Empty the waters across your land until thunder finds a voice.', solution: 'Clear 10 water tiles in your realm.', revealCost: 500, lore: 'The high-voltage guardian of thriving city networks.' },
  // Special
  '019': { id: '019', name: 'Crypto', hint: 'Wander off the beaten path of your realm where secrets hide.', solution: 'Uncover a hidden mystery event while exploring your realm.', revealCost: 500, lore: 'A rare, elusive companion sighted only by curious explorers.' },
  // Dragon creatures (quest milestones)
  '101': { id: '101', name: 'Drakon', hint: 'Many small promises kept will stir a sleeping hatchling.', solution: 'Complete 100 daily quests.', revealCost: 250, lore: 'A young dragon awakened by steady daily persistence.' },
  '102': { id: '102', name: 'Fireon', hint: 'Seasons of unbroken daily steps wake a louder pair of wings.', solution: 'Complete 500 daily quests.', revealCost: 500, lore: 'A mighty dragon drawn to months of unbroken dedication.' },
  '103': { id: '103', name: 'Valerion', hint: 'Relentless, lifelong persistence calls down the elder dragon.', solution: 'Complete 1,000 daily quests.', revealCost: 750, lore: 'The legendary dragon lord of Valoreth.' },
  // Milestone turtles
  '104': { id: '104', name: 'Shello', hint: 'Set your sights on a long road and finish a great dream.', solution: 'Complete your first lifetime milestone.', revealCost: 250, lore: 'A calm turtle who honors those who dare to dream big.' },
  '105': { id: '105', name: 'Turtoisy', hint: 'Keep walking until a grand lifetime mark stands behind you.', solution: 'Complete a grand lifetime milestone.', revealCost: 500, lore: 'A wise companion who celebrates steady, lasting achievements.' },
  '106': { id: '106', name: 'Turtlo', hint: 'Only those who finish a world-sized goal meet the oldest shell.', solution: 'Complete a world-tier lifetime milestone.', revealCost: 750, lore: 'The ancient world turtle, emblem of true mastery.' },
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
