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
        title: "Act I: The spark on the road",
        description: "Thrivehaven was not conquered by armies. It simply lost its keys. A heavy grey mist called The Unfinished settled over Castle Valoreth's broken towers, locking its gates and leaving every lantern cold. Then you kept your first small real-world habit. On the rocky path below the shattered wall, a bright golden spark of Ether flared to life, turning the first rusted lock against the rain.\n\nArchmage Turtoisy peered over his spectacles and calmly set a kettle over the new ember. 'Fascinating,' he murmured. 'Ether ignores grand speeches and listens only to honest effort. Keep one small vow, reclaim one key, clear one stone.' High above the courtyard, though, a single violet flame blinked awake behind the castle's dark windows, as if something old had heard the lock turn.",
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
        description: "Two weeks of steady mornings thinned the fog along the outer ridge. Sunlight broke through the mossy arches of the old orchard, and out stepped Leaf, a small green bear clutching a wooden dagger he insisted was strictly regulation length. He inspected your freshly swept courtyard, gave a solemn salute, and announced himself captain of the garden watch.\n\nTurtoisy chalked the First Law of Ether onto the library slate: you cannot buy or wish a kingdom back to life, only earn it day by day. Every morning you kept your rhythm, Leaf stood a little taller at the gate. Yet when dusk settled over the repaired flagstones, a low, steady rumble vibrated up through his boots from somewhere far beneath the hearth.",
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
        description: "Your daily habits forged the next keys to the realm, funding timber, mortar, and iron. Villagers returned to plow the valley fields while Rockie hauled cut stone to the north wall, quietly tucking wild daisies between the battlements whenever Buldour looked away. Beside them, the unlocked blacksmith's forge roared back to life, ringing out across the hills for the first time in a century.\n\nClearing rubble from the collapsed cellar, you unearthed King Necrion's copper ledger. Its opening pages were neat, hopeful, and filled with modest daily vows much like your own. Toward the back, the handwriting grew cramped and frantic, until the final page was ripped cleanly out, leaving only half a stamped golden sun-crest that did not belong to Valoreth.",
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
        description: "Word of mended roofs and warm bakeries traveled swiftly across the frontier. Powered by your steady daily habits, Turtoisy turned the recovered vault key in the ancient crystal summoning chest. Twin torrents of fire and water burst upward, calling lost citizens home: a remarkably polite minotaur who bowed to the doorway and an eager red cyclops who immediately offered to alphabetize the armory.\n\nWith Valerion arriving to inspect every aqueduct and claim supreme authority over the castle pipes, Thrivehaven began returning to its former glory. For a brief, golden week, rebuilding the kingdom felt effortless. Then scouts on the eastern ridge spotted a towering wall of black winter clouds rolling straight toward your sunlit valley.",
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
        description: "Winter struck Valoreth like a siege. Icey and Blizzey patrolled the snow-drifted battlements in crystal armor, cheerfully insisting that the howling blizzard was merely a brisk breeze, while The Unfinished crept back toward your newly built cottages. Desperate to keep the hearths burning, you drove the town through sleepless shifts, only to watch the golden Ether lamps sputter into cold ash.\n\nTurtoisy poured two mugs of hot tea and shared the Second Law: Ether withers when you refuse to rest. You slowed the pace, and the hearths steadied, yet doubt lingered in your chest. Were quiet daily habits truly enough to save a kingdom? At dawn, golden banners parted the snowstorm, carrying the exact sun-crest torn from Necrion's ledger.",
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
        description: "Beneath the moonlit pines, your months of persistence awakened Leaf's ancient lineage. Wrapped in emerald light, he rose into Seqoio, a towering forest guardian bearing a rune-carved blade. Watching from the road, Queen Valandriel of the Sunspire Empire smiled behind her lantern-lit retinue and stepped forward with an offer.\n\nShe promised Sunspire gold, stone bridges, and master trade routes to finish restoring Valoreth before spring, asking only that you sign her Iron Charter: absolute daily perfection, with zero missed targets and zero days of rest. Haunted by how close winter had come to breaking your walls, you pressed your ring into the wax. Beside you, Seqoio slowly lowered his glowing blade in silent warning.",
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
        description: "Under Sunspire's Iron Charter, Thrivehaven gleamed like a jewel at twilight. Arched stone bridges spanned luminous canals, Vulcana hammered steel at the waterside forge long past midnight, and Flippur steered patrol boats beneath the lanterns, still politely saluting every barge even as exhaustion dulled his grin.\n\nYet the laughter vanished from the market square. Turtoisy closed his ledger in quiet grief and confronted you on the bridge: chasing every ambition at once without breathing room was not strengthening Valoreth, it was hollowing it out. Before you could answer, a ribbon of violet mist curled upward through the cobblestones beneath the old castle wing.",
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
        description: "At moonrise, the black fog did not march from the mountains. It erupted from inside your own citadel. Out of the ruined archway stepped King Necrion, an owl-king wreathed in violet flame and leaning on a horned crystal staff, his eyes burning with a century of sleepless fury.\n\nQueen Valandriel ordered the inner gates bolted and demanded you double every daily quota to beat the curse back. Yet as Necrion's cold voice rolled across the courtyard, it did not snarl like a beast. It echoed the frantic, broken ink of his own copper ledger: 'Never rest. Never miss. Never enough.' Standing in the violet glow, you finally understood how Thrivehaven had lost its keys: Necrion had locked himself inside impossible standards, and the Iron Charter was waking that same ghost.",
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
        description: "While Valandriel's banners fell back toward the treasury, you drew the Iron Charter from your belt and tore the royal wax in half. The sound cracked across the square like thunder. Answering your call, Drakon bounded onto the burning terrace, furious that an ancient owl-king had dared scorch his favorite forge.\n\nWith a defiant roar, the crimson dragon unleashed a torrent of emerald flame straight into Necrion's violet storm. The clash lit the mountain sky and shattered the creeping fog around the battlements, exposing the shadow horde massing against your restored walls. On the rune-carved dais, Necrion raised his staff for one final surge aimed directly at the heart of Castle Valoreth.",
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
        description: "At the breached gate, you stepped forward in golden armor and crimson cloak. Beside you stood Drakon with emerald sparks dripping from his jaws, Rockie holding his shield with unshakable calm, Sparky crackling with lightning and already leaning half a second ahead of your command, and Leaf gripping his trusty blade as the great red hearth-dragon blazed overhead.\n\nYou did not meet Necrion with panic or ruthless perfection. You held the line with the quiet, stubborn discipline forged across ninety levels of ordinary mornings. Reaching the dais, you lowered your sword, shattered his impossible hundred-task curse, and offered the exhausted king one simple, honest promise instead. Around the walls, the violet storm broke into silver dawn.",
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
        description: "Morning sunlight poured across Castle Valoreth, restored at last to its former glory: winding river bridges, bustling market roofs, high cathedral spires, and open gates shining against the green mountains. Thrivehaven had lost its keys, and your steady daily habits had forged every one of them anew. Seeing a kingdom standing tall without chains or fear, Queen Valandriel dipped her golden banner in quiet respect and rode north toward Sunspire.\n\nBeneath the ivy-draped archway, your companions gathered on the warm cobblestones. Necrion now wears spectacles in the Royal Library as Valoreth's slightly embarrassed Shadow scholar, gently reminding overzealous knights to sleep on time. Valerion still inspects every pipe, Turtoisy keeps the kettle warm, and the keys to Thrivehaven are finally yours: earned steadily, honestly, and one kept promise at a time.",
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
