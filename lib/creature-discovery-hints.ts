export interface CreatureDiscoveryHint {
  id: string;
  name: string;
  hint: string;
  solution: string;
  revealCost: number;
  lore: string;
}

export const CREATURE_DISCOVERY_HINTS: Record<string, CreatureDiscoveryHint> = {
  // Starter companion
  '000': { id: '000', name: 'Necrion', hint: 'Your loyal guide awaits from the very first morning in Valoreth.', solution: 'Unlocked automatically as your starter companion.', revealCost: 0, lore: 'The quiet keeper who stands beside every new sovereign of Valoreth.' },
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
  // Electric creatures (building cities, towns, and settlements)
  '016': { id: '016', name: 'Sparky', hint: 'Raise a settlement on the frontier and a lively spark leaps from the rooftops.', solution: 'Place 1 city, town, or settlement in your realm.', revealCost: 100, lore: 'A crackling spark spirit drawn to the hum of new settlements.' },
  '017': { id: '017', name: 'Boulty', hint: 'As towns and spires multiply across the frontier, the air begins to crackle.', solution: 'Place 5 cities, towns, or settlements in your realm.', revealCost: 250, lore: 'A swift storm creature drawn to growing city networks.' },
  '018': { id: '018', name: 'Voulty', hint: 'Weave a grand network of thriving cities until thunder finds a voice.', solution: 'Place 10 cities, towns, or settlements in your realm.', revealCost: 500, lore: 'The high-voltage guardian of thriving city networks.' },
  // Special
  '019': { id: '019', name: 'Crypto', hint: 'Seek out the hidden runes scattered across Valoreth and carve them into the codex.', solution: 'Inscribe all 8 word tiers in the Codex of runes (using the 24 hidden runes).', revealCost: 500, lore: 'A rare, elusive companion awakened by mastering the Codex of runes.' },
  '020': { id: '020', name: 'Valandriel', hint: 'When half a century of sovereign levels shines behind your crown, the Sunspire lioness rides to your gate.', solution: 'Reach level 50.', revealCost: 500, lore: 'Queen Valandriel of the Sunspire Empire, arriving with gilded charters and a sharp eye for consistency.' },
  '021': { id: '021', name: 'Valoreth', hint: 'When every other deed, companion, mythic, and trial across the entire realm is complete, the true crown of Thrivehaven answers.', solution: 'Unlock every other achievement across all decks.', revealCost: 1000, lore: 'King Valoreth, sovereign of the Seven Keys — the ultimate mark of mastery across all of Thrivehaven.' },
  // Dragon creatures (quest milestones)
  '101': { id: '101', name: 'Drakon', hint: 'Many small promises kept will stir a sleeping hatchling.', solution: 'Complete 100 daily quests.', revealCost: 250, lore: 'A young dragon awakened by steady daily persistence.' },
  '102': { id: '102', name: 'Fireon', hint: 'Seasons of unbroken daily steps wake a louder pair of wings.', solution: 'Complete 500 daily quests.', revealCost: 500, lore: 'A mighty dragon drawn to months of unbroken dedication.' },
  '103': { id: '103', name: 'Valerion', hint: 'Relentless, lifelong persistence calls down the elder dragon.', solution: 'Complete 1,000 daily quests.', revealCost: 750, lore: 'The legendary dragon lord of Valoreth.' },
  // Milestone turtles
  '104': { id: '104', name: 'Shello', hint: 'Set your sights on a long road and finish a great dream.', solution: 'Complete 1 lifetime milestone.', revealCost: 250, lore: 'A calm turtle who honors those who dare to dream big.' },
  '105': { id: '105', name: 'Turtoisy', hint: 'Keep walking until a handful of lasting marks stand behind you.', solution: 'Complete 5 lifetime milestones.', revealCost: 500, lore: 'A wise companion who celebrates steady, lasting achievements.' },
  '106': { id: '106', name: 'Turtlo', hint: 'Only those who finish many long journeys meet the oldest shell.', solution: 'Complete 10 lifetime milestones.', revealCost: 750, lore: 'The ancient world turtle, emblem of true mastery.' },
};

