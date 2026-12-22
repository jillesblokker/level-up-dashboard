import { getRandomElement, getRandomInt, shuffleArray } from '@/lib/utils'
import { toast } from "@/components/ui/use-toast";
import { addToInventory } from "@/lib/inventory-manager"
import { createEventNotification } from "@/lib/notifications"
import { gainGold } from "@/lib/gold-manager"
import { gainExperience } from "@/lib/experience-manager"
import { MysteryEvent, MysteryEventOutcome } from '@/types/core-interfaces'

import { RIDDLE_DATA } from "@/lib/riddle-data"

export interface ScrollItem {
  id: string;
  name: string;
  content: string;
  category: 'might' | 'knowledge' | 'exploration' | 'social' | 'crafting';
}

export type GoldReward = {
  type: 'gold';
  amount: number;
  message: string;
};

export type ExperienceReward = {
  type: 'experience';
  amount: number;
  message: string;
};

export type ScrollReward = {
  type: 'scroll';
  scrollId: string;
  message: string;
};

export type ArtifactReward = {
  type: 'artifact';
  artifactId: string;
  message: string;
};

export type BookReward = {
  type: 'book';
  bookId: string;
  message: string;
};

export type NothingReward = {
  type: 'nothing';
  message: string;
};

const treasureEvents: MysteryEvent[] = [
  {
    id: 'ancient-chest',
    type: 'treasure',
    title: 'Sunspire lockbox',
    description: 'Wedged beneath a mossy oak root sits a brass-bound Sunspire courier chest, stamped with Queen Valandriel’s crest and a faded tag reading "Urgent: do not misplace."',
    choices: [
      'Unlatch the brass clasp',
      'Leave it to the roots'
    ],
    outcomes: {
      'Unlatch the brass clasp': {
        message: 'The latch gives way with a polite click, revealing neatly wrapped frontier cargo.',
        reward: (() => {
          const roll = getRandomInt(1, 3);
          if (roll === 1) {
            return { type: 'gold', amount: getRandomInt(30, 50), message: 'Inside lies a leather pouch of stamped Sunspire coins.' };
          } else if (roll === 2) {
            return { type: 'experience', amount: getRandomInt(20, 40), message: 'You find Archmage Turtoisy’s margin notes tucked beside the seal, worth a quiet moment of study.' };
          } else {
            return {
              type: 'item',
              item: [{
                id: 'ancient-artifact',
                name: 'Sunspire lockbox',
                description: 'A brass-bound courier relic recovered from the outer meadows of Valoreth.',
                quantity: 1,
                type: 'artifact',
                category: 'artifact',
                stats: {},
                image: '/images/items/materials/lockbox-ancient.webp'
              }],
              message: 'You recover a well-preserved Sunspire lockbox for your vault.'
            };
          }
        })()
      },
      'Leave it to the roots': {
        message: 'You leave the brass chest undisturbed under the moss.',
        reward: {
          type: 'nothing',
          message: 'Whoever mislaid it clearly was not in much of a hurry.'
        }
      }
    }
  },
  {
    id: 'mysterious-shrine',
    type: 'blessing',
    title: "Turtoisy's roadside cairn",
    description: 'A tidy stack of river stones sits beside the path, etched with Archmage Turtoisy’s neat handwriting: "Pause here for three calm breaths before rushing into tomorrow."',
    choices: [
      'Pause and read the inscription',
      'Keep walking'
    ],
    outcomes: {
      'Pause and read the inscription': {
        message: 'Three unhurried breaths later, the road ahead looks noticeably clearer.',
        reward: {
          type: 'experience',
          amount: getRandomInt(30, 50),
          message: 'Quiet reflection leaves you sharper for the rest of the day.'
        }
      },
      'Keep walking': {
        message: 'You nod politely at the stone stack and continue down the lane.',
        reward: {
          type: 'nothing',
          message: 'The cairn remains patiently waiting for the next hurried traveller.'
        }
      }
    }
  },
  {
    id: 'ancient-ruins',
    type: 'treasure',
    title: "Necrion's sunken cellar",
    description: 'Half-buried in clover is a weathered stone doorway from King Necrion’s old frontier storeroom. Faint chalk tallies still line the lintel.',
    choices: ['Inspect the dusty shelves', 'Leave the door shut'],
    outcomes: {
      'Inspect the dusty shelves': {
        message: 'Behind a stack of remarkably ambitious old calendars, you spot a forgotten curio.',
        reward: {
          type: 'item',
          item: [{
            id: 'ancient-artifact',
            name: 'Valoreth cellar relic',
            description: 'An odd stone keepsake salvaged from King Necrion’s old frontier storeroom.',
            quantity: 1,
            type: 'artifact',
            category: 'artifact',
            stats: {},
            image: '/images/items/materials/curio-skull.webp'
          }]
        }
      },
      'Leave the door shut': {
        message: 'You pull the mossy latch closed and step back into the sunlight.',
        reward: {
          type: 'nothing',
          message: 'Old royal paperwork is best left sleeping.'
        }
      }
    }
  }
]

