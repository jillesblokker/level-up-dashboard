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
        title: "Act I: The grey fog of Tuesday",
        description: "Thrivehaven was not conquered by armies. It simply lost its keys. A thick grey fog — which Archmage Turtoisy seriously calls The Unfinished — hung over Castle Valoreth's broken courtyard like a pile of unpaid bills. Deep under the locked vaults, King Necrion's old shadow slept, growing slowly on forgotten promises. Then you checked off your first real-world habit. A bright golden spark of Ether cut right through the rain. Turtoisy looked over his glasses and put the kettle on. 'Aha,' he said. 'So Ether only listens to real effort. One small promise kept clears one stone. Try not to lose the rhythm before Friday.'",
        levelRequirement: 1,
        image: "/images/chronicles/chronicle_image_1.webp",
        characters: [
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
        ]
    },
    {
        id: 2,
        title: "The first witness",
        description: "Two weeks of small daily habits thinned the fog. Soon, an Elemental Companion stepped out of the bushes, sniffed your freshly swept courtyard, and decided you might actually be reliable. Turtoisy wrote the First Law of Ether on the library board: you cannot buy, beg, or wish for Ether. It only comes from real human follow-through. Every time your daily habits made you stronger in real life, your companion soaked up the extra energy — growing a little bigger every morning you didn't hit snooze twice.",
        levelRequirement: 10,
        image: "/images/chronicles/chronicle_image_2.webp",
        characters: [
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
            { name: "Flamio", image: "/images/creatures/Flamio.webp" },
        ]
    },
    {
        id: 3,
        title: "Strange clues under the stones",
        description: "With your habit gold paying for repairs, Rockie and Buldour carried heavy stones to the north gate. They only stopped twice to argue about whether pink daisies counted as real building materials. Inside the old vault, you swept away the dust and found two odd clues. First, an iron floor grate under the blacksmith chimney that was letting out warm, loud snores. Second, King Necrion's old copper notebook. Its early pages were neat and almost cheerful. Necrion hadn't summoned monsters to Valoreth — he had once written a daily habit list twice as long as yours.",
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
        title: "A strange crowd arrives",
        description: "News of dry roofs and on-time bakers travels fast in a foggy land. Turtoisy unlocked ancient summoning cards and called lost citizens home. Minotaurs with surprisingly polite manners arrived, along with water scholars and Valerion — who showed up uninvited and immediately named himself Chief Water Pipe Inspector. Whenever you finished your daily habits, your citizens farmed the fields and chopped wood with quiet pride. For a moment, rebuilding Thrivehaven felt almost easy. Then winter hit.",
        levelRequirement: 30,
        image: "/images/chronicles/chronicle_image_4.webp",
        characters: [
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
            { name: "Valerion", image: "/images/creatures/Valerion.webp" },
        ]
    },
    {
        id: 5,
        title: "Act II: The winter slump",
        description: "Winter arrived like an uninvited cousin who complains about the heating. Icey and Blizzey stood guard in wool scarves, insisting a snowstorm was just 'a cool breeze,' while The Unfinished crept back toward the closed bakery. That was when you learned the Second Law of Ether. Pushing your citizens through endless work shifts without rest didn't double the magic — it burned it into dull grey ash. Keeping the castle warm meant lighting your daily streak fires cleanly, then actually stopping for tea when night fell.",
        levelRequirement: 40,
        image: "/images/chronicles/chronicle_image_5.webp",
        characters: [
            { name: "Icey", image: "/images/creatures/Icey.webp" },
            { name: "Blizzey", image: "/images/creatures/Blizzey.webp" },
        ]
    },
    {
        id: 6,
        title: "Queen Valandriel's deal",
        description: "Queen Valandriel of the Sunspire Empire rode through your repaired gates with shiny lanterns and a very scary-looking contract. Impressed by evolved companions like Oaky and Seqoio, she offered trade roads and rare potion recipes — in exchange for a strict 'Daily Target of Perfection.' On the surface, it looked like a huge win. Under the floorboards, though, you noticed her royal stamp had the exact same pattern as King Necrion's old notebook. And under the blacksmith chimney, the warm floor grate began to shake in its sleep.",
        levelRequirement: 50,
        image: "/images/chronicles/chronicle_image_6.webp",
        characters: [
            { name: "Queen Valandriel", image: "/images/creatures/valandriel.webp" },
            { name: "Oaky", image: "/images/creatures/Oaky.webp" },
            { name: "Seqoio", image: "/images/creatures/Seqoio.webp" },
        ]
    },
    {
        id: 7,
        title: "Running too hot",
        description: "Under Sunspire's strict targets, Thrivehaven looked shiny from the outside. Ignisio and Vulcana kept the forge roaring past midnight. Flippur ran the watermills until the gears screamed. Every wall sparkled — yet Turtoisy quietly stopped smiling. The harder the outer towers worked without a break, the thicker the dark smoke grew in the cellars. Citizens started snapping at each other over missing spoons. By trying to master every single habit at once, you were feeding the exact same stress that had broken Valoreth the first time.",
        levelRequirement: 60,
        image: "/images/chronicles/chronicle_image_7.webp",
        characters: [
            { name: "Ignisio", image: "/images/creatures/Fireon.webp" },
            { name: "Vulcana", image: "/images/creatures/Vulcana.webp" },
            { name: "Flippur", image: "/images/creatures/Flippur.webp" },
            { name: "Turtoisy", image: "/images/creatures/Turtoisy.webp" },
        ]
    },
    {
        id: 8,
        title: "The locked gates",
        description: "At sunset, the black fog burst out — not from outside the city, but straight up through the castle drains, nearly clogging Valerion's favorite pipes. Panic filled the town square. Valandriel ordered the inner vault locked and claimed Necrion's dark monster had broken free, demanding double targets to fight it back. Yet when the fog curled around your watchtower, it didn't roar. It only whispered the same tired line from Necrion's notebook: 'Why couldn't you finish all twenty habits before noon?'",
        levelRequirement: 70,
        image: "/images/chronicles/chronicle_image_8.webp",
        characters: [
            { name: "Queen Valandriel", image: "/images/creatures/valandriel.webp" },
            { name: "Valerion", image: "/images/creatures/Valerion.webp" },
        ]
    },
    {
        id: 9,
        title: "Act III: What slept under the floor",
        description: "With the Sunspire seals cracking and Valandriel getting ready to leave town, you unlocked the floor grate under the forge — and dropped straight into the big twist. Woken up by falling dust and a cold draft on his nose, the 'chimney vent' uncurled into Drakon: a very grumpy ancient dragon who had been napping on the warm stones since Chapter 3. One annoyed sneeze of bright white fire blew away the shadow beasts. Behind them sat no evil demon — just a small wooden office packed with crumpled, unfinished calendars.",
        levelRequirement: 80,
        image: "/images/chronicles/chronicle_image_9.webp",
        characters: [
            { name: "Drakon", image: "/images/creatures/Drakon.webp" },
            { name: "Queen Valandriel", image: "/images/creatures/valandriel.webp" },
        ]
    },
    {
        id: 10,
        title: "The burnout king",
        description: "King Necrion had never lost to an outside monster. Years ago, obsessed with making Valoreth perfect, he banned rest days, doubled his own goals every month, and tried to force Ether faster than any human could handle. Eventually, his tired mind broke into the grey fog you spent ten chapters fighting. Standing in front of him in the dusty vault, you didn't swing a sword. You crossed out his impossible list of a hundred chores, handed him a simple five-habit card and a mug of warm tea, and invited the old king back upstairs.",
        levelRequirement: 90,
        image: "/images/chronicles/chronicle_image_10.webp",
        characters: [
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
            { name: "Drakon", image: "/images/creatures/Drakon.webp" },
        ]
    },
    {
        id: 11,
        title: "Epilogue: The shadow in glasses",
        description: "Thrivehaven now stands clear against the morning sky. It was built not on panic, but on small promises you can actually keep on a rainy Wednesday. Necrion now wears reading glasses in the Royal Library as Valoreth's slightly embarrassed 'Shadow scholar,' gently reminding over-excited knights to go to bed on time. Drakon insists the forge chimney is his legal home, Valerion keeps the water pipes running perfectly, and Castle Valoreth is yours — earned steadily, honestly, and with plenty of room left for tea.",
        levelRequirement: 100,
        image: "/images/chronicles/chronicle_image_11.webp",
        characters: [
            { name: "King Necrion", image: "/images/creatures/Necrion.webp" },
            { name: "Drakon", image: "/images/creatures/Drakon.webp" },
            { name: "Valerion", image: "/images/creatures/Valerion.webp" },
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
