// Achievement message mappings (dry British tone, sentence case, zero raw emojis)

import { TITAN_ACHIEVEMENTS } from './titan-achievements';

export interface AchievementMessage {
  title: string;
  description: string;
}

export const achievementMessages: Record<string, AchievementMessage> = {
  // Discovery Achievements (001-015)
  '001': {
    title: "Flamio emerges",
    description: "You cleared an old stump and out hopped Flamio, brushing soot off his eyebrows. 'Mind the sparks,' he mutters, tossing you 25 gold for the trouble."
  },
  '002': {
    title: "Embera awakens",
    description: "The smoke clears to reveal Embera stretching her wings. 'Finally, a bit of breathing room,' she says, leaving 50 gold for clearing the clutter."
  },
  '003': {
    title: "Vulcana rises",
    description: "Vulcana steps calmly from the glowing embers. 'Tidy demolition work,' she remarks, awarding you 100 gold from the forge vault."
  },
  '004': {
    title: "Dolpio emerges",
    description: "A cheerful splash reveals Dolpio inspecting a rainwater puddle. He nudges a damp pouch of 25 gold onto the cobblestones."
  },
  '005': {
    title: "Divero awakens",
    description: "Divero surfaces with a composed nod. 'Steady current you've got going,' he notes, sliding 50 gold onto the quay before vanishing beneath the surface."
  },
  '006': {
    title: "Flippur rises",
    description: "Flippur crests a neat blue wave. 'You've earned the respect of the tides,' he says, leaving 100 gold neatly stacked on the dry stones."
  },
  '007': {
    title: "Leaf discovered",
    description: "A small green sprout wriggles out of the moss—it's Leaf. He beams and hands over 25 gold he had been saving under a clover."
  },
  '008': {
    title: "Oaky awakens",
    description: "Oaky uncurls his wooden limbs without the slightest hurry. 'Proper growth takes patience,' he rumbles, setting down 50 gold."
  },
  '009': {
    title: "Seqoio rises",
    description: "The ancient Seqoio looks down across your courtyard. 'A realm built to outlast the weather,' he murmurs, blessing your treasury with 100 gold."
  },
  '010': {
    title: "Rockie emerges",
    description: "You tap a loose boulder and discover Rockie blinking in the daylight. 'I was mid-nap,' he grumbles, handing over 25 gold for peace and quiet."
  },
  '011': {
    title: "Buldour awakens",
    description: "Buldour inspects your masonry with a critical eye. 'Hmph. Square corners. Acceptable work.' He sets down a heavy sack of 50 gold."
  },
  '012': {
    title: "Montano rises",
    description: "The cobblestones hum softly as Montano stands tall. 'Steady hands move mountains,' the stone giant says, honoring your effort with 100 gold."
  },
  '013': {
    title: "Icey emerges",
    description: "A crisp draft sweeps the lane as Icey appears. 'Do shut the gate, you're letting the warmth in,' he remarks, flicking 25 frosted gold coins your way."
  },
  '014': {
    title: "Hailey awakens",
    description: "Hailey glides forward with cool precision. 'A clean, unhurried strike,' she observes, leaving 50 gold dusted with silver frost."
  },
  '015': {
    title: "Blizzey rises",
    description: "A tidy swirl of snow parts to reveal Blizzey. 'You kept your head in the cold,' the frost spirit notes, granting 100 gold to your vault."
  },

  // Keep Encounter Achievements (201-206)
  '201': {
    title: "Dragoni bested",
    description: "You outmatched the ancient drake Dragoni in the keep vaults and claimed 100 gold and 100 XP."
  },
  '202': {
    title: "Orci outwitted",
    description: "You sent the crafty goblin Orci packing back down the tunnel, earning 100 gold and 100 XP."
  },
  '203': {
    title: "Trollie toppled",
    description: "You held your ground against the mountain troll Trollie and recovered 100 gold and 100 XP."
  },
  '204': {
    title: "Sorcero silenced",
    description: "You broke the dark wizard Sorcero's hex in the lower halls, earning 100 gold and 100 XP."
  },
  '205': {
    title: "Peggie befriended",
    description: "You earned the trust of the sky-winged Peggie and received 100 gold and 100 XP."
  },
  '206': {
    title: "Fairiel's favor",
    description: "You charmed the woodland sprite Fairiel and departed with 100 gold and 100 XP."
  },
  '207': {
    title: "Goblin sapper defused",
    description: "You outpaced the goblin sapper before its powder keg could pop, earning 100 gold and 100 XP."
  },
  '208': {
    title: "Stone golem toppled",
    description: "You brought down the rune-carved stone golem on the frontier path, claiming 100 gold and 100 XP."
  },
  '209': {
    title: "Shadow wraith banished",
    description: "You dispersed the drifting shadow wraith back into the mist and earned 100 gold and 100 XP."
  },
  '210': {
    title: "Frost drake bested",
    description: "You weathered the frost drake's icy gale and claimed 100 gold and 100 XP."
  },

  // Special Achievements
  '000': {
    title: "Necrion's shadow sighted",
    description: "Along the misty edge of the frontier, you caught sight of Necrion's old shadow—and recovered 25 gold left beside a forgotten notebook."
  }
};

export function getAchievementMessage(achievementId: string): AchievementMessage | null {
  if (achievementMessages[achievementId]) {
    return achievementMessages[achievementId];
  }
  const titan = TITAN_ACHIEVEMENTS.find((t) => t.id === achievementId);
  if (titan) {
    return {
      title: `${titan.displayTitle} vanquished`,
      description: `You and your fellowship brought down the ${titan.monthName} raid titan ${titan.displayTitle}, earning ${titan.goldReward} gold and ${titan.xpReward} XP.`
    };
  }
  return null;
}

export function getAchievementIdFromSource(source: string): string | null {
  // Extract achievement ID from source strings like "achievement-015"
  const match = source.match(/achievement-(\d+)/);
  return match?.[1] ?? null;
}
