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
            "Sorry about the ash, boss. Shall we get started while the kettle is warm?",
            "One steady spark at a time. Yesterday's rust comes off faster than you'd think.",
            "Watch the rug — I only burned two corners this morning. Ready for your first quest?"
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
            "Come sit down, traveler. I made fresh ginger tea and ignored tomorrow's worries.",
            "Low heat cooks best. Rushing the soup only ruins a good pot.",
            "A clean fireplace and five quiet checks on your list — that is how you win winter."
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
            "The lava pipes look very dramatic today — mostly because they're noisy and need cleaning.",
            "Put that fire into quiet reading instead of burning the curtains, please.",
            "Even magic predictions are much more accurate after a proper breakfast."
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
            "Afternoon! Have you actually poured a glass of water yet, or just thought nicely about it?",
            "Swim with the river — splashing around wildly only gets the mailman wet.",
            "Race you to the stone bridge — fair rules, no jumping over the railings."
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
            "Very peaceful down at the bottom of the sea. Nobody asks you to check an urgent message there.",
            "Picked fresh sea herbs for the potion shop before the crabs noticed.",
            "Let surface noise float away. Deep focus likes quiet water and good boots."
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
            "Waves never ask permission before crashing, so I just keep my collar dry and carry on.",
            "A calm shield handles rough tides without spilling your tea.",
            "Yesterday was rough? Fair enough. Today's water looks much calmer."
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
            "Every big oak tree started as an acorn that refused to panic before Tuesday.",
            "Roots do their best work underground where nobody is keeping score.",
            "I trimmed the library vines — and only lost one slipper in the dirt."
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
            "Hrummm... Deep roots ignore strong winds. Remember to roll your shoulders once an hour.",
            "A real forest is never rushed before dinner, my friend.",
            "Lean against my bark if today feels heavy — we're in no big hurry."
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
            "I have watched three hundred years of travelers. The quiet ones who show up on boring Thursdays always win.",
            "Learning a little bit each morning saves you a lot of panic when winter arrives.",
            "Nature wastes nothing — except maybe nuts thrown by overly excited squirrels."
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
            "Clink-clank! Notice the fresh pink daisy behind my ear — not a building material, just good for morale.",
            "Stone walls keep winter out. Little wildflowers keep us polite.",
            "One stone before lunch, another after tea. That is how you build a castle."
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
            "Stop sharpening your pencils, boss — draw one simple line first.",
            "One brick placed cleanly at breakfast holds better than ten bricks rushed at midnight.",
            "A solid base saves you from a very awkward talk with the roof later."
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
            "Good form beats trying to lift a boulder the size of a barn, I've learned.",
            "Three sensible stones lifted cleanly — and both of my knees are still talking to me.",
            "Carry your work steadily, and leave the showing off to nervous squirrels."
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
            "Messy plans clear up fast when you look at them in fresh morning light.",
            "Keep your list tidy and your jacket dry. Everything else can wait.",
            "Three simple tasks checked off cleanly beats twenty written in a moment of excitement."
        ],
        scale: 0.8
    },
    '014': {
        id: '014',
        name: 'Blizzey',
        filename: 'Blizzey.webp',
        type: 'ice',
        loreTitle: 'Polar guardian',
        defaultClass: 'Tank',
        greetings: [
            "Snowstorm? Nonsense — just a cool breeze with polite snowflakes.",
            "Zip up your coat near the north bridge. My thick fur blocks most of the wind.",
            "Cold air wakes your brain right up — as long as someone remembered warm socks."
        ],
        scale: 1.1
    },
    '015': {
        id: '015',
        name: 'Hailey',
        filename: 'Hailey.webp',
        type: 'ice',
        loreTitle: 'Frostweaver',
        defaultClass: 'Mage',
        greetings: [
            "Even a snowflake is just water that took a moment to organize itself.",
            "One quiet hour of focus beats three weeks of putting things off.",
            "Steady hand, calm pace — magic really hates being yelled at."
        ],
        scale: 0.9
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
            "Really sorry about the static — shaking hands might lightly toast your watch.",
            "I tried sprinting before tea. Now I pace myself like a sensible tortoise.",
            "Two honest sparks beat one giant bolt that lands in the duck pond."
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
            "Alright then — which boring chore are we knocking out before lunch?",
            "Finish the annoying task first, and the rest of the morning feels like a holiday.",
            "Nothing clears morning fog faster than just starting — and wearing dry boots."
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
            "Ether meter reads exactly 240 volts of calm follow-through. Very nice.",
            "Empires rarely fail from bad speeches — usually from loose bolts and skipped sleep.",
            "My copper coils hum happily whenever you stick to a simple routine."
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
            "Necrion's old notebooks weren't cursed at all — just terrible, tiny handwriting.",
            "Thick scales and realistic deadlines: that is the secret to staying calm for centuries.",
            "Every small check-mark locks another safe stone into the vault."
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
            "Whoever left the forge chimney cold yesterday owes an ancient dragon an apology.",
            "The high clouds are clear — though I still say a nap on warm stones is wildly underrated.",
            "A dragon rarely bothers to fly for fewer than five honest morning habits."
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
            "The castle torches are glowing nicely — no need to burn the library curtains proving a point.",
            "A calm, steady flame outlasts a wild bonfire every season.",
            "Ancient dragonfire prefers being on time and having dry wood."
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
            "I am Valerion! Dragon Lord of Valoreth and proud Chief Inspector of the town water pipes.",
            "A kingdom cannot survive if the drains clog up. Real leadership takes care of the plumbing!",
            "Your streak shakes the mountains, sure — but please check the water valves before bed."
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
            "The airship docks are calm today — only one seagull tried to take over the warehouse.",
            "Keep your shell clean and watch the wind. Good chances arrive gently.",
            "A slow, steady glide almost never crashes into the dock."
        ],
        scale: 0.9
    },
    '105': {
        id: '105',
        name: 'Turtoisy',
        filename: 'Turtoisy.webp',
        type: 'water',
        loreTitle: 'Ancient sage',
        defaultClass: 'Mage',
        greetings: [
            "Three hundred years of slow walking proved it: even a tiny pace gets you there eventually.",
            "Put the kettle on before trying to be wise. Rushed advice tastes sour.",
            "Seven virtues are great, but knowing when to turn off the lamp is the eighth."
        ],
        scale: 1.2
    },
    '106': {
        id: '106',
        name: 'Turtlo',
        filename: 'Turtlo.webp',
        type: 'water',
        loreTitle: 'Aegis defender',
        defaultClass: 'Tank',
        greetings: [
            "Steady yourself, friend. A good shield knows when to march and when to rest.",
            "Inside this shell, urgent panics sound pleasantly quiet.",
            "Kindness mixed with stubborn patience almost never loses to time."
        ],
        scale: 1.0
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
            "If this is about a cold chimney or an unpaid plumber's bill, make it quick.",
            "I did not climb out of the basement just to watch someone skip breakfast.",
            "Warm coals, closed windows, steady habits — now that earns my respect."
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
            "Please ignore the old crown marks on my notebooks — my planning ideas were truly awful.",
            "Five simple daily habits keep your mind much calmer than twenty desperate promises.",
            "Between you and me, warm tea fixed half the darkness I spent forty years lecturing about."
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
            "Baaa... really sweet grass by the fence today. Do we really need to rush anywhere?",
            "No stress, no calendar alerts — just eating grass and making quality sweaters.",
            "You look very tense, boss. Have you tried staring peacefully at a flower for a minute?"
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
            "Neigh! Saddle is ready and hooves are clean — say the word and we'll reach the border by tea.",
            "A quick morning run clears more bad moods than six speeches about willpower.",
            "Head up, steady pace — unless someone leaves sugar cubes on the porch."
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
            "I still say belly-sliding in a fancy tuxedo is both practical and classy.",
            "Twenty dry steps uphill, then a proper slide back down — balance in all things.",
            "Like the bow tie? Found it by the canal bridge. Honestly, it suits me."
        ],
        scale: 0.70
    },
    '020': {
        id: '020',
        name: 'Queen Valandriel',
        filename: '020.webp',
        type: 'special',
        loreTitle: 'Sunspire sovereign',
        defaultClass: 'Tank',
        greetings: [
            "Your gates are remarkably tidy for a kingdom that insists on taking tea breaks.",
            "I brought a sixteen-page Perfection Accord, though Turtoisy already crossed out twelve of them.",
            "Level fifty suits your crown well. Keep five honest promises rather than twenty theatrical ones."
        ],
        scale: 1.05
    },
    '021': {
        id: '021',
        name: 'King Valoreth',
        filename: '021.webp',
        type: 'special',
        loreTitle: 'Sovereign of the Seven Keys',
        defaultClass: 'Tank',
        greetings: [
            "Every key turned, every hall lit, every deed recorded. You rebuilt more than a castle.",
            "The fog of The Unfinished has no foothold left in this valley.",
            "Hold the crown lightly, friend — it was forged one ordinary morning at a time."
        ],
        scale: 1.08
    },
    '022': {
        id: '022',
        name: 'Mighty',
        filename: 'Mighty.webp',
        type: 'earth',
        loreTitle: 'Strength champion',
        defaultClass: 'Tank',
        greetings: [
            "Good form first, heavy stone second! Ready to add another rep to the record?",
            "One honest set today beats bragging about next Monday's workout.",
            "My shoulders feel great after morning lifts — let's keep the courtyard barbell warm."
        ],
        scale: 1.05
    },
    '023': {
        id: '023',
        name: 'Knowl',
        filename: 'Knowl.webp',
        type: 'ice',
        loreTitle: 'Royal librarian',
        defaultClass: 'Mage',
        greetings: [
            "Hoo-hoo! I saved your place in chapter four with a brass bookmark.",
            "Ten quiet pages each evening quietly turn into a whole library by winter.",
            "Wisdom is never loud — mostly it smells like parchment and warm tea."
        ],
        scale: 0.95
    },
    '024': {
        id: '024',
        name: 'Honory',
        filename: 'Honory.webp',
        type: 'fire',
        loreTitle: 'Oath paladin',
        defaultClass: 'Tank',
        greetings: [
            "A promise kept when nobody is watching shines brighter than polished armor.",
            "Stand tall, friend — your banner carries steady integrity today.",
            "Small daily oaths build a reputation no storm can shake."
        ],
        scale: 1.12
    },
    '025': {
        id: '025',
        name: 'Castelo',
        filename: 'Castelo.webp',
        type: 'earth',
        loreTitle: 'Keep architect',
        defaultClass: 'Tank',
        greetings: [
            "Blueprints rolled flat, ledgers balanced — Castle Valoreth is looking remarkably tidy.",
            "Good governance starts with putting the keys back on the same hook every night.",
            "One neat stone at a time and the whole keep stands for a century."
        ],
        scale: 0.95
    },
    '026': {
        id: '026',
        name: 'Crafty',
        filename: 'Crafty.webp',
        type: 'fire',
        loreTitle: 'Master smith',
        defaultClass: 'Alchemist',
        greetings: [
            "Sparks flying and goggles down — there is nothing better than making something with your own hands.",
            "Practice dulls nothing and sharpens everything. Ready for the workbench?",
            "Fresh rune-steel on the anvil and a tidy shelf of vials — today is a craft day."
        ],
        scale: 0.95
    },
    '027': {
        id: '027',
        name: 'Vitality',
        filename: 'Vitality.webp',
        type: 'nature',
        loreTitle: 'Alpine strider',
        defaultClass: 'Scout',
        greetings: [
            "Lace up your boots! The sunrise ridge air wakes up your legs better than any potion.",
            "Steady breath, light stride — endurance grows every mile you show up.",
            "Race you to the pine bend and back before the kettle finishes boiling!"
        ],
        scale: 0.95
    },
    '028': {
        id: '028',
        name: 'Wenessy',
        filename: 'Wenessy.webp',
        type: 'water',
        loreTitle: 'Hot spring sage',
        defaultClass: 'Alchemist',
        greetings: [
            "Breathe in slowly... let the shoulders drop. Even kings need a quiet soak.",
            "The lotus petals never hurry, yet the whole pond blooms on time.",
            "Five calm minutes of stillness will carry you further than an hour of rushing."
        ],
        scale: 0.95
    },
    '029': {
        id: '029',
        name: 'Exploro',
        filename: 'Exploro.webp',
        type: 'water',
        loreTitle: 'Frontier scout',
        defaultClass: 'Scout',
        greetings: [
            "Compass checked, spyglass polished! There is always a new horizon past the next hill.",
            "Curiosity keeps the map alive — what shall we chart today, captain?",
            "Spotted an airship over the misty islands this morning. Adventure suits us well!"
        ],
        scale: 0.95
    }
};
