import type { StoryAdventure } from '@/lib/storybook-manager';

/**
 * 12 Monthly Rare Visitor Tales.
 * Divided into 4 monthly 3-day windows (days 1-3, 8-10, 15-17, 22-24),
 * rotating by calendar month so collecting the complete Book of Tales
 * is a rewarding multi-month journey.
 */
export const MONTHLY_RARE_TALES: StoryAdventure[] = [
  // --- WINDOW 1: Days 1-3 of the month ---
  {
    id: 'story-drakon-tea-etiquette',
    storyNumber: 'Tale 39',
    title: 'Drakon and the tiny teacup',
    spawnCadence: 'monthly',
    monthlyWindow: 1,
    preferredTiles: ['grass', 'road', 'forest'],
    characters: [
      { name: 'Drakon', image: '/images/creatures/Drakon.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
    ],
    avatarImage: '/images/creatures/Drakon.webp',
    locationName: 'First-moon terrace',
    rumorHint: 'Only at the very start of a new month does Drakon descend to the Realm for formal tea.',
    narrativeText: `Drakon, whose wings could shade a small barn, was attempting to lift a porcelain teacup roughly the size of an acorn using the very tip of one claw.

"I am told," Drakon rumbled politely, "that civilized dragons keep the pinky claw extended. Unfortunately, mine is four inches long and keeps knocking over the sugar bowl."

Turtoisy watched serenely over his spectacles. "The secret, old friend, is not the size of the cup. It is refusing to rush the sip."

Drakon glanced your way with gleaming eyes. "Tell me, traveller: how does one conquer a saucer?"`,
    choices: [
      {
        id: 'choice-drakon-mug',
        verb: 'Trade his tiny cup for a sturdy stoneware tankard',
        label: 'Offer a noble mug worthy of a dragon’s claws without losing the ceremony',
        characterName: 'Drakon',
        characterImage: '/images/creatures/Drakon.webp',
        virtueType: 'honor',
        virtuePoints: 30,
        goldReward: 75,
        outcomeTier: 'great',
        lessonMoral: 'True etiquette fits the guest, never the other way around.',
        resolutionText: `Drakon lifts the stoneware mug with effortless dignity, takes a contented sip of jasmine tea, and flicks a gleaming ancient scale-coin across the table in gratitude.`,
      },
      {
        id: 'choice-drakon-saucer',
        verb: 'Hold the saucer steady beneath his claw',
        label: 'Act as honorary royal tea steward for the afternoon',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 50,
        outcomeTier: 'good',
        lessonMoral: 'A steady ally turns even awkward rituals into fond memories.',
        resolutionText: `Not a single drop spills. Drakon bows his horned head with theatrical grace and leaves a warm ember charm on the tablecloth.`,
      },
      {
        id: 'choice-drakon-gulp',
        verb: 'Suggest drinking straight from the teapot spout',
        label: 'Abandon porcelain formalities entirely',
        characterName: 'Drakon',
        characterImage: '/images/creatures/Drakon.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 15,
        outcomeTier: 'disaster',
        lessonMoral: 'Turtoisy never forgets a breached tea protocol.',
        resolutionText: `Drakon obliges with a cheerful snort that accidentally steams Turtoisy's spare hat into a crisp curl. You leave 15 gold for the milliner.`,
      },
    ],
  },
  {
    id: 'story-valerion-banner',
    storyNumber: 'Tale 40',
    title: 'Valerion and the crooked tapestry',
    spawnCadence: 'monthly',
    monthlyWindow: 1,
    preferredTiles: ['road', 'grass'],
    characters: [
      { name: 'Valerion', image: '/images/creatures/Valerion.webp' },
      { name: 'Buldour', image: '/images/creatures/Buldour.webp' },
    ],
    avatarImage: '/images/creatures/Valerion.webp',
    locationName: 'Banner clearing',
    rumorHint: 'At the dawn of a new month, Valerion sometimes inspects the frontier markers of your Realm.',
    narrativeText: `Valerion stood beneath a newly hoisted frontier banner, squinting with noble perplexity as the gold crest tilted roughly six degrees to the left.

"A proud emblem," Valerion declared, "though it currently suggests the kingdom is leaning slightly toward lunch."

Buldour held two wooden wedges. "Give the word, Lord Valerion, and we can straighten the pole. Or we can tell visitors it is angled for aerodynamics."

Valerion turned his steady gaze to you. "What says the steward of this Realm?"`,
    choices: [
      {
        id: 'choice-valerion-plumb',
        verb: 'Sight the pole straight and tap both wedges home',
        label: 'Take two quiet minutes to set the frontier banner true',
        characterName: 'Valerion',
        characterImage: '/images/creatures/Valerion.webp',
        virtueType: 'castle',
        virtuePoints: 30,
        goldReward: 75,
        outcomeTier: 'great',
        lessonMoral: 'Small standards kept straight at the border steady the whole kingdom.',
        resolutionText: `The banner snaps upright in the breeze, catching the morning sun cleanly. Valerion salutes and presents you with a minted frontier sovereign.`,
      },
      {
        id: 'choice-valerion-toast',
        verb: 'Admire the sturdy stitching first, then adjust it',
        label: 'Praise Buldour’s work before nudging the post level',
        characterName: 'Buldour',
        characterImage: '/images/creatures/Buldour.webp',
        virtueType: 'honor',
        virtuePoints: 20,
        goldReward: 50,
        outcomeTier: 'good',
        lessonMoral: 'Appreciation before correction makes every builder faster.',
        resolutionText: `Buldour grins, straightens the pole in one swift tap, and Valerion rewards your tact.`,
      },
      {
        id: 'choice-valerion-aero',
        verb: 'Declare the six-degree tilt official royal fashion',
        label: 'Insist every other signpost in the Realm be tilted to match',
        characterName: 'Valerion',
        characterImage: '/images/creatures/Valerion.webp',
        virtueType: 'knowledge',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Inventing a tradition to hide a crooked nail gets complicated quickly.',
        resolutionText: `Valerion chuckles dryly, straightens the pole himself with one wingtip, and advises you not to join the royal architecture committee.`,
      },
    ],
  },
  {
    id: 'story-emberdrake-anvil',
    storyNumber: 'Tale 41',
    title: 'Ember Drake and the shy horseshoe',
    spawnCadence: 'monthly',
    monthlyWindow: 1,
    preferredTiles: ['road', 'grass', 'forest'],
    characters: [
      { name: 'Ember Drake', image: '/images/creatures/EmberDrake.webp' },
      { name: 'Fireon', image: '/images/creatures/Fireon.webp' },
    ],
    avatarImage: '/images/creatures/EmberDrake.webp',
    locationName: 'Ember hollow',
    rumorHint: 'In the first days of the month, Ember Drake occasionally brings a travelling anvil into the Realm.',
    narrativeText: `Ember Drake had forged a gleaming horseshoe for the Realm horse, except it had curled into the shape of a remarkably cheerful pretzel.

"It is avant-garde," Ember Drake insisted, peering through a puff of orange smoke. "Very popular in the southern provinces."

Fireon inspected the iron twist. "No horse in Valoreth has hooves shaped like a bakery knot, Drake."

Ember Drake sighed and offered you the tongs. "Care to help straighten my masterpiece?"`,
    choices: [
      {
        id: 'choice-drake-reheat',
        verb: 'Warm the iron gently and shape it in slow taps',
        label: 'Show patience at the anvil rather than hammering at full fury',
        characterName: 'Ember Drake',
        characterImage: '/images/creatures/EmberDrake.webp',
        virtueType: 'craft',
        virtuePoints: 30,
        goldReward: 75,
        outcomeTier: 'great',
        lessonMoral: 'Most bent efforts only need a gentle reheat and calmer taps.',
        resolutionText: `In six measured strikes, the iron curves into a gleaming lucky horseshoe. Ember Drake beams with pride and drops a bright forge-gold ingot into your satchel.`,
      },
      {
        id: 'choice-drake-hook',
        verb: 'Mount the iron pretzel as a lucky lantern hook',
        label: 'Give the unexpected shape a splendid job of its own',
        characterName: 'Fireon',
        characterImage: '/images/creatures/Fireon.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 50,
        outcomeTier: 'good',
        lessonMoral: 'A failed horseshoe can still be an outstanding lantern hook.',
        resolutionText: `Hung beside the lane, the curled iron holds a brass lantern handsomely. Fireon applauds your lateral thinking.`,
      },
      {
        id: 'choice-drake-hit',
        verb: 'Strike it once as hard as humanly possible',
        label: 'Attempt a legendary single-blow straightening',
        characterName: 'Ember Drake',
        characterImage: '/images/creatures/EmberDrake.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 15,
        outcomeTier: 'disaster',
        lessonMoral: 'Cold iron rarely appreciates theatrical heroics.',
        resolutionText: `The horseshoe rings like a cathedral bell and springs cleanly into a distant hedge, startling two rabbits. You leave 15 gold for a fresh iron bar.`,
      },
    ],
  },

  // --- WINDOW 2: Days 8-10 of the month ---
  {
    id: 'story-necrion-ledger',
    storyNumber: 'Tale 42',
    title: 'Necrion and the overdue library book',
    spawnCadence: 'monthly',
    monthlyWindow: 2,
    preferredTiles: ['road', 'forest', 'grass'],
    characters: [
      { name: 'Necrion', image: '/images/creatures/Necrion.webp' },
      { name: 'Sage Owl', image: '/images/creatures/SageOwl.webp' },
    ],
    avatarImage: '/images/creatures/Necrion.webp',
    locationName: 'Miststone crossroad',
    rumorHint: 'Around the second week of the month, a hooded figure resembling old King Necrion sometimes lingers by the crossroads.',
    narrativeText: `King Necrion stood beneath a crooked willow, clutching a dusty velvet-bound volume titled "Gentle Gardening for Overworked Monarchs" that was four hundred and twelve years overdue.

"I meant to return it in the autumn," Necrion whispered grimly, "but then there was a siege, a mild dragon dispute, and I completely mislaid my library card."

Sage Owl peered at the stamped slip. "At one copper a day, Your Majesty, the late fee is roughly the GDP of a small peninsula."

Necrion glanced sideways at you. "Might you mediate with the librarian?"`,
    choices: [
      {
        id: 'choice-necrion-amnesty',
        verb: 'Invoke the Royal Book Return Amnesty',
        label: 'Remind Sage Owl that getting a four-hundred-year-old book back intact is a miracle',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 30,
        goldReward: 80,
        outcomeTier: 'great',
        lessonMoral: 'Returning late is always better than hiding in a dark tower forever.',
        resolutionText: `Sage Owl blinks, inspects the spotless binding, and waives the four-century fine on the spot. Relieved beyond words, Necrion flicks an antique royal gold piece into your hand before vanishing into the mist.`,
      },
      {
        id: 'choice-necrion-review',
        verb: 'Ask Necrion if the gardening tips worked',
        label: 'Trade a brief book review in exchange for a reduced fee',
        characterName: 'Necrion',
        characterImage: '/images/creatures/Necrion.webp',
        virtueType: 'honor',
        virtuePoints: 20,
        goldReward: 55,
        outcomeTier: 'good',
        lessonMoral: 'Even gloomy monarchs soften when somebody asks about their hobbies.',
        resolutionText: `Necrion admits his shadow-roses thrived on chapter four, leaving Sage Owl charmed enough to stamp the book returned and reward your diplomacy.`,
      },
      {
        id: 'choice-necrion-invoice',
        verb: 'Calculate the exact compound interest',
        label: 'Present King Necrion with a seventeen-page late fee invoice',
        characterName: 'Necrion',
        characterImage: '/images/creatures/Necrion.webp',
        virtueType: 'castle',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Auditing a spectral king mostly produces dramatic fog.',
        resolutionText: `Necrion stares at page fourteen of your invoice, mutters "I shall simply haunt the returns chute," and dissolves into a mildly offended cloud of mist.`,
      },
    ],
  },
  {
    id: 'story-spirit-moon-ink',
    storyNumber: 'Tale 43',
    title: 'Spirit Sprite and the invisible ink',
    spawnCadence: 'monthly',
    monthlyWindow: 2,
    preferredTiles: ['forest', 'grass'],
    characters: [
      { name: 'Spirit Sprite', image: '/images/creatures/SpiritSprite.webp' },
      { name: 'Crypto', image: '/images/creatures/Crypto.webp' },
    ],
    avatarImage: '/images/creatures/SpiritSprite.webp',
    locationName: 'Silver fern glade',
    rumorHint: 'Near the tenth of the month, Spirit Sprite occasionally brews moon-ink in quiet Realm clearings.',
    narrativeText: `Spirit Sprite had written her entire monthly shopping list in luminous invisible ink and was now holding a blank sheet of parchment up to the daylight with growing concern.

"It seemed dreadfully clever last night," Spirit Sprite admitted. "Now I cannot tell if we need six turnips or a ceremonial chandelier."

Crypto squinted at the blank page. "Warm it gently over a lantern, or wait for twilight. Invisible ink hates being hurried."

Spirit Sprite offered you the mysterious sheet. "Any bright ideas?"`,
    choices: [
      {
        id: 'choice-sprite-lantern',
        verb: 'Hold the parchment gently near a warm lantern',
        label: 'Coax the hidden lemon-and-moon ink into view without scorching it',
        characterName: 'Crypto',
        characterImage: '/images/creatures/Crypto.webp',
        virtueType: 'knowledge',
        virtuePoints: 30,
        goldReward: 75,
        outcomeTier: 'great',
        lessonMoral: 'Warm patience reveals details that squinting never finds.',
        resolutionText: `Soft silver script blooms across the page: "Mint tea, honey, three candles, and remember to rest." Spirit Sprite laughs warmly and gifts you a shimmering archive coin.`,
      },
      {
        id: 'choice-sprite-memory',
        verb: 'Walk to the market and see what looks familiar',
        label: 'Trust practical instinct over secret alchemy',
        characterName: 'Spirit Sprite',
        characterImage: '/images/creatures/SpiritSprite.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 50,
        outcomeTier: 'good',
        lessonMoral: 'Ordinary ink is dull, yet remarkably reliable.',
        resolutionText: `Halfway down the path, Spirit Sprite remembers everything she needed and hands you a grateful pouch of silver.`,
      },
      {
        id: 'choice-sprite-guess',
        verb: 'Guess that it says "buy a ceremonial chandelier"',
        label: 'Commit boldly to the grandest possible interpretation',
        characterName: 'Crypto',
        characterImage: '/images/creatures/Crypto.webp',
        virtueType: 'castle',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Never improvise a grocery list in invisible ink.',
        resolutionText: `At dusk the ink finally appears, revealing she only wanted parsley. Crypto gently cancels your chandelier order.`,
      },
    ],
  },
  {
    id: 'story-vulcana-forge-bell',
    storyNumber: 'Tale 44',
    title: 'Vulcana and the midnight chime',
    spawnCadence: 'monthly',
    monthlyWindow: 2,
    preferredTiles: ['road', 'grass', 'sand'],
    characters: [
      { name: 'Vulcana', image: '/images/creatures/Vulcana.webp' },
      { name: 'Drakon', image: '/images/creatures/Drakon.webp' },
    ],
    avatarImage: '/images/creatures/Vulcana.webp',
    locationName: 'Bellfounder rise',
    rumorHint: 'Once a month around the ninth day, Vulcana tests a bronze resonance bell in the Realm.',
    narrativeText: `Vulcana had cast a gleaming bronze bell the height of a barrel and was trying to decide whether its note sounded more like a proud trumpet or a startled goose.

Drakon listened with one ear tilted. "Distinctly trumpet at the start, with a hint of ambitious waterfowl at the tail."

Vulcana folded her arms. "One tiny file stroke on the rim could tune it to perfection, or ruin three weeks of foundry work."

She held out a fine steel file to you. "Steady nerve?"`,
    choices: [
      {
        id: 'choice-vulcana-tune',
        verb: 'Take one tiny feather-light pass along the rim',
        label: 'Trust a subtle adjustment rather than overworking the bronze',
        characterName: 'Vulcana',
        characterImage: '/images/creatures/Vulcana.webp',
        virtueType: 'craft',
        virtuePoints: 30,
        goldReward: 80,
        outcomeTier: 'great',
        lessonMoral: 'Mastery is often knowing how little to change.',
        resolutionText: `Vulcana taps the bell with a wooden mallet. A rich, golden note rolls cleanly across the hills, making even Drakon close his eyes in appreciation. You earn a master bellfounder's reward.`,
      },
      {
        id: 'choice-vulcana-clap',
        verb: 'Swap to a softer leather-wrapped mallet',
        label: 'Soften the strike before touching the bronze at all',
        characterName: 'Drakon',
        characterImage: '/images/creatures/Drakon.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 55,
        outcomeTier: 'good',
        lessonMoral: 'Change how you strike the bell before blaming the metal.',
        resolutionText: `With the softer mallet, the harsh overtone disappears completely. Vulcana laughs in relief and pays you well.`,
      },
      {
        id: 'choice-vulcana-gong',
        verb: 'Strike it with a giant iron sledgehammer',
        label: 'Test maximum volume across the entire valley',
        characterName: 'Drakon',
        characterImage: '/images/creatures/Drakon.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 15,
        outcomeTier: 'disaster',
        lessonMoral: 'Volume is rarely a substitute for tuning.',
        resolutionText: `The resulting clang wakes every goose in three parishes, all of whom honk back in solidarity. You contribute 15 gold toward soothing the local poultry.`,
      },
    ],
  },

  // --- WINDOW 3: Days 15-17 of the month ---
  {
    id: 'story-dolphio-bottle',
    storyNumber: 'Tale 45',
    title: 'Dolphio and the message in a bottle',
    spawnCadence: 'monthly',
    monthlyWindow: 3,
    preferredTiles: ['sand', 'bridge', 'grass'],
    characters: [
      { name: 'Dolphio', image: '/images/creatures/Dolphio.webp' },
      { name: 'Divero', image: '/images/creatures/Divero.webp' },
    ],
    avatarImage: '/images/creatures/Dolphio.webp',
    locationName: 'Mid-month shoal',
    rumorHint: 'Around the middle of each month, Dolphio carries mysterious driftwood bottles ashore in the Realm.',
    narrativeText: `Dolphio balanced a green glass bottle on his nose, inside of which sat a tightly rolled parchment sealed with blue wax.

"A genuine maritime mystery!" Divero boomed excitedly. "Possibly a pirate map! Or a plea from a distant archipelago!"

Dolphio winked. "Or someone's remarkably waterproof laundry list. Only one way to find out."

He nudged the corked bottle gently into your hands.`,
    choices: [
      {
        id: 'choice-dolphio-uncork',
        verb: 'Pull the cork gently and read the note aloud',
        label: 'Unroll the salt-scented scroll with full explorer ceremony',
        characterName: 'Dolphio',
        characterImage: '/images/creatures/Dolphio.webp',
        virtueType: 'knowledge',
        virtuePoints: 30,
        goldReward: 75,
        outcomeTier: 'great',
        lessonMoral: 'Curiosity keeps ordinary afternoons feeling like voyages.',
        resolutionText: `The note is a cheerful greeting from a sailor three harbors south, enclosing a tucked-in foreign silver coin for whoever finds it. Dolphio and Divero cheer like you discovered Atlantis.`,
      },
      {
        id: 'choice-dolphio-reply',
        verb: 'Read it, tuck in a friendly reply, and send it onward',
        label: 'Keep the ocean pen-pal chain alive for the next traveller',
        characterName: 'Divero',
        characterImage: '/images/creatures/Divero.webp',
        virtueType: 'honor',
        virtuePoints: 25,
        goldReward: 55,
        outcomeTier: 'good',
        lessonMoral: 'Passing a kindness forward doubles its mileage.',
        resolutionText: `You add a warm Valoreth greeting and re-cork the bottle. Divero salutes the outgoing current and awards you a coastal courier's coin.`,
      },
      {
        id: 'choice-dolphio-shake',
        verb: 'Try shaking the scroll out without pulling the cork',
        label: 'Attempt an ambitious glass-bottle physics trick',
        characterName: 'Dolphio',
        characterImage: '/images/creatures/Dolphio.webp',
        virtueType: 'craft',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Corked bottles remain surprisingly committed to being corked.',
        resolutionText: `After two minutes of vigorous shaking, Dolphio politely pops the cork with one flipper and hands you the note without a word.`,
      },
    ],
  },
  {
    id: 'story-seqoio-ring',
    storyNumber: 'Tale 46',
    title: 'Seqoio and the hundred-year acorn',
    spawnCadence: 'monthly',
    monthlyWindow: 3,
    preferredTiles: ['forest', 'grass'],
    characters: [
      { name: 'Seqoio', image: '/images/creatures/Seqoio.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
    ],
    avatarImage: '/images/creatures/Seqoio.webp',
    locationName: 'Heartwood glade',
    rumorHint: 'Mid-month, Seqoio occasionally opens a sunlit glade in the Realm to plant an ancient seed.',
    narrativeText: `Seqoio cupped a single gleaming bronze-hued acorn in his mossy palm as though it were a crown jewel.

"If I plant this today," Seqoio murmured thoughtfully, "it will become a fine shade tree in roughly eighty years. Some folk say that is terribly slow."

Turtoisy smiled, tapping his walking stick. "Only to folk who forget that somebody else planted the shade we are standing under right now."

Seqoio turned to you. "Will you help choose its patch of earth?"`,
    choices: [
      {
        id: 'choice-seqoio-plant',
        verb: 'Plant it on the sunny ridge overlooking the path',
        label: 'Give future travellers a shade tree right where the climb gets warm',
        characterName: 'Seqoio',
        characterImage: '/images/creatures/Seqoio.webp',
        virtueType: 'castle',
        virtuePoints: 30,
        goldReward: 80,
        outcomeTier: 'great',
        lessonMoral: 'Building for a future you may only glimpse is the quietest kind of greatness.',
        resolutionText: `As you press the warm soil neatly around the acorn, a single golden leaf flutters from Seqoio's crown and turns into a heavy heirloom coin in your palm.`,
      },
      {
        id: 'choice-seqoio-mark',
        verb: 'Place three white pebbles around the sprout spot',
        label: 'Mark the young planting so no wandering cart rolls over it',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 55,
        outcomeTier: 'good',
        lessonMoral: 'Small beginnings need a little protection before they grow bark.',
        resolutionText: `The neat pebble ring keeps the new seed safe, and Turtoisy nods with deep approval.`,
      },
      {
        id: 'choice-seqoio-hurry',
        verb: 'Water it ten times to make it sprout before tea',
        label: 'Attempt to negotiate with botany on a tight deadline',
        characterName: 'Seqoio',
        characterImage: '/images/creatures/Seqoio.webp',
        virtueType: 'vitality',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Trees cannot be rushed by enthusiasm alone.',
        resolutionText: `You create a miniature mud bath around the acorn. Seqoio gently drains the puddle and remarks, "Still eighty years, friend, though nicely hydrated."`,
      },
    ],
  },
  {
    id: 'story-hailey-aurora',
    storyNumber: 'Tale 47',
    title: 'Hailey and the frost-glass prism',
    spawnCadence: 'monthly',
    monthlyWindow: 3,
    preferredTiles: ['ice', 'snow', 'grass', 'road'],
    characters: [
      { name: 'Hailey', image: '/images/creatures/Hailey.webp' },
      { name: 'Icey', image: '/images/creatures/Icey.webp' },
    ],
    avatarImage: '/images/creatures/Hailey.webp',
    locationName: 'Crystal verge',
    rumorHint: 'Around the sixteenth of the month, Hailey and Icey sometimes catch rare sunlight through a frost prism.',
    narrativeText: `Hailey was holding a six-sided icicle up to the afternoon sun, casting tiny emerald and violet rainbows across a stone wall.

"Icey says it is frivolous," Hailey whispered cheerfully. "I say every stone wall deserves to wear a scarf of rainbows once a month."

Icey tried to look stern, though a bright violet stripe was currently glowing right across his nose. "Purely atmospheric refraction," he muttered. "Entirely unremarkable."

Hailey tilted the crystal toward you. "Want to aim the next beam?"`,
    choices: [
      {
        id: 'choice-hailey-mosaic',
        verb: 'Aim the rainbow across the shadowy courtyard',
        label: 'Brighten the gloomiest stone corner with a sweep of prism light',
        characterName: 'Hailey',
        characterImage: '/images/creatures/Hailey.webp',
        virtueType: 'wellness',
        virtuePoints: 30,
        goldReward: 75,
        outcomeTier: 'great',
        lessonMoral: 'A small shift in angle can turn cold light into colour.',
        resolutionText: `The dark stones burst with emerald and gold ribbons. Even Icey breaks into a quiet smile and drops a frosted silver medal into your pocket.`,
      },
      {
        id: 'choice-hailey-sketch',
        verb: 'Sketch the light angles in your field notebook',
        label: 'Study how the six crystal faces split the afternoon sun',
        characterName: 'Icey',
        characterImage: '/images/creatures/Icey.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 55,
        outcomeTier: 'good',
        lessonMoral: 'Wonder and curiosity are two halves of the same prism.',
        resolutionText: `Icey immediately warms to your scientific notes and shares a tidy pouch of frost-guild coins.`,
      },
      {
        id: 'choice-hailey-gloves',
        verb: 'Try holding the icicle with bare warm hands',
        label: 'Skip the mittens to get a better grip on the prism',
        characterName: 'Hailey',
        characterImage: '/images/creatures/Hailey.webp',
        virtueType: 'vitality',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Warm hands and ice sculptures have very brief partnerships.',
        resolutionText: `Within thirty seconds the majestic prism becomes a polite drip of cold water down your sleeve. Hailey giggles and hands you a dry handkerchief.`,
      },
    ],
  },

  // --- WINDOW 4: Days 22-24 of the month ---
  {
    id: 'story-voulty-clocktower',
    storyNumber: 'Tale 48',
    title: 'Voulty and the moonlit sundial',
    spawnCadence: 'monthly',
    monthlyWindow: 4,
    preferredTiles: ['road', 'grass'],
    characters: [
      { name: 'Voulty', image: '/images/creatures/Voulty.webp' },
      { name: 'Boulty', image: '/images/creatures/Boulty.webp' },
    ],
    avatarImage: '/images/creatures/Voulty.webp',
    locationName: 'Dial terrace',
    rumorHint: 'Late each month, Voulty can occasionally be found inspecting an old stone sundial in the Realm.',
    narrativeText: `Voulty stood beside a mossy stone sundial just after sunset, holding a crackling lantern over the bronze pointer.

"If I hold the lamp right here," Voulty announced proudly, "it is quarter past three! And if I step two paces left, it is suddenly Tuesday!"

Boulty shook his head. "Voulty, that is not how sundials work. You cannot invent your own afternoon with a flashlight."

Voulty grinned at you. "Care to vote on what time it ought to be?"`,
    choices: [
      {
        id: 'choice-voulty-rest',
        verb: 'Declare it officially time to unwind',
        label: 'Put the lamp down and enjoy the real evening sky',
        characterName: 'Boulty',
        characterImage: '/images/creatures/Boulty.webp',
        virtueType: 'wellness',
        virtuePoints: 30,
        goldReward: 75,
        outcomeTier: 'great',
        lessonMoral: 'No clock can give you extra hours, but stopping on time gives you your evening back.',
        resolutionText: `Voulty laughs, dims his crackling lamp, and reveals a sky full of crisp stars above the terrace. He tosses you a gleaming bronze dial-coin.`,
      },
      {
        id: 'choice-voulty-clean',
        verb: 'Brush the moss off the Roman numerals',
        label: 'Make the sundial crisp and readable for tomorrow’s sunrise',
        characterName: 'Voulty',
        characterImage: '/images/creatures/Voulty.webp',
        virtueType: 'craft',
        virtuePoints: 20,
        goldReward: 55,
        outcomeTier: 'good',
        lessonMoral: 'Preparing tomorrow’s tools tonight is quiet wisdom.',
        resolutionText: `The bronze numbers gleam cleanly in the twilight, and Voulty rewards your tidy craftsmanship.`,
      },
      {
        id: 'choice-voulty-noon',
        verb: 'Hold two lanterns up to make it double noon',
        label: 'Double the shadows and confuse the entire parish',
        characterName: 'Voulty',
        characterImage: '/images/creatures/Voulty.webp',
        virtueType: 'knowledge',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Two artificial suns mostly produce a very baffled owl.',
        resolutionText: `A nearby rooster crows loudly in utter confusion, and Boulty hurriedly switches both lamps off before the whole village wakes up for breakfast at nine at night.`,
      },
    ],
  },
  {
    id: 'story-crypto-vault-map',
    storyNumber: 'Tale 49',
    title: 'Crypto and the map of nowhere',
    spawnCadence: 'monthly',
    monthlyWindow: 4,
    preferredTiles: ['sand', 'grass', 'forest'],
    characters: [
      { name: 'Crypto', image: '/images/creatures/Crypto.webp' },
      { name: 'Valerion', image: '/images/creatures/Valerion.webp' },
    ],
    avatarImage: '/images/creatures/Crypto.webp',
    locationName: 'Boundary cairn',
    rumorHint: 'In the final week of the month, Crypto sometimes unfurls a mysterious blank map in the Realm.',
    narrativeText: `Crypto had spread a pristine parchment map across a flat rock. Every single river, road, and hill was carefully drawn, except the center held one huge blank circle labelled "Here Be Mild Surprise."

"An ancient cartographer's joke," Valerion murmured, tilting his head. "Or an invitation to name what goes there."

Crypto offered you a dipped quill. "The ink is fresh, traveller. How shall we finish the chart?"`,
    choices: [
      {
        id: 'choice-crypto-walk',
        verb: 'Walk twenty paces ahead and draw what is actually there',
        label: 'Replace rumor with genuine first-hand exploration',
        characterName: 'Valerion',
        characterImage: '/images/creatures/Valerion.webp',
        virtueType: 'knowledge',
        virtuePoints: 30,
        goldReward: 80,
        outcomeTier: 'great',
        lessonMoral: 'Most blank spots on the map shrink the moment you walk over to look.',
        resolutionText: `Twenty paces on, you discover a sunlit ring of wild clover and an abandoned brass surveyor's coin. Crypto inks "Clover Circle" onto the chart with deep satisfaction.`,
      },
      {
        id: 'choice-crypto-compass',
        verb: 'Draw an ornate compass rose in the blank space',
        label: 'Leave room for future discoveries while giving travellers their bearings',
        characterName: 'Crypto',
        characterImage: '/images/creatures/Crypto.webp',
        virtueType: 'craft',
        virtuePoints: 20,
        goldReward: 55,
        outcomeTier: 'good',
        lessonMoral: 'Good bearings matter more than pretending you already know every hill.',
        resolutionText: `Your crisp compass rose elevates the chart into a proper guild heirloom, earning a generous cartographer's stipend.`,
      },
      {
        id: 'choice-crypto-dragon',
        verb: 'Sketch a massive three-headed sea serpent on dry land',
        label: 'Keep future map-readers thoroughly on their toes',
        characterName: 'Crypto',
        characterImage: '/images/creatures/Crypto.webp',
        virtueType: 'might',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Creative cartography occasionally causes unnecessary knight dispatches.',
        resolutionText: `Valerion chuckles, though he gently crosses out two of the serpent's heads so the castle guard does not mobilize before breakfast.`,
      },
    ],
  },
  {
    id: 'story-turtoisy-star-ledger',
    storyNumber: 'Tale 50',
    title: 'Turtoisy and the final page',
    spawnCadence: 'monthly',
    monthlyWindow: 4,
    preferredTiles: ['grass', 'road', 'forest'],
    characters: [
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
      { name: 'Valerion', image: '/images/creatures/Valerion.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' },
    ],
    avatarImage: '/images/creatures/Turtoisy.webp',
    locationName: 'Lantern hill',
    rumorHint: 'Late in the month, Archmage Turtoisy gathers old friends on a quiet hill in your Realm.',
    narrativeText: `Under a clear evening sky, Archmage Turtoisy sat beside a warm copper lantern with a thick leather ledger resting across his knees.

"People often ask," Turtoisy mused softly, "which grand heroic deed builds a kingdom. Slaying a titan? Discovering a hidden vault?"

Leaf smiled as he poured mint tea. "Usually it turns out to be brushing one's teeth on a rainy Tuesday and showing up again on Wednesday."

Valerion nodded toward you. "And what shall we write at the top of next month's page?"`,
    choices: [
      {
        id: 'choice-final-steady',
        verb: 'Write "Begin again, steadily"',
        label: 'Choose quiet persistence over noisy perfection',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'honor',
        virtuePoints: 35,
        goldReward: 100,
        outcomeTier: 'great',
        lessonMoral: 'A kingdom is never built in one heroic afternoon; it is built by returning kindly, day after day.',
        resolutionText: `Turtoisy inks the four words in gleaming gold leaf, closes the ledger with a gentle snap, and presses a rare royal medallion into your hand. Around the lantern, Valoreth feels entirely at home.`,
      },
      {
        id: 'choice-final-curious',
        verb: 'Write "Stay curious"',
        label: 'Keep the road ahead open for unexpected friends and small discoveries',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'knowledge',
        virtuePoints: 25,
        goldReward: 75,
        outcomeTier: 'good',
        lessonMoral: 'Curiosity turns ordinary habits into a living world.',
        resolutionText: `Leaf beams, Valerion raises his teacup in salute, and the warm lantern light seems to stretch a little further down the hill.`,
      },
      {
        id: 'choice-final-nap',
        verb: 'Write "More tea, fewer panics"',
        label: 'Adopt the official unofficial motto of Castle Valoreth',
        characterName: 'Valerion',
        characterImage: '/images/creatures/Valerion.webp',
        virtueType: 'wellness',
        virtuePoints: 25,
        goldReward: 75,
        outcomeTier: 'good',
        lessonMoral: 'Very few problems are made worse by a calm cup of tea.',
        resolutionText: `All three burst into quiet laughter. Turtoisy underlines the motto twice in gold ink and pours you the warmest cup from the pot.`,
      },
    ],
  },
  {
    id: 'story-valandriel-charter',
    storyNumber: 'Tale 51',
    title: 'Valandriel and the sixteen-page tea contract',
    spawnCadence: 'daily',
    preferredTiles: ['road', 'city', 'grass'],
    characters: [
      { name: 'Queen Valandriel', image: '/images/creatures/valandriel.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
    ],
    avatarImage: '/images/creatures/valandriel.webp',
    locationName: 'Sunspire gate courtyard',
    rumorHint: 'Once your kingdom reaches level 50, Queen Valandriel rides through your Realm gates with a suspiciously long scroll.',
    narrativeText: `Queen Valandriel of the Sunspire Empire stood in the courtyard holding a rolled charter nearly as tall as a broomstick. Her crown gleamed, her royal wax stamp was freshly polished, and she looked deeply suspicious of a town where nobody appeared to be sprinting.

"Your gates are mended," she announced crisply. "Your granaries are full. Naturally, I have drafted a sixteen-page Perfection Accord requiring twenty-two mandatory daily habits before breakfast, signed in triplicate."

Archmage Turtoisy slowly poured a cup of warm tea without spilling a drop. "How delightfully thorough, Your Majesty," he murmured. "Clause nine appears to outlaw sneezing on Tuesdays."`,
    choices: [
      {
        id: 'choice-valandriel-amend',
        verb: 'Counter-offer five steady habits',
        label: 'Cross out seventeen clauses and propose five honest daily promises instead',
        characterName: 'Queen Valandriel',
        characterImage: '/images/creatures/valandriel.webp',
        virtueType: 'honor',
        virtuePoints: 30,
        goldReward: 120,
        outcomeTier: 'great',
        lessonMoral: 'A small promise kept every day outlasts a grand decree broken by Wednesday.',
        resolutionText: `Valandriel stared at the crossed-out parchment in stunned silence, then gave a single, sharp nod of respect. "Sensible. Annoyingly sensible." She stamped the shortened charter in gold wax and left a pouch of Sunspire coin beside the teapot.`,
      },
      {
        id: 'choice-valandriel-tea',
        verb: 'Offer her a cup of tea first',
        label: 'Refuse to read any contract until everyone has had a civilised sit-down',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'wellness',
        virtuePoints: 25,
        goldReward: 85,
        outcomeTier: 'good',
        lessonMoral: 'Rest is not the enemy of discipline; it is what keeps discipline upright.',
        resolutionText: `After three sips of chamomile, the lioness queen quietly tucked pages four through sixteen back into her cape. "Perhaps we can start with the trade road and leave the Tuesday sneezing clause for autumn."`,
      },
      {
        id: 'choice-valandriel-sign',
        verb: 'Sign all sixteen pages unread',
        label: 'Agree to twenty-two habits before breakfast purely for the drama',
        characterName: 'Queen Valandriel',
        characterImage: '/images/creatures/valandriel.webp',
        virtueType: 'might',
        virtuePoints: 10,
        goldReward: 20,
        outcomeTier: 'bad',
        lessonMoral: 'Signing up for everything at once is the quickest route to doing nothing by Thursday.',
        resolutionText: `You signed with a heroic flourish and immediately discovered clause fourteen required alphabetising the castle pebbles before dawn. Turtoisy gently confiscated your pen and refunded half your dignity.`,
      },
    ],
  },
];