const scrollEvents: MysteryEvent[] = [
  {
    id: 'ancient-library',
    type: 'treasure',
    title: 'Forgotten archive satchel',
    description: 'A waxed leather satchel rests against a milepost, stuffed with rolled field notes from the Royal Library.',
    choices: [
      'Unroll the dry scrolls',
      'Leave the satchel alone'
    ],
    outcomes: {
      'Unroll the dry scrolls': {
        message: 'One neatly tied parchment turns out to be a genuine Valoreth guild treatise.',
        reward: {
          type: 'scroll',
          message: 'You recover a Valoreth guild scroll for your pack.',
          scroll: {
            id: 'scroll-' + getRandomInt(1, 5),
            name: 'Valoreth guild scroll',
            content: 'Carefully inked field notes from the Royal Library of Castle Valoreth.',
            category: 'knowledge'
          }
        }
      },
      'Leave the satchel alone': {
        message: 'You fasten the buckle and leave the satchel dry beneath the hedge.',
        reward: {
          type: 'nothing',
          message: 'Sage Owl will probably remember where he left it by Thursday.'
        }
      }
    }
  }
]

const artifactEvents: MysteryEvent[] = [
  {
    id: 'mysterious-pedestal',
    type: 'treasure',
    title: "Surveyor's crystal plinth",
    description: 'On a weathered granite plinth sits a faintly humming crystal left behind by Valoreth’s early cartographers.',
    choices: [
      'Collect the crystal curio',
      'Leave it on the plinth'
    ],
    outcomes: {
      'Collect the crystal curio': {
        message: 'The crystal feels pleasantly warm and slides neatly into your satchel.',
        reward: {
          type: 'item',
          item: [{
            id: `artifact-${getRandomInt(1, 5)}`,
            name: 'Frontier crystal curio',
            description: 'A humming surveyor crystal recovered from an old Valoreth boundary plinth.',
            quantity: 1,
            type: 'artifact',
            category: 'artifact',
            stats: {},
            image: '/images/items/materials/material-crystal.webp'
          }]
        }
      },
      'Leave it on the plinth': {
        message: 'You leave the crystal humming quietly on its stone perch.',
        reward: {
          type: 'nothing',
          message: 'It continues keeping modest company with the grass.'
        }
      }
    }
  }
]

const riddleEvents: MysteryEvent[] = RIDDLE_DATA.map(riddle => ({
  id: riddle.id,
  type: 'riddle',
  title: 'Wayside riddle',
  description: `A carved stone owl on the milepost clears its throat politely: "${riddle.question}"`,
  choices: shuffleArray(riddle.options),
  outcomes: riddle.options.reduce((acc, option) => {
    const isCorrect = option === riddle.correctAnswer;
    acc[option] = {
      message: isCorrect
        ? `Spot on. "${riddle.correctAnswer}" earns an approving nod from the stone owl and a clink of coins from its base.`
        : `Not quite. The stone owl murmurs that the answer was "${riddle.correctAnswer}" and closes its eyes again.`,
      reward: isCorrect ? {
        type: 'gold',
        amount: getRandomInt(75, 150),
        message: 'A tidy pouch of gold tumbles from the hollow beneath the milepost.'
      } : {
        type: 'nothing',
        message: 'There is always the next milepost.'
      }
    };
    return acc;
  }, {} as Record<string, MysteryEventOutcome>)
}));

export function generateMysteryEvent(): MysteryEvent {
  // Only allow treasure or riddle events for mystery tiles
  const eventType = Math.random() < 0.5 ? 'treasure' : 'riddle';
  let possibleEvents: MysteryEvent[] = [];
  if (eventType === 'treasure') {
    possibleEvents = treasureEvents;
  } else {
    possibleEvents = riddleEvents;
  }
  const event = getRandomElement(possibleEvents);
  return (event ? event : possibleEvents[0]) as MysteryEvent;
}

async function triggerRecipeDiscovery(userId: string) {
  try {
    const prefRes = await fetch("/api/user-preferences");
    if (!prefRes.ok) return;
    const prefData = await prefRes.json();
    if (!prefData || !prefData.success) return;

    const prefUnlocked = prefData.preferences?.unlocked_recipes;
    const currentUnlocked: string[] = Array.isArray(prefUnlocked)
      ? prefUnlocked
      : ["potion-focus", "potion-dread"];

    const allRecipes = ["potion-aegis", "potion-midas", "potion-sage", "potion-ironheart", "potion-mercury"];
    const undiscovered = allRecipes.filter(id => !currentUnlocked.includes(id));
    if (undiscovered.length === 0) return;

    const newRecipeId = undiscovered[Math.floor(Math.random() * undiscovered.length)]!;
    const nextUnlocked = [...currentUnlocked, newRecipeId];

    await fetch("/api/user-preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "unlocked_recipes", value: nextUnlocked })
    });

    const recipeNames: Record<string, { name: string }> = {
      "potion-aegis": { name: "Aegis draught" },
      "potion-midas": { name: "Midas draught" },
      "potion-sage": { name: "Sage brew" },
      "potion-ironheart": { name: "Ironheart tonic" },
      "potion-mercury": { name: "Mercury elixir" }
    };

    const recipeInfo = recipeNames[newRecipeId] || { name: "Apotheca elixir" };

    toast({
      title: "Recipe discovered",
      description: `You uncovered the formula for ${recipeInfo.name}. Check your cauldron ledger.`,
      duration: 5000
    });

    createEventNotification(
      "Recipe discovered",
      `While exploring the frontier, you uncovered the formula for ${recipeInfo.name}. It is now available in your cauldron ledger.`
    );
  } catch (err) {
    console.error("Error triggering recipe discovery:", err);
  }
}