export interface CreatureProgressInput {
  completedQuests: number;
  completedMilestones: number;
  waterPlaced: number;
  forestPlaced: number;
  icePlaced: number;
  citiesPlaced: number;
  forestCleared: number;
  mountainCleared: number;
  runesCollected: number;
  totalRunes?: number | undefined;
  wordTiersCompleted?: number | undefined;
  level?: number | undefined;
  otherAchievementsUnlocked?: number | undefined;
  otherAchievementsTotal?: number | undefined;
}

export interface CreatureDiscoveryProgress {
  current: number;
  target: number;
  label: string;
  secondaryLabel?: string | undefined;
}

export function getCreatureDiscoveryProgress(
  id: string,
  progress: CreatureProgressInput
): CreatureDiscoveryProgress | undefined {
  switch (id) {
    case '001':
      return { current: Math.min(progress.forestCleared, 1), target: 1, label: 'forest tiles cleared' };
    case '002':
      return { current: Math.min(progress.forestCleared, 5), target: 5, label: 'forest tiles cleared' };
    case '003':
      return { current: Math.min(progress.forestCleared, 10), target: 10, label: 'forest tiles cleared' };
    case '004':
      return { current: Math.min(progress.waterPlaced, 1), target: 1, label: 'water tiles placed' };
    case '005':
      return { current: Math.min(progress.waterPlaced, 5), target: 5, label: 'water tiles placed' };
    case '006':
      return { current: Math.min(progress.waterPlaced, 10), target: 10, label: 'water tiles placed' };
    case '007':
      return { current: Math.min(progress.forestPlaced, 1), target: 1, label: 'forest tiles placed' };
    case '008':
      return { current: Math.min(progress.forestPlaced, 5), target: 5, label: 'forest tiles placed' };
    case '009':
      return { current: Math.min(progress.forestPlaced, 10), target: 10, label: 'forest tiles placed' };
    case '010':
      return { current: Math.min(progress.mountainCleared, 1), target: 1, label: 'mountain tiles cleared' };
    case '011':
      return { current: Math.min(progress.mountainCleared, 5), target: 5, label: 'mountain tiles cleared' };
    case '012':
      return { current: Math.min(progress.mountainCleared, 10), target: 10, label: 'mountain tiles cleared' };
    case '013':
      return { current: Math.min(progress.icePlaced, 1), target: 1, label: 'ice tiles placed' };
    case '014':
      return { current: Math.min(progress.icePlaced, 5), target: 5, label: 'ice tiles placed' };
    case '015':
      return { current: Math.min(progress.icePlaced, 10), target: 10, label: 'ice tiles placed' };
    case '016':
      return { current: Math.min(progress.citiesPlaced, 1), target: 1, label: 'settlements built' };
    case '017':
      return { current: Math.min(progress.citiesPlaced, 5), target: 5, label: 'settlements built' };
    case '018':
      return { current: Math.min(progress.citiesPlaced, 10), target: 10, label: 'settlements built' };
    case '019': {
      const runeTotal = progress.totalRunes || 24;
      const tiersDone = progress.wordTiersCompleted ?? 0;
      return {
        current: Math.min(progress.runesCollected, runeTotal),
        target: runeTotal,
        label: 'runes found',
        secondaryLabel: `${Math.min(tiersDone, 8)} / 8 word tiers inscribed`,
      };
    }
    case '020':
      return {
        current: Math.min(progress.level ?? 1, 50),
        target: 50,
        label: 'level reached',
      };
    case '021':
      return {
        current: Math.min(
          progress.otherAchievementsUnlocked ?? 0,
          progress.otherAchievementsTotal ?? 1
        ),
        target: Math.max(1, progress.otherAchievementsTotal ?? 1),
        label: 'other achievements unlocked',
      };
    case '101':
      return { current: Math.min(progress.completedQuests, 100), target: 100, label: 'quests completed' };
    case '102':
      return { current: Math.min(progress.completedQuests, 500), target: 500, label: 'quests completed' };
    case '103':
      return { current: Math.min(progress.completedQuests, 1000), target: 1000, label: 'quests completed' };
    case '104':
      return { current: Math.min(progress.completedMilestones, 1), target: 1, label: 'milestones completed' };
    case '105':
      return { current: Math.min(progress.completedMilestones, 5), target: 5, label: 'milestones completed' };
    case '106':
      return { current: Math.min(progress.completedMilestones, 10), target: 10, label: 'milestones completed' };
    default:
      return undefined;
  }
}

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
