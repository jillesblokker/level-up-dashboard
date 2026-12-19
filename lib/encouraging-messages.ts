/**
 * Encouraging messages from Thrivehaven companions triggered by daily & streak milestones.
 * Written in clear, warm, dry-humored prose matching the Chronicle world.
 */

export interface EncouragingMessage {
    character: string;
    message: string;
}

type MilestoneMessages = {
    [key: string]: {
        [character: string]: string[];
    };
};

export const MILESTONE_POOL: MilestoneMessages = {
    // Today's Quest Count Milestones
    "quests_3": {
        "Flamio": [
            "Three sparks on the board already. Keep that pace and the forge will be roaring by lunch.",
            "Warming up nicely—three habits done and not a single curtain singed yet."
        ],
        "Rockie": [
            "Three stones laid straight. A very respectable morning, I suppose.",
            "Hmph. Three done already. Better than sitting around like a loose pebble."
        ],
        "Leaf": [
            "Three small habits tended—the courtyard already looks greener for it.",
            "Steady start today. Three seeds planted before the fog could settle."
        ]
    },
    "quests_5": {
        "Embera": [
            "Five habits logged—the hearth is properly lit and today's sweet spot is yours.",
            "Clean, steady heat. Five honest promises kept."
        ],
        "Dolphio": [
            "Five in a row—smooth sailing across the courtyard today.",
            "Five habits done without a fuss. The tide is firmly in your favor."
        ],
        "Icey": [
            "Five habits finished with zero drama. Cool, crisp, and well paced.",
            "Impressive composure—five done and your streak ember is safe."
        ]
    },
    "quests_10": {
        "Flamio": [
            "Ten habits done. Even the blacksmith just put his tongs down to stare.",
            "Ten on the ledger—steady on, sovereign, remember to leave room for tea."
        ],
        "Vulcana": [
            "Ten habits forged cleanly in a single day. That's rare discipline.",
            "Ten completed—bright Ether all the way to the outer watchtower."
        ],
        "Necrion": [
            "Ten habits done, and not a trace of panic. You are handling this far better than I did.",
            "Ten quiet victories. Even the grey fog knows when to step aside."
        ],
        "Seqoio": [
            "Ten rings added to a sturdy day. Tall trees grow from exactly this kind of steadiness.",
            "Ten habits tended—quiet, lasting strength across the whole realm."
        ]
    },
    // Streak Milestones
    "streak_3": {
        "Oaky": [
            "Three days of steady roots. No rush—just keep showing up.",
            "Three calm days in a row. That is how a real forest starts."
        ],
        "Divero": [
            "Three days in rhythm. You've found the current—let it carry you.",
            "Three days of clean flow. Consistency always outlasts a sudden flood."
        ],
        "Rockie": [
            "Three days stacked square. Solid stonework—don't wobble now.",
            "Three layers deep already. Even Buldour is quietly nodding."
        ]
    },
    "streak_7": {
        "Montano": [
            "Seven days of iron steadiness. Mountains are built one ordinary morning at a time.",
            "A full week held true—the bedrock of Valoreth approves."
        ],
        "Drakon": [
            "Seven days straight. Good—that keeps the forge chimney properly warm for my naps.",
            "A whole week without letting the fog back in. Respectable work, sovereign."
        ],
        "Necrion": [
            "Seven steady days—and with proper rest, too. I really should have tried that.",
            "A full week of calm discipline. The Shadow Scholar tips his reading glasses to you."
        ]
    }
};

/**
 * Picks a random character and random message for a specific milestone key.
 */
export function getMilestoneMessage(milestoneKey: string): EncouragingMessage | null {
    const milestone = MILESTONE_POOL[milestoneKey];
    if (!milestone) return null;

    const characters = Object.keys(milestone);
    const randomCharacter = characters[Math.floor(Math.random() * characters.length)];
    if (!randomCharacter) return null;

    const messages = milestone[randomCharacter];
    if (!messages) return null;

    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    if (!randomMessage) return null;

    return {
        character: randomCharacter,
        message: randomMessage
    };
}
