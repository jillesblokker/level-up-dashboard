export interface Chapter {
    id: number;
    title: string;
    description: string;
    levelRequirement: number; // User level required to unlock
    image?: string; // Placeholder for future images
}

export const CHRONICLES_DATA: Chapter[] = [
    {
        id: 1,
        title: "Act I: The damp fog of Tuesday",
        description: "Thrivehaven was not conquered by armies; it simply misplaced its keys. A wooly grey fog—what Archmage Turtoisy gravely calls The Unfinished—hung across Castle Valoreth's broken courtyard like an overdue piece of paperwork. Deep beneath the sealed vaults slumbered the old shadow left by King Necrion, feeding quietly on abandoned intentions. Yet the moment you ticked off your first real-world habit, a crisp golden ember of Ether snapped through the drizzle. Turtoisy peered over his spectacles and put the kettle on. 'Ah,' he murmured. 'So Ether answers real effort. One small promise kept clears one paving stone. Do try not to lose the rhythm before Friday.'",
        levelRequirement: 1,
        image: "/images/chronicles/chronicle_image_1.webp"
    },
    {
        id: 2,
        title: "The first witness",
        description: "A fortnight of modest habits thinned the fog enough for an Elemental Companion to edge out from the hedgerow, sniff your freshly swept courtyard, and decide you might actually be reliable. Turtoisy chalked the First Law of Ether onto the library slate: Ether cannot be begged, bought, or wished into existence—it is distilled exclusively from real human follow-through. As your own daily routines strengthened you in the waking world, your companion drew off the spare current, growing beside you whenever you refused to hit snooze twice.",
        levelRequirement: 10,
        image: "/images/chronicles/chronicle_image_2.webp"
    },
    {
        id: 3,
        title: "Oddities beneath the mortar",
        description: "With steady habit gold funding repairs, Rockie and Buldour hauled granite into the north gate—stopping occasionally to argue over whether pink daisies counted as structural masonry. Inside the old treasury, however, you swept away ash and uncovered two inconvenient clues: first, a rusted iron vent radiating suspiciously warm snores beneath the blacksmith chimney; second, King Necrion's own copper-bound ledger. Strange—its early ink was neat, almost eager. Necrion had not summoned monsters to Valoreth; he had once recorded a habit checklist twice as long as yours.",
        levelRequirement: 20,
        image: "/images/chronicles/chronicle_image_3.webp"
    },
    {
        id: 4,
        title: "A gathering of eccentrics",
        description: "Word of dry roofs and punctual bakers travels rapidly in misty lands. Turtoisy unsealed ancient summoning cards, drawing stranded citizens home—minotaurs with unexpectedly delicate manners, water-dwelling scholars, and Valerion, who arrived unannounced and immediately declared himself Inspector of Aqueduct Pressure. Whenever you honored your daily routines, your citizens tilled fields and hauled timber with quiet pride. For a moment, rebuilding Thrivehaven seemed delightfully straightforward. Then came the frost.",
        levelRequirement: 30,
        image: "/images/chronicles/chronicle_image_4.webp"
    },
    {
        id: 5,
        title: "Act II: The winter complacency",
        description: "Winter arrived like an uninvited cousin who criticizes the heating. Icey and Blizzey stood watch in woolen scarves, insisting a blizzard was merely 'a brisk draught,' while The Unfinished crept back toward the shuttered bakery. Yet here the Second Law of Ether revealed its teeth: forcing your citizens through endless shifts without rest didn't multiply the sparks—it scorched them into brittle grey ash. Keeping the fortress warm meant lighting your daily streak fires cleanly, then actually stopping for tea when dusk fell.",
        levelRequirement: 40,
        image: "/images/chronicles/chronicle_image_5.webp"
    },
    {
        id: 6,
        title: "Queen Valandriel's bargain",
        description: "Queen Valandriel of the Sunspire Empire rode through your restored gates with brass lanterns and a dauntingly tidy parchment. Impressed by evolved companions like Oaky and Seqoio, she offered imperial trade roads and Apotheca recipes—in exchange for a strict 'Daily Quota of Virtue.' On the surface it was a triumph. Beneath the floorboards, however, you noticed her royal seal bore the same geometric border as King Necrion's abandoned ledger, and the warm vent under the blacksmith chimney began trembling in its sleep.",
        levelRequirement: 50,
        image: "/images/chronicles/chronicle_image_6.webp"
    },
    {
        id: 7,
        title: "Running too hot",
        description: "Under Sunspire's relentless quotas, Thrivehaven glittered. Ignisio and Vulcana kept the forge roaring past midnight; Flippur ran the watermills until the gears whistled. Every rampart gleamed—yet Turtoisy quietly stopped smiling. The brighter the outer towers burned without pause, the thicker the soot pooled in the cellars. Citizens snapped at one another over missing spoons. In rushing to become 'Master' of every virtue at once, you were feeding the very pressure that had cracked Valoreth once before.",
        levelRequirement: 60,
        image: "/images/chronicles/chronicle_image_7.webp"
    },
    {
        id: 8,
        title: "The sealed gates",
        description: "At sundown the black mist erupted—not from outer wastes, but upward through the castle drains, nearly choking Valerion's beloved pipes. Panic swept the square. Valandriel ordered the inner vault bolted shut and declared Necrion's shadow fiend had broken its chains, demanding double quotas to burn it back. Yet when the mist coiled around your watchtower, it carried no battle-roar—only a hollow whisper echoing every unfinished page in Necrion's ledger: 'Why couldn't you finish all twenty before noon?'",
        levelRequirement: 70,
        image: "/images/chronicles/chronicle_image_8.webp"
    },
    {
        id: 9,
        title: "Act III: What slept under the grate",
        description: "With the Sunspire seals groaning and Valandriel poised to abandon the city, you unlocked the cellar grate beneath the forge—and dropped straight into the Twist. Roused by spilled soot and an unbearable draft on his snout, the 'chimney vent' uncurled into Drakon, a thoroughly miffed ancient dragon who had been napping on the warm flagstones since Chapter 3. One irritated sneeze of clear white flame blew away the creeping soot-beasts—revealing not a cackling demon inside the vault, but a cramped oak study stacked high with crumpled, never-checked calendars.",
        levelRequirement: 80,
        image: "/images/chronicles/chronicle_image_9.webp"
    },
    {
        id: 10,
        title: "The burnout king",
        description: "King Necrion had never fallen to an outer darkness. Years ago, obsessed with perfecting Valoreth, he banned rest days, doubled his own vows each moon, and tried to force Ether faster than mortal willpower could bear—until his exhausted spirit shattered into the grey mist you spent ten chapters fighting. Standing before him in the ruined vault, you didn't strike with steel. You crossed off his impossible list of a hundred chores, handed him a modest five-habit slate and a mug of chamomile, and invited the old king back upstairs.",
        levelRequirement: 90,
        image: "/images/chronicles/chronicle_image_10.webp"
    },
    {
        id: 11,
        title: "Epilogue: Shadow in spectacles",
        description: "Thrivehaven stands cleanly against the morning sky, built not on frantic vows but on small promises you can actually keep on a rainy Wednesday. Necrion now wears spectacles in the Royal Library as Valoreth's sheepish 'Shadow scholar,' gently reminding over-ambitious knights to go to bed on time. Drakon insists the forge chimney remains his legal residence, Valerion maintains impeccable aqueduct pressure, and Castle Valoreth is yours—earned steadily, honestly, and with room left for tea.",
        levelRequirement: 100,
        image: "/images/chronicles/chronicle_image_11.webp"
    }
];

export function getCurrentChapter(level: number): Chapter {
    const chapter = CHRONICLES_DATA.slice().reverse().find(chapter => level >= chapter.levelRequirement);
    return chapter || CHRONICLES_DATA[0] as Chapter;
}

export function getNextChapter(level: number): Chapter | null {
    return CHRONICLES_DATA.find(chapter => chapter.levelRequirement > level) || null;
}
