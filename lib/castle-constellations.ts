export interface ConstellationStar {
  x: number; // 0..100 SVG percentage
  y: number; // 0..100 SVG percentage
  name: string;
}

export interface MonthlyConstellation {
  monthIndex: number; // 0..11
  id: string;
  name: string;
  title: string;
  lore: string;
  blessingLabel: string;
  stars: ConstellationStar[];
  edges: [number, number][];
}

export const MONTHLY_CONSTELLATIONS: MonthlyConstellation[] = [
  {
    monthIndex: 0,
    id: 'steadfast-lion',
    name: 'The Steadfast Lion',
    title: 'Constellation of January',
    lore: 'Charted above Valoreth Keep during the first winter of restoration. Twelve steady mornings trace its mane.',
    blessingLabel: '+5% Kingdom tax momentum today',
    stars: [
      { x: 18, y: 68, name: 'Dawn Paw' },
      { x: 26, y: 50, name: 'Hearth Shoulder' },
      { x: 34, y: 34, name: 'Crown Brow' },
      { x: 44, y: 24, name: 'Valoreth Star' },
      { x: 54, y: 32, name: 'Golden Mane' },
      { x: 48, y: 46, name: 'Lion Heart' },
      { x: 60, y: 48, name: 'Iron Rib' },
      { x: 70, y: 42, name: 'Sovereign Back' },
      { x: 80, y: 54, name: 'Hind Guard' },
      { x: 76, y: 72, name: 'Stride Point' },
      { x: 58, y: 70, name: 'Steady Step' },
      { x: 86, y: 38, name: 'Tail Lantern' },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1],
      [5, 6], [6, 7], [7, 8], [8, 9], [6, 10], [8, 11],
    ],
  },
  {
    monthIndex: 1,
    id: 'iron-lantern',
    name: 'The Iron Lantern',
    title: 'Constellation of February',
    lore: 'Sailors of the Ether Tides steer by this lantern when winter fog gathers over the outer walls.',
    blessingLabel: '+5% Airship flight speed today',
    stars: [
      { x: 50, y: 16, name: 'Ring Hook' },
      { x: 40, y: 28, name: 'West Cap' },
      { x: 60, y: 28, name: 'East Cap' },
      { x: 34, y: 46, name: 'Left Pane' },
      { x: 50, y: 44, name: 'Wick Flame' },
      { x: 66, y: 46, name: 'Right Pane' },
      { x: 36, y: 64, name: 'Lower West' },
      { x: 50, y: 62, name: 'Ember Core' },
      { x: 64, y: 64, name: 'Lower East' },
      { x: 42, y: 78, name: 'Base Left' },
      { x: 58, y: 78, name: 'Base Right' },
      { x: 50, y: 86, name: 'Hearth Plinth' },
    ],
    edges: [
      [0, 1], [0, 2], [1, 3], [2, 5], [1, 4], [2, 4],
      [3, 6], [5, 8], [4, 7], [6, 9], [8, 10], [9, 11], [10, 11],
    ],
  },
  {
    monthIndex: 2,
    id: 'ether-dolphin',
    name: 'The Ether Dolphin',
    title: 'Constellation of March',
    lore: 'Dolphio himself plotted these twelve stars from the high spire, tracing a leaping arc across the spring meridian.',
    blessingLabel: '+5% Dungeon crit chance today',
    stars: [
      { x: 16, y: 64, name: 'Wave Nose' },
      { x: 24, y: 52, name: 'Tide Brow' },
      { x: 35, y: 40, name: 'Crest Crown' },
      { x: 47, y: 30, name: 'High Fin' },
      { x: 56, y: 38, name: 'Mid Arc' },
      { x: 44, y: 50, name: 'Silver Belly' },
      { x: 64, y: 46, name: 'Spine Gleam' },
      { x: 74, y: 54, name: 'Deep Turn' },
      { x: 82, y: 66, name: 'Tail Stem' },
      { x: 88, y: 56, name: 'Upper Fluke' },
      { x: 86, y: 76, name: 'Lower Fluke' },
      { x: 32, y: 64, name: 'Pectoral Star' },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 6], [6, 7],
      [7, 8], [8, 9], [8, 10], [0, 11], [11, 5], [5, 6],
    ],
  },
  {
    monthIndex: 3,
    id: 'seven-keys',
    name: 'The Seven Keys',
    title: 'Constellation of April',
    lore: 'Said to appear clearest when a builder keeps promises across every corner of the realm.',
    blessingLabel: '+5% Quest gold yield today',
    stars: [
      { x: 22, y: 42, name: 'Bow North' },
      { x: 32, y: 30, name: 'Bow Apex' },
      { x: 42, y: 42, name: 'Bow South' },
      { x: 32, y: 54, name: 'Bow Base' },
      { x: 48, y: 42, name: 'Collar Ring' },
      { x: 58, y: 42, name: 'Shaft One' },
      { x: 68, y: 42, name: 'Shaft Two' },
      { x: 78, y: 42, name: 'Key Tip' },
      { x: 68, y: 56, name: 'First Tooth' },
      { x: 78, y: 58, name: 'Second Tooth' },
      { x: 74, y: 68, name: 'Ward Point' },
      { x: 32, y: 42, name: 'Keystone Eye' },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5],
      [5, 6], [6, 7], [6, 8], [7, 9], [9, 10], [1, 11],
    ],
  },
  {
    monthIndex: 4,
    id: 'grove-oak',
    name: 'The Grove Oak',
    title: 'Constellation of May',
    lore: 'Its roots anchor deep in the southern horizon while its canopy spreads across twelve bright nights.',
    blessingLabel: '+5% Wellness & Pet yield today',
    stars: [
      { x: 50, y: 84, name: 'Deep Root' },
      { x: 40, y: 78, name: 'West Root' },
      { x: 60, y: 78, name: 'East Root' },
      { x: 50, y: 66, name: 'Trunk Base' },
      { x: 50, y: 50, name: 'Heartwood' },
      { x: 34, y: 44, name: 'West Bough' },
      { x: 66, y: 44, name: 'East Bough' },
      { x: 26, y: 32, name: 'Outer Leaf' },
      { x: 42, y: 28, name: 'High West' },
      { x: 58, y: 28, name: 'High East' },
      { x: 74, y: 32, name: 'Dawn Leaf' },
      { x: 50, y: 18, name: 'Crown Acorn' },
    ],
    edges: [
      [1, 0], [2, 0], [0, 3], [3, 4], [4, 5], [4, 6],
      [5, 7], [5, 8], [6, 9], [6, 10], [8, 11], [9, 11],
    ],
  },
  {
    monthIndex: 5,
    id: 'sunspire-crown',
    name: 'The Sunspire Crown',
    title: 'Constellation of June',
    lore: 'High overhead on midsummer evenings, marking the balance between ambition and calm.',
    blessingLabel: '+5% House Cup virtue energy today',
    stars: [
      { x: 20, y: 68, name: 'West Band' },
      { x: 35, y: 72, name: 'Left Rim' },
      { x: 50, y: 74, name: 'Center Rim' },
      { x: 65, y: 72, name: 'Right Rim' },
      { x: 80, y: 68, name: 'East Band' },
      { x: 22, y: 40, name: 'First Spire' },
      { x: 36, y: 52, name: 'Left Valley' },
      { x: 50, y: 24, name: 'Solstice Peak' },
      { x: 64, y: 52, name: 'Right Valley' },
      { x: 78, y: 40, name: 'Fifth Spire' },
      { x: 50, y: 50, name: 'Sun Jewel' },
      { x: 50, y: 14, name: 'Zenith Spark' },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6],
      [6, 7], [7, 8], [8, 9], [9, 4], [7, 10], [7, 11],
    ],
  },
  {
    monthIndex: 6,
    id: 'forge-anvil',
    name: 'The Forge Anvil',
    title: 'Constellation of July',
    lore: 'Crafted by the old smiths of Thrivehaven to remind every apprentice that steel is shaped by repetition.',
    blessingLabel: '+5% Craft & Alchemy yield today',
    stars: [
      { x: 18, y: 42, name: 'Horn Tip' },
      { x: 32, y: 38, name: 'Horn Neck' },
      { x: 50, y: 36, name: 'Face Center' },
      { x: 70, y: 36, name: 'Heel Edge' },
      { x: 82, y: 44, name: 'Hardie Point' },
      { x: 66, y: 52, name: 'Waist East' },
      { x: 38, y: 52, name: 'Waist West' },
      { x: 34, y: 68, name: 'Foot West' },
      { x: 52, y: 66, name: 'Foot Core' },
      { x: 70, y: 68, name: 'Foot East' },
      { x: 26, y: 78, name: 'Base Left' },
      { x: 78, y: 78, name: 'Base Right' },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6],
      [6, 1], [6, 7], [5, 9], [7, 8], [8, 9], [7, 10], [9, 11],
    ],
  },
  {
    monthIndex: 7,
    id: 'golden-hourglass',
    name: 'The Golden Hourglass',
    title: 'Constellation of August',
    lore: 'Mirrors the nine stained-glass vessels in the Grand Hall; each star is one steady day preserved.',
    blessingLabel: '+5% Streak resilience & XP today',
    stars: [
      { x: 30, y: 18, name: 'Top West' },
      { x: 50, y: 16, name: 'Top Crown' },
      { x: 70, y: 18, name: 'Top East' },
      { x: 36, y: 34, name: 'Upper West' },
      { x: 64, y: 34, name: 'Upper East' },
      { x: 50, y: 48, name: 'Brass Waist' },
      { x: 36, y: 64, name: 'Lower West' },
      { x: 64, y: 64, name: 'Lower East' },
      { x: 30, y: 80, name: 'Base West' },
      { x: 50, y: 82, name: 'Base Plinth' },
      { x: 70, y: 80, name: 'Base East' },
      { x: 50, y: 68, name: 'Sand Peak' },
    ],
    edges: [
      [0, 1], [1, 2], [0, 3], [2, 4], [3, 5], [4, 5],
      [5, 6], [5, 7], [6, 8], [7, 10], [8, 9], [9, 10], [5, 11],
    ],
  },
  {
    monthIndex: 8,
    id: 'archivist-owl',
    name: 'The Archivist Owl',
    title: 'Constellation of September',
    lore: 'Sage Owl insists these stars spell out the first chapter of Thrivehaven when read from right to left.',
    blessingLabel: '+5% Knowledge XP today',
    stars: [
      { x: 40, y: 24, name: 'Left Tuft' },
      { x: 60, y: 24, name: 'Right Tuft' },
      { x: 50, y: 32, name: 'Wise Brow' },
      { x: 34, y: 42, name: 'Left Wing' },
      { x: 66, y: 42, name: 'Right Wing' },
      { x: 22, y: 54, name: 'Outer West' },
      { x: 78, y: 54, name: 'Outer East' },
      { x: 42, y: 56, name: 'Breast Left' },
      { x: 58, y: 56, name: 'Breast Right' },
      { x: 50, y: 68, name: 'Quill Tail' },
      { x: 42, y: 78, name: 'Left Talon' },
      { x: 58, y: 78, name: 'Right Talon' },
    ],
    edges: [
      [0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 6],
      [3, 7], [4, 8], [7, 9], [8, 9], [9, 10], [9, 11],
    ],
  },
  {
    monthIndex: 9,
    id: 'harvest-cask',
    name: 'The Harvest Cask',
    title: 'Constellation of October',
    lore: 'Buldour raises a lantern whenever this constellation clears the eastern wall of the cellar.',
    blessingLabel: '+5% Cellar & Market yield today',
    stars: [
      { x: 36, y: 22, name: 'Top Rim West' },
      { x: 64, y: 22, name: 'Top Rim East' },
      { x: 28, y: 38, name: 'Upper Hoops W' },
      { x: 72, y: 38, name: 'Upper Hoops E' },
      { x: 26, y: 54, name: 'Belly West' },
      { x: 74, y: 54, name: 'Belly East' },
      { x: 30, y: 70, name: 'Lower Hoops W' },
      { x: 70, y: 70, name: 'Lower Hoops E' },
      { x: 38, y: 82, name: 'Base West' },
      { x: 62, y: 82, name: 'Base East' },
      { x: 50, y: 54, name: 'Brass Spigot' },
      { x: 50, y: 38, name: 'Seal Stamp' },
    ],
    edges: [
      [0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6],
      [5, 7], [6, 8], [7, 9], [8, 9], [2, 11], [11, 10],
    ],
  },
  {
    monthIndex: 10,
    id: 'hearth-shield',
    name: 'The Hearth Shield',
    title: 'Constellation of November',
    lore: 'Guards the castle walls through the longest autumn rains, honoring steady builders.',
    blessingLabel: '+5% Dungeon DEF today',
    stars: [
      { x: 28, y: 24, name: 'Top Left' },
      { x: 50, y: 20, name: 'Shield Crest' },
      { x: 72, y: 24, name: 'Top Right' },
      { x: 26, y: 44, name: 'Flank Left' },
      { x: 74, y: 44, name: 'Flank Right' },
      { x: 32, y: 64, name: 'Lower Left' },
      { x: 68, y: 64, name: 'Lower Right' },
      { x: 50, y: 82, name: 'Shield Point' },
      { x: 50, y: 46, name: 'Hearth Emblem' },
      { x: 38, y: 46, name: 'Cross Left' },
      { x: 62, y: 46, name: 'Cross Right' },
      { x: 50, y: 64, name: 'Ember Drop' },
    ],
    edges: [
      [0, 1], [1, 2], [0, 3], [2, 4], [3, 5], [4, 6],
      [5, 7], [6, 7], [1, 8], [8, 9], [8, 10], [8, 11],
    ],
  },
  {
    monthIndex: 11,
    id: 'winter-starship',
    name: 'The Winter Starship',
    title: 'Constellation of December',
    lore: 'Sails high above the Yule spires, celebrating a full year of persisted habits.',
    blessingLabel: '+5% All habit XP today',
    stars: [
      { x: 22, y: 58, name: 'Prow Lantern' },
      { x: 36, y: 64, name: 'Keel Fore' },
      { x: 54, y: 66, name: 'Keel Mid' },
      { x: 72, y: 62, name: 'Stern Post' },
      { x: 82, y: 52, name: 'Rudder Star' },
      { x: 34, y: 44, name: 'Fore Sail' },
      { x: 50, y: 24, name: 'Main Mast' },
      { x: 50, y: 48, name: 'Deck Core' },
      { x: 66, y: 42, name: 'Aft Sail' },
      { x: 40, y: 32, name: 'Yardarm West' },
      { x: 62, y: 32, name: 'Yardarm East' },
      { x: 50, y: 14, name: 'North Pennant' },
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 7],
      [7, 8], [8, 4], [7, 6], [6, 9], [6, 10], [6, 11],
    ],
  },
];

