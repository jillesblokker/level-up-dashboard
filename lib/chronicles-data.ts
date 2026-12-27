export interface ChapterCharacter {
    name: string;
    image: string;
}

export interface Chapter {
    id: number;
    title: string;
    description: string;
    levelRequirement: number; // User level required to unlock
    image?: string; // Placeholder for future images
    characters?: ChapterCharacter[];
}

export const CHRONICLES_DATA: Chapter[] = [
    {
        id: 1,
        title: "Act I: The spark in the throne hall",
        description: "Thrivehaven was not conquered by armies. It simply lost its keys. A heavy grey mist called The Unfinished drifted through Castle Valoreth's ruined throne hall, sealing the outer gates and snuffing out every hearth. Though vines climbed the cracked arches, you and the Queen still held the twin thrones side by side. When you kept your first small real-world promise, a bright golden spark of Ether flared beside a rusted iron key on the flagstones.\n\nArchmage Turtoisy peered over his spectacles and calmly balanced a copper kettle above the new ember. 'Fascinating,' he murmured. 'Ether ignores grand speeches and listens only to honest effort. Keep one small vow, reclaim one key, clear one stone.' High in the shadowed upper gallery, though, a single violet flame blinked awake, as if something old had heard the lock turn.",
        levelRequirement: 1,
        image: "/images/chronicles/chronicle_image_1.webp",
        characters: [
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
        ]
    },
    {
        id: 2,
        title: "A scout in the sunlit glade",
        description: "Two weeks of steady mornings pushed the grey mist back to the ridge. Sunlight spilled through the mossy arches of the old orchard, and out stepped Leaf, a small green bear gripping a carved wooden dagger. He inspected your swept courtyard, offered a grave salute, and declared, 'Captain Leaf of the garden watch, reporting. And yes, this blade is strictly regulation length.'\n\nTurtoisy chalked the First Law of Ether onto the library slate: magic cannot be bought or begged, only forged from kept promises. Each morning you held your rhythm, Leaf stood taller at the gate and the orchard walls grew warmer. Yet as dusk settled over the repaired flagstones, a deep, rhythmic tremor vibrated up through his boots from somewhere far beneath the hearth.",
        levelRequirement: 10,
        image: "/images/chronicles/chronicle_image_2.webp",
        characters: [
            { name: "Leaf", image: "/images/creatures/Leaf.webp" },
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
        ]
    },
    {
        id: 3,
        title: "Stone, anvil, and the copper ledger",
        description: "Your daily habits forged the next keys to the realm, unlocking timber yards, quarries, and the long-cold blacksmith's forge. Villagers returned to plow the valley while Rockie hoisted heavy blocks onto the north wall. 'Daisies are not mortar, Rockie,' Buldour grumbled, though he quietly left every flower standing as the anvil rang out across the hills for the first time in a century.\n\nClearing rubble from the cellar below the forge, you unearthed King Necrion's copper ledger. Its opening pages were neat, hopeful, and filled with modest daily vows much like your own. Toward the back, the ink turned jagged and desperate. The final page had been ripped cleanly out, leaving only half a stamped golden sun-crest that did not belong to Valoreth.",
        levelRequirement: 20,
        image: "/images/chronicles/chronicle_image_3.webp",
        characters: [
            { name: "Rockie", image: "/images/creatures/Rockie.webp" },
            { name: "Buldour", image: "/images/creatures/Buldour.webp" },
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
        ]
    },
    {
        id: 4,
        title: "The vault of summoned allies",
        description: "Word of mended roofs and warm bakeries traveled swiftly across the frontier. Powered by your steady daily habits, Turtoisy turned the recovered vault key in the ancient crystal summoning chest. Twin torrents of fire and water burst upward, calling lost citizens home: a remarkably polite minotaur who bowed to the doorway and an eager red cyclops who asked, 'Should I alphabetize the axes by weight or by shine?'\n\nWith Valerion arriving to inspect every aqueduct and declare himself supreme guardian of the castle pipes, Thrivehaven began returning to its former glory. For one bright, golden week, rebuilding the kingdom felt effortless. Then scouts on the eastern ridge spotted a towering wall of black winter clouds rolling straight toward your sunlit valley.",
        levelRequirement: 30,
        image: "/images/chronicles/chronicle_image_4.webp",
        characters: [
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
            { name: "Valerion", image: "/images/creatures/Valerion.webp" },
        ]
    },
    {
        id: 5,
        title: "Act II: The wall against the storm",
        description: "Winter struck Valoreth like a siege. Icey and Blizzey patrolled the snow-drifted battlements in crystal armor. 'Lovely brisk breeze today,' Icey called through the howling gale, while Blizzey nodded from behind three wool scarves. Below them, The Unfinished crept back toward your new cottages. Afraid of losing everything you had rebuilt, you drove the town through sleepless shifts, only to watch the golden Ether lamps sputter into cold grey ash.\n\nTurtoisy slid a steaming mug across the table and named the Second Law of Ether: magic withers when you refuse to rest. You slowed the pace and the hearths steadied, yet a cold doubt stayed in your chest. Were small daily habits truly enough against a storm this vast? At dawn, golden banners parted the snow, carrying the exact sun-crest torn from Necrion's ledger.",
        levelRequirement: 40,
        image: "/images/chronicles/chronicle_image_5.webp",
        characters: [
            { name: "Icey", image: "/images/creatures/Icey.webp" },
            { name: "Blizzey", image: "/images/creatures/Blizzey.webp" },
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
        ]
    },
    {
        id: 6,
        title: "The guardian and the charter",
        description: "Beneath the moonlit pines, your months of steady persistence awakened Leaf's ancient lineage. Wrapped in emerald light, the little scout rose into Seqoio, a towering forest guardian wielding a rune-carved blade. Watching from the road, Queen Valandriel of the Sunspire Empire stepped forward beneath gilded lanterns. 'You have talent,' she said smoothly. 'Why crawl toward greatness when Sunspire can raise your spires by spring?'\n\nShe offered trade roads, stonework, and endless gold to finish restoring Valoreth, asking only your ring on her Iron Charter: absolute daily perfection, with zero missed targets and zero days of rest. Haunted by how close winter had come to swallowing your walls, you pressed your seal into the wax. Beside you, Seqoio's glowing runes dimmed a shade as he quietly lowered his blade.",
        levelRequirement: 50,
        image: "/images/chronicles/chronicle_image_6.webp",
        characters: [
            { name: "Seqoio", image: "/images/creatures/Seqoio.webp" },
            { name: "Queen Valandriel", image: "/images/creatures/valandriel.webp" },
            { name: "Oaky", image: "/images/creatures/Oaky.webp" },
        ]
    },
    {
        id: 7,
        title: "The city that never slept",
        description: "Under Sunspire's Iron Charter, Thrivehaven gleamed like a jewel at twilight. Stone bridges arched over glowing canals, Vulcana hammered steel at the waterside forge long past midnight, and Flippur steered patrol boats beneath the lanterns, still politely saluting every barge even as exhaustion hollowed out his grin. Every tower sparkled, yet no one sang in the market square.\n\nTurtoisy met you on the canal bridge, took off his spectacles, and spoke without his usual wit. 'Look at your hands,' he said softly. 'You are no longer building a home. You are running from winter, and the Ether is turning brittle.' Before you could answer, a ribbon of violet mist hissed upward through the cobblestones beneath the old castle wing.",
        levelRequirement: 60,
        image: "/images/chronicles/chronicle_image_7.webp",
        characters: [
            { name: "Vulcana", image: "/images/creatures/Vulcana.webp" },
            { name: "Flippur", image: "/images/creatures/Flippur.webp" },
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
        ]
    },
    {
        id: 8,
        title: "The shadow in the archway",
        description: "At moonrise, the black fog did not march from the mountains. It erupted from inside your own citadel. Out of the ruined archway stepped King Necrion, an owl-king wreathed in violet flame and leaning on a horned crystal staff, his eyes burning with a century of sleepless dread.\n\nQueen Valandriel ordered her guards to bolt the inner gates and seize your reclaimed keys. 'Double every quota,' she commanded. 'Crush the curse before it spreads.' Yet Necrion's hollow voice echoed the frantic ink of his copper ledger: 'Never rest. Never miss. Never enough.' Standing in the violet glow, you finally understood how Thrivehaven had lost its keys: Necrion had locked himself inside impossible standards, and by signing the Charter, you had turned the key to his cell.",
        levelRequirement: 70,
        image: "/images/chronicles/chronicle_image_8.webp",
        characters: [
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
            { name: "Queen Valandriel", image: "/images/creatures/valandriel.webp" },
        ]
    },
    {
        id: 9,
        title: "Act III: Emerald fire on the dais",
        description: "'Enough,' you told Valandriel, stepping between her guards and your exhausted town. You drew the Iron Charter from your belt and tore the royal wax in half. The snap rang across the square like thunder. Answering your call, Drakon bounded onto the burning terrace, wings flared wide. 'Nobody scorches my forge,' the crimson dragon growled, 'not even a haunted owl-king.'\n\nDrakon unleashed a roaring torrent of emerald flame straight into Necrion's violet storm. The blast lit the mountain sky and tore open the fog around the battlements, revealing the shadow horde massing against your restored walls. On the rune-carved dais, Necrion raised his staff for one final surge aimed directly at the heart of Castle Valoreth.",
        levelRequirement: 80,
        image: "/images/chronicles/chronicle_image_9.webp",
        characters: [
            { name: "Drakon", image: "/images/creatures/Drakon.webp" },
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
        ]
    },
    {
        id: 10,
        title: "The stand of the five",
        description: "At the breached gate, you stepped forward in golden armor and crimson cloak. Beside you stood Drakon with emerald sparks dripping from his jaws, Rockie planting his shield with unshakable calm, Sparky crackling with lightning and already half a step ahead of your command, and Leaf gripping his trusty blade as the great red hearth-dragon blazed overhead. In that moment, the Third Law of Ether blazed clear: magic shatters under fear, yet holds forever under honest rhythm.\n\nYou marched through the breaking storm to the dais and lowered your sword. Necrion's clawed hand trembled over his hundred-task ledger. 'If I stop,' he whispered, 'everything falls.' You gently closed the book and offered him one steady daily promise instead. 'Not if we build it together,' you answered. Around the walls, the violet storm dissolved into silver dawn.",
        levelRequirement: 90,
        image: "/images/chronicles/chronicle_image_10.webp",
        characters: [
            { name: "Drakon", image: "/images/creatures/Drakon.webp" },
            { name: "Rockie", image: "/images/creatures/Rockie.webp" },
            { name: "Sparky", image: "/images/creatures/Sparky.webp" },
            { name: "Leaf", image: "/images/creatures/Leaf.webp" },
        ]
    },
    {
        id: 11,
        title: "Epilogue: Thrivehaven restored",
        description: "Morning sunlight poured across Castle Valoreth, restored at last to its former glory: winding river bridges, bustling market roofs, high cathedral spires, and open gates shining against the green mountains. Thrivehaven had lost its keys, and your steady daily habits had forged every one of them anew. Seeing a kingdom standing tall without chains or panic, Queen Valandriel dipped her golden banner in quiet respect and rode north toward Sunspire.\n\nBeneath the ivy-draped archway, your companions gathered on the warm cobblestones. Necrion now wears spectacles in the Royal Library as Valoreth's slightly embarrassed Shadow scholar, gently reminding overzealous knights to sleep on time. 'Five honest habits, then tea,' Turtoisy approved, pouring a fresh cup. The keys to Thrivehaven are finally yours, earned steadily, honestly, and one ordinary morning at a time.",
        levelRequirement: 100,
        image: "/images/chronicles/chronicle_image_11.webp",
        characters: [
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
            { name: "Flippur", image: "/images/creatures/Flippur.webp" },
            { name: "Queen Valandriel", image: "/images/creatures/valandriel.webp" },
        ]
    }
];

export function getCurrentChapter(level: number): Chapter {
    const chapter = CHRONICLES_DATA.slice().reverse().find(chapter => level >= chapter.levelRequirement);
    return chapter || CHRONICLES_DATA[0] as Chapter;
}

export function getNextChapter(level: number): Chapter | null {
    return CHRONICLES_DATA.find(chapter => chapter.levelRequirement > level) || null;
}