export const handleEventOutcome = (event: MysteryEvent, choice: string, userId?: string) => {
  const outcome = event.outcomes[choice];
  if (!outcome) {
    toast({
      title: "Not quite",
      description: "That did not match the riddle. Try another option.",
      variant: "destructive",
      duration: 3000
    });
    return;
  }

  const reward = outcome.reward;
  if (!reward) return;

  // 10% chance to discover a new recipe on successful outcome
  if (reward.type !== 'nothing' && userId) {
    if (Math.random() < 0.1) {
      triggerRecipeDiscovery(userId);
    }
  }

  // Show outcome message if present
  if (outcome.message) {
    toast({
      title: "Outcome",
      description: outcome.message,
      duration: 3000
    });
  }

  let experienceGained = 0;
  let goldGained = 0;

  if (reward.type === 'gold' && reward.amount) {
    goldGained = reward.amount;
    gainGold(reward.amount, 'mystery-events');
    createEventNotification('Frontier find', `You recovered ${reward.amount} gold while exploring your Realm.`);
  }

  if (reward.type === 'item' && reward.item && reward.item.length > 0) {
    experienceGained = 25;
    gainExperience(experienceGained, 'mystery-events', 'general');

    if (userId) {
      reward.item.forEach(item => addToInventory(userId, item));
    }
    const firstItem = reward.item[0];
    if (firstItem) {
      toast({
        title: "Relic found",
        description: `Recovered ${firstItem.name} and gained ${experienceGained} exp.`,
        duration: 3000
      });

      createEventNotification('Frontier relic', `You recovered ${firstItem.name} and gained ${experienceGained} exp.`);
    }
  }

  if (reward.type === 'scroll' && reward.scroll) {
    experienceGained = 25;
    gainExperience(experienceGained, 'mystery-events', 'general');

    if (userId) {
      addToInventory(userId, {
        type: 'scroll',
        name: reward.scroll.name,
        description: reward.scroll.content,
        id: reward.scroll.id,
        quantity: 1,
        category: reward.scroll.category,
        stats: {},
        image: `/images/items/scroll/${reward.scroll.id}.webp`
      });
    }

    toast({
      title: "Scroll discovered",
      description: `Found ${reward.scroll.name} and gained ${experienceGained} exp.`,
      duration: 3000
    });

    createEventNotification('Scroll discovered', `You recovered "${reward.scroll.name}" and gained ${experienceGained} exp.`);
  }

  if (reward.type === 'experience' && reward.amount) {
    experienceGained = reward.amount;
    gainExperience(reward.amount, 'mystery-events', 'general');
    createEventNotification('Wayside reflection', `A quiet pause at Turtoisy's cairn granted ${reward.amount} exp.`);
  }

  // Show combined reward message if multiple rewards
  if (goldGained > 0 && experienceGained > 0) {
    toast({
      title: "Rewards gained",
      description: `+${goldGained} gold, +${experienceGained} exp`,
      duration: 4000
    });
  }

  // Dispatch mystery event completion to trigger tile transformation
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mystery-event-completed'));
  }
};

export const getScrollById = (id: string): ScrollItem | undefined => {
  return scrolls.find(scroll => scroll.id === id);
};

export const getAllScrolls = (): ScrollItem[] => {
  return [...scrolls];
};

const scrolls: ScrollItem[] = [
  {
    id: 'scroll-1',
    name: 'Battle techniques',
    content: 'Field diagrams from Castle Valoreth’s sparring yard, annotated with coffee rings.',
    category: 'might'
  },
  {
    id: 'scroll-2',
    name: 'Mystical knowledge',
    content: 'Archmage Turtoisy’s notes on why steady Ether always outlasts frantic spells.',
    category: 'knowledge'
  },
  {
    id: 'scroll-3',
    name: "Explorer's guide",
    content: 'Weathered frontier sketches marking dry footpaths and dependable tea stops.',
    category: 'exploration'
  },
  {
    id: 'scroll-4',
    name: 'Trade secrets',
    content: 'Caravan ledger entries explaining how to bargain politely at Amberfield Market.',
    category: 'social'
  },
  {
    id: 'scroll-5',
    name: 'Crafting mastery',
    content: 'Buldour’s stone-and-timber notes on building roofs that survive rainy Tuesdays.',
    category: 'crafting'
  }
];

// Helper function to check required items
export const hasRequiredItems = (event: MysteryEvent, inventory: { id: string }[]): boolean => {
  if (!event.requiredItems) return true;
  return event.requiredItems.every(itemId => inventory.some(item => item.id === itemId));
};