export function getCurrentMonthlyConstellation(date: Date = new Date()): MonthlyConstellation {
  return MONTHLY_CONSTELLATIONS[date.getMonth()] || MONTHLY_CONSTELLATIONS[0]!;
}

export interface VaultCipher {
  id: string;
  title: string;
  riddle: string;
  options: string[];
  correctIndex: number;
  lorePageTitle: string;
  lorePageText: string;
}

export const VAULT_CIPHERS: VaultCipher[] = [
  {
    id: 'cipher-1',
    title: 'The First Key of Valoreth',
    riddle: 'I grow heavier when neglected, yet weightless when carried every single morning. What am I?',
    options: ['A habit', 'An iron crown', 'A cellar cask', 'A drawbridge'],
    correctIndex: 0,
    lorePageTitle: 'Ledger Fragment I: The Weight of Dawn',
    lorePageText: 'Before the seven keys were scattered, King Valoreth noted that no wall fell in a single night — and no wall was rebuilt in one either.',
  },
  {
    id: 'cipher-2',
    title: 'The Quiet Archivist',
    riddle: 'I have a spine yet no bones, leaves yet no roots, and I keep every promise you write down. What am I?',
    options: ['A chronicle book', 'A stone turret', 'A brass astrolabe', 'A willow tree'],
    correctIndex: 0,
    lorePageTitle: 'Ledger Fragment II: Ink That Outlasts Fog',
    lorePageText: 'Sage Owl hid the oldest chronicles behind the Throne Room hearth so the fog of The Unfinished could never dampen their ink.',
  },
  {
    id: 'cipher-3',
    title: 'The Cellar Master’s Measure',
    riddle: 'Seal me today and leave me untouched, and time alone will not ripen me. Only steady days turn my water into gold. What am I?',
    options: ['A streak cask', 'A rain barrel', 'A sundial', 'A silver coin'],
    correctIndex: 0,
    lorePageTitle: 'Ledger Fragment III: Buldour’s Patient Vault',
    lorePageText: 'Buldour built the castle cellar to teach impatient lords that true mastery matures quietly beneath the floorboards.',
  },
  {
    id: 'cipher-4',
    title: 'The Navigator’s Guide',
    riddle: 'Twelve points of light appear only when you show up five times before dusk. What do they form?',
    options: ['A monthly constellation', 'A dungeon floor', 'A tavern lantern', 'A royal decree'],
    correctIndex: 0,
    lorePageTitle: 'Ledger Fragment IV: Dolphio’s Star Chart',
    lorePageText: 'When the airships lost sight of the coast, Dolphio climbed the spire and mapped twelve bright nights of discipline.',
  },
  {
    id: 'cipher-5',
    title: 'The Warm Hearth',
    riddle: 'I never march to battle, yet I mend every wounded knight and fill every companion with strength. Where am I found?',
    options: ['The castle kitchen', 'The moat', 'The outer gate', 'The bell tower'],
    correctIndex: 0,
    lorePageTitle: 'Ledger Fragment V: Turtoisy’s Ladle',
    lorePageText: 'Turtoisy kept the hearth burning even when half the ballroom lay in ruin, insisting that a well-fed realm never loses heart.',
  },
  {
    id: 'cipher-6',
    title: 'The Twin Crowns',
    riddle: 'One builds strength, the other builds wisdom; together they turned a ruined hall back into a home. Who are they?',
    options: ['Valoreth and Valandriel', 'The Goblin Sappers', 'The Iron Merchants', 'The Fog Wardens'],
    correctIndex: 0,
    lorePageTitle: 'Ledger Fragment VI: The Restored Ballroom',
    lorePageText: 'The painting in the Throne Room was commissioned on the day the seventh key clicked back into the grand lock.',
  },
];

export function getDailyVaultCipher(date: Date = new Date()): VaultCipher {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24)
  );
  return VAULT_CIPHERS[dayOfYear % VAULT_CIPHERS.length] || VAULT_CIPHERS[0]!;
}
