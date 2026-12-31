import {
  Anchor,
  BookOpen,
  Castle,
  Coins,
  Compass,
  Crown,
  Flame,
  FlaskConical,
  HelpCircle,
  Map,
  Package,
  Puzzle,
  ScrollText,
  Shield,
  ShoppingBag,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Users,
  Vault,
  Wine,
} from 'lucide-react';
import type { GuideFaqItem, GuideSection } from '@/components/page-guide';

export interface PageGuideConfig {
  pageKey: string;
  title: string;
  subtitle: string;
  sections: GuideSection[];
  faqs: GuideFaqItem[];
}

export const PAGE_GUIDES: Record<string, PageGuideConfig> = {
  'daily-hub': {
    pageKey: 'daily-hub',
    title: 'Daily',
    subtitle: 'Your daily command center for habits, momentum, and timers.',
    sections: [
      {
        title: 'Daily momentum tiers',
        icon: Sun,
        content:
          'Complete 5 daily habits for Great, 10 for Awesome, 15+ for Super, and 20+ for Amazing. Every habit you check off fuels your Airship Ether, House Cup hourglass, and Dungeon combat buffs.',
      },
      {
        title: 'Honest rest day & low-energy mode',
        icon: Shield,
        content:
          'Sick, traveling, or drained? Activate Honest Rest Day or Low-Energy mode right from Morning Focus so your streak stays protected without burning out.',
      },
      {
        title: 'Potions & active timers',
        icon: FlaskConical,
        content:
          'Your Potions strip shows active draughts and brewed Alchemy elixirs. Active Timers tracks your Kingdom properties and dispatched Airship voyages.',
      },
    ],
    faqs: [
      {
        q: 'When do daily habits reset?',
        a: 'Every day at midnight in your local timezone. Yesterday’s checkmarks clear cleanly so each day starts fresh.',
      },
      {
        q: 'Why is my active timer list empty?',
        a: 'Timers appear when you have a Kingdom property cooling down or an Airship voyage in flight. Use the Airship harbor or Kingdom button to start one.',
      },
    ],
  },

  quests: {
    pageKey: 'quests',
    title: 'Quests',
    subtitle: 'Turn real-world daily habits into RPG strength, gold, and story progress.',
    sections: [
      {
        title: 'Quests, challenges & milestones',
        icon: Compass,
        content:
          'Quests are daily repeating habits that reset at local midnight. Challenges are weekly intensive goals for larger payouts. Milestones are permanent lifetime achievements that never reset.',
      },
      {
        title: 'The 8 core attributes',
        icon: Sparkles,
        content:
          'Every habit strengthens one of 8 attributes: Might (Dungeon ATK), Knowledge (Spell power), Wellness (Max HP), Honor (DEF), Castle (Trap disarm), Craft, Vitality, and Exploration. Pick whichever category feels most natural.',
      },
      {
        title: 'Undo & streaks',
        icon: Flame,
        content:
          'Checked a habit by mistake? Tap it again to undo. Completed quests collapse cleanly at the bottom so your remaining tasks stay front and center.',
      },
    ],
    faqs: [
      {
        q: 'How many daily habits should I aim for?',
        a: '5 habits per day is the sweet spot for steady momentum, full streak credit, and healthy long-term consistency.',
      },
      {
        q: 'Do Milestones ever reset?',
        a: 'Never. Milestones are permanent lifetime accomplishments and stay separate from daily quests and Mastery tracks.',
      },
    ],
  },

  kingdom: {
    pageKey: 'kingdom',
    title: 'Kingdom',
    subtitle: 'Build your settlement board, tend citizens, train fighters, and brew potions.',
    sections: [
      {
        title: 'Settlement board & taxes',
        icon: Crown,
        content:
          'Tap any vacant plot to place Kingdom properties, roads, or workshops. Properties generate gold and materials on timers — use Collect taxes at the top whenever properties are ready.',
      },
      {
        title: 'Citizens, barracks & apotheca',
        icon: Users,
        content:
          'Feed and harvest your unlocked Citizens in the Citizens tab, train and equip your Dungeon fighters in Barracks (using Tactical scrolls and gear), and brew daily draughts in the Grand Apotheca.',
      },
      {
        title: 'Courtroom petitions & minigames',
        icon: ScrollText,
        content:
          'Hold royal court daily to settle 4 unique citizen petitions. Buildings like the Prison, Siege workshop, Fountain, and Plank labyrinth also unlock daily minigames.',
      },
    ],
    faqs: [
      {
        q: 'Where do I get Tactical scrolls for the Barracks?',
        a: 'Tactical scrolls are sold in rotating Realm Settlement Markets and drop as rare loot from Dungeon Room 2 and deeper.',
      },
      {
        q: 'What is the difference between Kingdom and Realm?',
        a: 'Kingdom is your fortified home board with tax-producing buildings, citizens, and workshops. Realm is the open frontier map with towns, settlements, abbeys, and exploration landmarks.',
      },
    ],
  },

  castle: {
    pageKey: 'castle',
    title: 'Castle of Valoreth',
    subtitle: 'Six royal wings unlocked as you advance through the Main Story.',
    sections: [
      {
        title: 'Courtyard & Throne room',
        icon: Castle,
        content:
          'Ring the Courtyard dawn bell as you complete daily habits for 3-tier rewards. In the Throne room, proclaim 1 daily Royal Decree to boost quest gold, dungeon combat, or hearth bonuses all day.',
      },
      {
        title: 'Wine cellar & Kitchen',
        icon: Wine,
        content:
          'Seal streak casks in Buldour’s Wine cellar — each day you finish habits ages your casks, and 5+ habits lets you Aerate (+1 bonus day) or Infuse for higher quality. Cook pantry ingredients into Masterwork Feasts in the Kitchen.',
      },
      {
        title: 'Astronomy tower, Royal vault & secrets',
        icon: Sparkles,
        content:
          'Chart monthly constellations in the Astronomy tower for star-tier chests and passive Atlas XP. Click the Vault orb above the Wine cellar to open your full Royal vault. Keep a sharp eye on the paintings and corners — the keep rewards curious explorers.',
      },
    ],
    faqs: [
      {
        q: 'Why is a castle wing locked?',
        a: 'Castle wings unlock as you reach story level milestones (Chapters 1–4). Hover or tap a locked orb to see the exact chapter and level required.',
      },
      {
        q: 'How do I unlock the Hidden reading room?',
        a: 'Explore the Throne room carefully — there is a subtle secret latch waiting for observant sovereigns.',
      },
    ],
  },

  realm: {
    pageKey: 'realm',
    title: 'Realm',
    subtitle: 'Chart the open frontier, visit settlements, and discover rare landmarks.',
    sections: [
      {
        title: 'Building & exploring the frontier',
        icon: Map,
        content:
          'Open the Realm inventory to buy and place terrain, settlements, abbeys, and landmarks. Tap any placed settlement to visit its local market, tavern, and town square.',
      },
      {
        title: 'Settlement markets & daily bargains',
        icon: ShoppingBag,
        content:
          'Each settlement rotates its own daily shop stock and bargain deals. Exploring multiple settlements is the best way to hunt down rare gear, reagents, and Tactical scrolls.',
      },
      {
        title: 'Landmarks & rare encounters',
        icon: Sparkles,
        content:
          'Special tiles like the Abbey, Siren’s coral reef, and Sword in the Stone offer daily rituals and rare events — including the 1-in-1,000 daily pull for the legendary Sunspire sword.',
      },
    ],
    faqs: [
      {
        q: 'Can I move or swap tiles without losing them?',
        a: 'Yes. Use the edit/move controls on the Realm map to rearrange your layout whenever you like.',
      },
      {
        q: 'Can I buy the Sunspire sword in a shop?',
        a: 'No. Sunspire can only be earned by pulling it from the Sword in the Stone landmark on the Realm map.',
      },
    ],
  },

  dungeon: {
    pageKey: 'dungeon',
    title: 'Dungeon',
    subtitle: 'Lead your squad through multi-room battles powered by your daily habits.',
    sections: [
      {
        title: 'Habits power your combat stats',
        icon: Swords,
        content:
          'Your daily habits directly boost Dungeon combat: Might increases ATK, Knowledge boosts Spell power, Wellness increases Max HP, Honor strengthens DEF, and Castle improves trap disarming.',
      },
      {
        title: 'Squad fighters & elements',
        icon: Shield,
        content:
          'Bring your unlocked Citizens and Mastery creatures into battle. Equip them in Kingdom → Barracks and match elemental strengths against dungeon bosses for bonus damage.',
      },
      {
        title: 'Boss loot chests',
        icon: Trophy,
        content:
          'Clearing deeper rooms awards gold, rare crafting reagents (Astral shards, Dragon scales), Tactical scrolls, and Monster achievements.',
      },
    ],
    faqs: [
      {
        q: 'How do I make my fighters stronger?',
        a: 'Level them up and equip weapons/armor in Kingdom → Barracks, and check off your daily habits before entering the Dungeon.',
      },
      {
        q: 'When do daily dungeon attempts reset?',
        a: 'Every day at local midnight.',
      },
    ],
  },

  character: {
    pageKey: 'character',
    title: 'Character',
    subtitle: 'Track your Sovereign Hero Sheet, gear, Mastery tiers, and Ascension.',
    sections: [
      {
        title: 'Sovereign hero sheet & equipment',
        icon: Shield,
        content:
          'Equip weapons, shields, armor, mounts, and relics to raise your combat stats. Use the arrows on your progression bar to switch between Level XP and Ascension prestige.',
      },
      {
        title: 'Mastery (0–100 + Tiers)',
        icon: Sparkles,
        content:
          'Create custom real-world Mastery tracks under any of the 8 core attributes. Reaching 100 ascends to Tier I, II, III... and unlocks that attribute’s Mastery creature as a Citizen, Realm roamer, and Dungeon fighter.',
      },
      {
        title: 'Titles & perks',
        icon: Crown,
        content:
          'Unlock titles by leveling up, solving riddles, and uncovering Castle secrets. Equip your favorite title right from your hero sheet.',
      },
    ],
    faqs: [
      {
        q: 'Do Mastery tiers inflate RPG combat stats?',
        a: 'No — Mastery tracks are personal/cosmetic milestones that unlock their attribute creature and trophy tiers without breaking RPG balance.',
      },
      {
        q: 'Where do I manage my Citizens?',
        a: 'Citizens live in Kingdom → Citizens tab, where you can feed them, collect daily yields, and send them on voyages.',
      },
    ],
  },

  achievements: {
    pageKey: 'achievements',
    title: 'Trophy room',
    subtitle: 'Collect creature cards, combat deeds, mastery trophies, and mythic art.',
    sections: [
      {
        title: 'Collector decks & discovery hints',
        icon: Trophy,
        content:
          'Switch between Creatures, Mastery, Alliance, Combat, Progress, Mythics, and Runes using the orbs or tabs. Tap any locked creature card to view its discovery hint.',
      },
      {
        title: 'Mastery tier creatures',
        icon: Sparkles,
        content:
          'Ascending to Tier I+ in any of the 8 attributes unlocks its dedicated Mastery creature (Mighty, Knowl, Honory, Castelo, Crafty, Vitality, Wenessy, Exploro) across your Kingdom, Realm, and Dungeon.',
      },
      {
        title: 'Queen Valandriel & King Valoreth',
        icon: Crown,
        content:
          'Queen Valandriel unlocks at Level 50. King Valoreth is the Platinum trophy that unlocks automatically once you earn every other fixed achievement across all decks (Mastery trophies are optional).',
      },
    ],
    faqs: [
      {
        q: 'Do I need Mastery in all 8 categories to unlock King Valoreth?',
        a: 'No — Mastery trophies are excluded from King Valoreth so you are never forced to create custom tracks in all 8 categories.',
      },
      {
        q: 'Where do unlocked creatures appear?',
        a: 'Every unlocked creature joins your Kingdom Citizens, roams your Realm map, and can fight in the Dungeon.',
      },
    ],
  },

  inventory: {
    pageKey: 'inventory',
    title: 'Royal vault',
    subtitle: 'Inspect, equip, use, sort, and bulk-sell every item you own.',
    sections: [
      {
        title: 'Organized categories & sorting',
        icon: Vault,
        content:
          'Filter by Equipment, Food, Potions, Materials, or Relics & scrolls using the vault scene orbs or filter pills. Sort by Name, Highest value, Most owned, or Rarity.',
      },
      {
        title: 'Bulk selling & Sell duplicates',
        icon: Coins,
        content:
          'Tap Sell on any stacked item to choose 1, 10, Keep 1, All, or a custom quantity. When you own extra copies of gear, use Sell duplicates in the toolbar to cash in every extra copy while always keeping 1 of each piece.',
      },
      {
        title: 'Quick bag vs Royal vault',
        icon: Package,
        content:
          'Use the Backpack icon in the top bar for fast item use, Alchemy brewing, and Forge crafting from any screen. Visit the Royal vault for full sorting and bulk selling.',
      },
    ],
    faqs: [
      {
        q: 'Will Sell duplicates ever sell my last copy of an item?',
        a: 'Never. Sell duplicates always keeps at least 1 copy of every piece of gear.',
      },
      {
        q: 'Where are my Kingdom and Realm tiles?',
        a: 'Placed buildings and map tiles live in your Kingdom Properties and Realm Inventory menus so they never clutter your personal gear vault.',
      },
    ],
  },

  market: {
    pageKey: 'market',
    title: 'Market',
    subtitle: 'Trade supplies, open mythic booster packs, and compare bazaar stock.',
    sections: [
      {
        title: 'Global bazaar vs settlement markets',
        icon: ShoppingBag,
        content:
          'The Global Market stocks core gear, ores, lumber, food, and potions. For rarer rotating finds like Tactical scrolls and specialty bargains, visit Settlements on your Realm map.',
      },
      {
        title: 'Booster packs',
        icon: Sparkles,
        content:
          'Open card packs to discover mythic artwork, rare materials, and surprise rewards.',
      },
      {
        title: 'Legendary items',
        icon: Crown,
        content:
          'Legendary gear is priced as a long-term goal so earning or affording it feels like a genuine milestone.',
      },
    ],
    faqs: [
      {
        q: 'Why can’t I find a specific rare item in the Global Market?',
        a: 'Many rare items rotate daily across Settlement Markets on your Realm map or drop from Dungeon bosses and Forge crafting.',
      },
    ],
  },

  'airship-harbor': {
    pageKey: 'airship-harbor',
    title: 'Airship harbor',
    subtitle: 'Power sky voyages with your daily habits and claim rare cargo.',
    sections: [
      {
        title: 'Habit-powered Ether fuel',
        icon: Anchor,
        content:
          'Every daily habit you complete generates Ether fuel for your fleet. Maintaining a 7+ day streak activates 2× voyage speed.',
      },
      {
        title: 'Crew & cargo rewards',
        icon: Users,
        content:
          'Assign unlocked Citizens as crew so they earn XP while sailing. When a voyage returns, claim gold, reagents, and rare items from the harbor.',
      },
    ],
    faqs: [
      {
        q: 'Where can I see my active voyage timer?',
        a: 'Your live voyage countdown shows both here in Airship Harbor and inside the Active Timers card on your Daily page.',
      },
    ],
  },

  social: {
    pageKey: 'social',
    title: 'Tavern',
    subtitle: 'Play Tavern Dice, tackle Titan Raids, and challenge friends or rivals.',
    sections: [
      {
        title: 'Tavern dice & fellowship',
        icon: Users,
        content:
          'Play strategic Tavern Dice for gold and glory, add allies, and join a Fellowship to climb the weekly House Cup.',
      },
      {
        title: 'Titan raids & dares',
        icon: Swords,
        content:
          'Daily habits deal damage to the weekly Titan Raid boss for group loot chests. Send Friend Dares — or take on Solo Rival Dares against realm NPCs anytime.',
      },
    ],
    faqs: [
      {
        q: 'Can I enjoy Tavern features if I play solo?',
        a: 'Yes! Tavern Dice, Solo NPC Rival Dares, and Titan Raid contributions all work great solo.',
      },
    ],
  },

  'house-cup': {
    pageKey: 'house-cup',
    title: 'House cup',
    subtitle: 'Channel daily habit energy into your House hourglass every week.',
    sections: [
      {
        title: 'Hourglass energy',
        icon: Trophy,
        content:
          'Every daily quest you complete pours sand into your House’s weekly hourglass. Consistent daily habits score more steadily than last-minute rushes.',
      },
      {
        title: 'Weekly recap & rewards',
        icon: Crown,
        content:
          'At the end of each week, review your House Cup recap modal to see top categories and claim your standing rewards.',
      },
    ],
    faqs: [
      {
        q: 'How do I earn more House Cup points?',
        a: 'Complete your daily habits across multiple attributes and finish weekly Challenges.',
      },
    ],
  },

  chronicle: {
    pageKey: 'chronicle',
    title: 'Chronicle',
    subtitle: 'Follow the Seven Keys story and collect daily, weekly, and monthly tales.',
    sections: [
      {
        title: 'Main story & castle unlocks',
        icon: BookOpen,
        content:
          'Advancing your hero level unlocks Main Story chapters of the Seven Keys, which also open new wings inside the Castle of Valoreth.',
      },
      {
        title: 'Daily, weekly & monthly tales',
        icon: ScrollText,
        content:
          'Read freshly unlocked creature tales and reflections earned from your habit consistency and streaks.',
      },
    ],
    faqs: [
      {
        q: 'How do I unlock the next story chapter?',
        a: 'Keep completing daily habits and quests to level up — each chapter shows the level required to unlock.',
      },
    ],
  },

  riddles: {
    pageKey: 'riddles',
    title: 'Riddles',
    subtitle: 'Solve the Daily Sphinx Trial and earn lifetime Scholar Titles.',
    sections: [
      {
        title: 'Daily Sphinx trial',
        icon: Puzzle,
        content:
          'Test your wits against the Sphinx each day for bonus XP, gold, and streak progress. Every solved riddle counts toward your permanent lifetime tally.',
      },
      {
        title: 'Scholar titles',
        icon: Crown,
        content:
          'Reach lifetime riddle milestones to unlock permanent Scholar Titles you can equip on your Character sheet.',
      },
    ],
    faqs: [
      {
        q: 'Do my solved riddles carry over across days?',
        a: 'Yes — your lifetime riddles solved counter and Scholar Titles are saved permanently.',
      },
    ],
  },

  worldmap: {
    pageKey: 'worldmap',
    title: 'World map',
    subtitle: 'At-a-glance status across every province of Valoreth.',
    sections: [
      {
        title: 'Live province status',
        icon: Compass,
        content:
          'Each province card shows what is currently waiting for you — ready Castle casks or decrees, collectable Kingdom taxes, daily habits completed, and treasury gold.',
      },
    ],
    faqs: [
      {
        q: 'Is there any cost to fast travel?',
        a: 'No — jump freely between any province anytime.',
      },
    ],
  },
};

export const PAGE_GUIDE_ROUTES: Record<string, string> = {
  'daily-hub': '/daily-hub',
  quests: '/quests',
  kingdom: '/kingdom',
  castle: '/castle',
  realm: '/realm',
  dungeon: '/dungeon',
  character: '/character',
  achievements: '/achievements',
  inventory: '/inventory',
  market: '/market',
  'airship-harbor': '/airship-harbor',
  social: '/social',
  'house-cup': '/house-cup',
  chronicle: '/chronicle',
  riddles: '/riddles',
  worldmap: '/worldmap',
};

export const ORDERED_PAGE_GUIDES: PageGuideConfig[] = Object.values(PAGE_GUIDES);

export function getPageGuideProps(pageKey: keyof typeof PAGE_GUIDES) {
  const cfg = PAGE_GUIDES[pageKey] || PAGE_GUIDES['daily-hub']!;
  return {
    pageKey: cfg.pageKey,
    title: cfg.title,
    subtitle: cfg.subtitle,
    sections: cfg.sections,
    faqs: cfg.faqs,
  };
}
