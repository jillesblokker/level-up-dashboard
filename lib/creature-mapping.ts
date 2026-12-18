export interface CreatureDefinition {
    id: string; // Achievement ID (e.g., '001')
    name: string; // Display name (e.g., 'Flamio')
    filename: string; // Filename (e.g., 'Flamio.png')
    type: 'fire' | 'water' | 'earth' | 'nature' | 'ice' | 'monster' | 'special';
    greetings: string[]; // Random greetings
    scale: number; // Scale factor (default 1.0)
    loreTitle?: string; // Honorary job/role title (e.g. 'Sewer master', 'Fortress builder')
    defaultClass?: 'Tank' | 'Mage' | 'Alchemist' | 'Scout'; // Default specialization
}

export const CREATURE_DEFINITIONS: Record<string, CreatureDefinition> = {
    // Fire Creatures
    '001': {
        id: '001',
        name: 'Flamio',
        filename: 'Flamio.webp',
        type: 'fire',
        loreTitle: 'Forge apprentice',
        defaultClass: 'Tank',
        greetings: [
            "Forgive the soot, sovereign. Shall we strike the iron while the kettle's warm?",
            "One steady bellows-pump at a time. Yesterday's rust shifts quicker than one expects.",
            "Mind the rug—I only singed two corners this morning. Ready for the first quest?"
        ],
        scale: 0.8
    },
    '002': {
        id: '002',
        name: 'Embera',
        filename: 'Embera.webp',
        type: 'fire',
        loreTitle: 'Hearth keeper',
        defaultClass: 'Alchemist',
        greetings: [
            "Do sit down, traveler. I've kept fresh ginger tea hot and ignored tomorrow's worries.",
            "Gentle heat simmers best. Rushing the broth merely ruins a respectable saucepan.",
            "A tidy grate and five quiet ticks on the ledger: that's proper winter craft."
        ],
        scale: 0.9
    },
    '003': {
        id: '003',
        name: 'Vulcana',
        filename: 'Vulcana.webp',
        type: 'fire',
        loreTitle: 'Pyromancer',
        defaultClass: 'Mage',
        greetings: [
            "The magma pipes look wonderfully dramatic today—though mostly they're complaining about limescale.",
            "Channel that fire into quiet reading rather than singeing the curtains, please.",
            "Even prophecies are vastly more accurate after a modest breakfast."
        ],
        scale: 1.1
    },

    // Water Creatures
    '004': {
        id: '004',
        name: 'Dolphio',
        filename: 'Dolphio.webp',
        type: 'water',
        loreTitle: 'River courier',
        defaultClass: 'Scout',
        greetings: [
            "Afternoon! Have you actually poured a glass of water yet, or just thought fondly about it?",
            "Catch the current cleanly—thrashing about only splashes the postman.",
            "Race you to the stone bridge—gentleman's rules, no diving over the railings."
        ],
        scale: 0.8
    },
    '005': {
        id: '005',
        name: 'Divero',
        filename: 'Divero.webp',
        type: 'water',
        loreTitle: 'Deep alchemist',
        defaultClass: 'Alchemist',
        greetings: [
            "Remarkably peaceful twenty fathoms down. Nobody asks you to check an urgent scroll there.",
            "Gathered fresh moon-kelp for the Apotheca before the crabs noticed.",
            "Let surface chatter drift away; deep work likes silence and waterproof boots."
        ],
        scale: 0.9
    },
    '006': {
        id: '006',
        name: 'Flippur',
        filename: 'Flippur.webp',
        type: 'water',
        loreTitle: 'Reef warden',
        defaultClass: 'Tank',
        greetings: [
            "Waves rarely ask permission before crashing, so I simply keep my collar dry and carry on.",
            "A dignified defence handles rough tides without spilling one's tea.",
            "Yesterday was choppy? Quite. Today's water looks distinctly calmer."
        ],
        scale: 1.1
    },

    // Nature Creatures
    '007': {
        id: '007',
        name: 'Leaf',
        filename: 'Leaf.webp',
        type: 'nature',
        loreTitle: 'Botanical alchemist',
        defaultClass: 'Alchemist',
        greetings: [
            "Every solemn oak began as an acorn that refused to panic before Tuesday.",
            "Roots do their finest work underground where nobody is keeping score.",
            "I've pruned the library honeysuckle—only lost one slipper in the mulch."
        ],
        scale: 0.7
    },
    '008': {
        id: '008',
        name: 'Oaky',
        filename: 'Oaky.webp',
        type: 'nature',
        loreTitle: 'Grove sentinel',
        defaultClass: 'Tank',
        greetings: [
            "Hrummm... Deep roots ignore rude gales. Do remember to rotate your shoulders hourly.",
            "A proper forest isn't rushed before supper, my friend.",
            "Lean against my bark if today feels heavy—we're in no tearing hurry."
        ],
        scale: 1.0
    },
    '009': {
        id: '009',
        name: 'Seqoio',
        filename: 'Seqoio.webp',
        type: 'nature',
        loreTitle: 'Druid archmage',
        defaultClass: 'Mage',
        greetings: [
            "My rings record three centuries of travelers. The quiet ones who return on dull Thursdays always arrive.",
            "Knowledge gathered neatly each morning saves dreadful panic come frost.",
            "Nature wastes nothing—except, possibly, chestnuts thrown by overly excitable squirrels."
        ],
        scale: 1.2
    },

    // Earth Creatures
    '010': {
        id: '010',
        name: 'Rockie',
        filename: 'Rockie.webp',
        type: 'earth',
        loreTitle: 'Daisy gardener',
        defaultClass: 'Scout',
        greetings: [
            "Clink-clank! Notice the fresh pink daisy tucked above my ear—strictly non-structural, purely morale.",
            "Granite walls keep winter out; small wildflowers keep one civilised.",
            "One paving stone before lunch, another after tea. That's proper masonry."
        ],
        scale: 0.8
    },
    '011': {
        id: '011',
        name: 'Buldour',
        filename: 'Buldour.webp',
        type: 'earth',
        loreTitle: 'Fortress builder',
        defaultClass: 'Tank',
        greetings: [
            "Stop sharpening your pencils, sovereign—ink one modest cornerstone first.",
            "Mortar set cleanly at breakfast holds better than heroic mud piled at midnight.",
            "A firm foundation spares one an embarrassing conversation with the roof."
        ],
        scale: 1.0
    },
    '012': {
        id: '012',
        name: 'Montano',
        filename: 'Montano.webp',
        type: 'earth',
        loreTitle: 'Mountain vanguard',
        defaultClass: 'Tank',
        greetings: [
            "Good posture beats picking up a boulder the size of an innkeeper's barn, I've learned.",
            "Three modest stones hoisted cleanly—and both knees are still speaking to me.",
            "Carry your duties steadily, and leave the heroics to restless squirrels."
        ],
        scale: 1.2
    },

    // Ice Creatures
    '013': {
        id: '013',
        name: 'Icey',
        filename: 'Icey.webp',
        type: 'ice',
        loreTitle: 'Glacier scout',
        defaultClass: 'Scout',
        greetings: [
            "Cluttered schedules melt fastest when examined in crisp daylight.",
            "Keep your appointments tidy and your waistcoat dry. Everything else is commentary.",
            "Three plain tasks ticked cleanly—far neater than twenty written in a fit of ambition."
        ],
        scale: 0.8
    },
    '014': {
        id: '014',
        name: 'Hailey',
        filename: 'Hailey.webp',
        type: 'ice',
        loreTitle: 'Frostweaver',
        defaultClass: 'Mage',
        greetings: [
            "Even a snowflake is merely water that took the trouble to organize itself properly.",
            "A quiet winter study clears away three weeks of unnecessary dithering.",
            "Steady hand, gentle pace—magic rather dislikes being shouted at."
        ],
        scale: 0.9
    },
    '015': {
        id: '015',
        name: 'Blizzey',
        filename: 'Blizzey.webp',
        type: 'ice',
        loreTitle: 'Polar guardian',
        defaultClass: 'Tank',
        greetings: [
            "Blizzard? Nonsense—merely a brisk breeze with mild snow etiquette.",
            "Do button your coat near the north bridge; my thick fur takes most of the draught.",
            "Cold air wakes the mind nicely—provided someone remembered the woollen socks."
        ],
        scale: 1.1
    },

    // Electric Creatures
    '016': {
        id: '016',
        name: 'Sparky',
        filename: 'Sparky.webp',
        type: 'special',
        loreTitle: 'Ether dynamo',
        defaultClass: 'Scout',
        greetings: [
            "Terribly sorry about the static—shaking hands may lightly toast your pocket watch.",
            "I've tried sprinting before tea; now I pace myself like a respectable tortoise.",
            "Two honest sparks beat one theatrical bolt that lands in the duck pond."
        ],
        scale: 0.8
    },
    '017': {
        id: '017',
        name: 'Boulty',
        filename: 'Boulty.webp',
        type: 'special',
        loreTitle: 'Storm striker',
        defaultClass: 'Tank',
        greetings: [
            "Right then—which dreary chore needs politely dismantling before elevenses?",
            "Tackle the awkward task first; the rest of the morning feels like holiday afterward.",
            "Nothing clears stuffy fog faster than stepping up cleanly—and dry boots."
        ],
        scale: 1.0
    },
    '018': {
        id: '018',
        name: 'Voulty',
        filename: 'Voulty.webp',
        type: 'special',
        loreTitle: 'Arcane engineer',
        defaultClass: 'Mage',
        greetings: [
            "Ether output reading precisely 240 volts of calm follow-through. Most satisfactory.",
            "Empires rarely fail from lack of speeches—usually from loose bolts and skipped sleep.",
            "My copper coils purr smoothly whenever you honour a plain routine."
        ],
        scale: 1.2
    },
    '019': {
        id: '019',
        name: 'Crypto',
        filename: 'Crypto.webp',
        type: 'special',
        loreTitle: 'Cipher guardian',
        defaultClass: 'Tank',
        greetings: [
            "Those ledgers of Necrion's weren't cursed at all—just terribly cramped handwriting.",
            "Thick scales and reasonable deadlines: that is the secret to centuries of composure.",
            "Every small check-mark sets another stone safely inside the cipher vault."
        ],
        scale: 1.0
    },

    // Dragon Achievements (101-103)
    '101': {
        id: '101',
        name: 'Drakon',
        filename: 'Drakon.webp',
        type: 'fire',
        loreTitle: 'Sky scout',
        defaultClass: 'Scout',
        greetings: [
            "Whoever left the forge chimney draughty yesterday owes an ancient wyrm an apology.",
            "The high clouds are clear—though I still maintain a nap atop warm soot is vastly under-rated.",
            "A dragon rarely bothers to fly for less than five honest morning habits."
        ],
        scale: 1.2
    },
    '102': {
        id: '102',
        name: 'Fireon',
        filename: 'Fireon.webp',
        type: 'fire',
        loreTitle: 'Citadel warmage',
        defaultClass: 'Mage',
        greetings: [
            "The sanctum braziers glow nicely—no need to burn the library drapes proving a point.",
            "Calm, measured flame outlasts frantic bonfires every season.",
            "Ancient dragonfire prefers punctuality and dry tinder."
        ],
        scale: 1.2
    },
    '103': {
        id: '103',
        name: 'Valerion',
        filename: 'Valerion.webp',
        type: 'fire',
        loreTitle: 'Sewer master',
        defaultClass: 'Tank',
        greetings: [
            "I am Valerion! Dragon Lord of Valoreth and dutiful overseer of the realm aqueducts.",
            "A kingdom cannot stand if its drains back up. True sovereignty tends to the plumbing!",
            "Your streak shakes the mountains, yet kindly check the cistern valves before bedtime."
        ],
        scale: 1.3
    },

    // Turtle Milestones (104-106)
    '104': {
        id: '104',
        name: 'Shello',
        filename: 'Shello.webp',
        type: 'water',
        loreTitle: 'Harbor scout',
        defaultClass: 'Scout',
        greetings: [
            "The skyship docks are orderly today—only one seagull tried to unionize the warehouse.",
            "Keep your shell brushed and one eye on the wind sock. Opportunity docks gently.",
            "An unhurried glide seldom collides with the pier."
        ],
        scale: 0.9
    },
    '105': {
        id: '105',
        name: 'Turtlo',
        filename: 'Turtlo.webp',
        type: 'water',
        loreTitle: 'Aegis defender',
        defaultClass: 'Tank',
        greetings: [
            "Steady yourself, friend. A good shield knows when to march and when to lower its rim.",
            "Beneath this carapace, urgent panics sound pleasantly muffled.",
            "Gentleness paired with stubborn persistence rarely loses an argument with time."
        ],
        scale: 1.0
    },
    '106': {
        id: '106',
        name: 'Turtoisy',
        filename: 'Turtoisy.webp',
        type: 'water',
        loreTitle: 'Ancient sage',
        defaultClass: 'Mage',
        greetings: [
            "Three centuries of ambling confirmed it: 0.01 mph still reaches London eventually.",
            "Do put the kettle on before attempting wisdom; hasty philosophy tastes sour.",
            "Seven virtues are noble, yet knowing when to turn off the lamp is the eighth."
        ],
        scale: 1.2
    },

    // Special/Monster Creatures
    '201': {
        id: '201',
        name: 'Drakon',
        filename: 'Drakon.webp',
        type: 'monster',
        loreTitle: 'Abyssal drake',
        defaultClass: 'Tank',
        greetings: [
            "If this concerns a chimney draught or an unpaid plumber's bill, speak quickly.",
            "I didn't rise from the furnace merely to watch someone skip breakfast.",
            "Warm embers, closed shutters, steady discipline—now that deserves respect."
        ],
        scale: 1.3
    },
    '000': {
        id: '000',
        name: 'Necrion',
        filename: 'Necrion.webp',
        type: 'special',
        loreTitle: 'Shadow scholar',
        defaultClass: 'Mage',
        greetings: [
            "Kindly ignore the old crown marks on the cellar books—my scheduling ideas were admittedly dreadful.",
            "Five modest daily routines keep one's soul vastly tidier than twenty desperate vows.",
            "Between us, chamomile tea solved half the darkness I spent forty years lecturing about."
        ],
        scale: 1.0
    },

    // Animals
    '901': {
        id: '901',
        name: 'Wooly Sheep',
        filename: 'sheep.webp',
        type: 'nature',
        loreTitle: 'Meadow artisan',
        defaultClass: 'Alchemist',
        greetings: [
            "Baaa... terribly sweet clover by the fence today. Must one hurry anywhere at all?",
            "No fuss, no calendar alerts—merely chewing grass and supplying respectable knitwear.",
            "You look remarkably tense, sovereign. Have you considered staring blankly at a buttercup?"
        ],
        scale: 0.85
    },
    '902': {
        id: '902',
        name: 'Wild Horse',
        filename: 'horse.webp',
        type: 'nature',
        loreTitle: 'Realm courier',
        defaultClass: 'Scout',
        greetings: [
            "Neigh! Saddle's brushed and hooves are tidy—say the word and we'll make the border by tea.",
            "A brisk morning canter clears more gloom than six speeches about willpower.",
            "Head held up, stride steady—unless someone leaves sugar cubes on the porch."
        ],
        scale: 1.25
    },
    '903': {
        id: '903',
        name: 'Happy Penguin',
        filename: 'penguin.webp',
        type: 'ice',
        loreTitle: 'Slide master',
        defaultClass: 'Scout',
        greetings: [
            "I maintain that tobogganing in formal evening wear is both practical and dignified.",
            "Twenty dry steps uphill, then a proper slide back down—balance in all things.",
            "Notice the cravat? Found it by the canal bridge. Frankly suits me."
        ],
        scale: 0.70
    }
};
