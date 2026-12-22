import type { StoryAdventure } from '@/lib/storybook-manager';

/**
 * 14 tales: 4 World-Animal triggers (Penguino #2, Horse, Sheep, Eagle)
 * + 10 Daily Realm wanderers starring Valoreth's wider creature cast.
 */
export const DAILY_AND_ANIMAL_TALES: StoryAdventure[] = [
  // --- 4 WORLD-ANIMAL TRIGGERED TALES ---
  {
    id: 'story-penguino-fish-tax',
    storyNumber: 'Tale 11',
    title: 'Penguino and the herring committee',
    spawnCadence: 'animal',
    animalTrigger: 'penguin',
    characters: [
      { name: 'Penguino', image: '/images/Animals/penguin.webp' },
      { name: 'Flippur', image: '/images/creatures/Flippur.webp' },
    ],
    avatarImage: '/images/Animals/penguin.webp',
    locationName: 'Frozen pond jetty',
    rumorHint: 'Penguino has apparently drafted a formal tax charter out on the ice and is awaiting a dignitary.',
    narrativeText: `Penguino was standing on an upturned bucket beside the frozen pond, wearing a folded paper hat that leaned slightly to the left.

"As newly appointed Lord High Treasurer of the Frost," he announced to two unimpressed reeds, "I am levying a modest toll of three herring per crossing."

Flippur poked his head out of a melting puddle nearby. "You cannot tax a puddle, Penguino. Nobody even has pockets."

Penguino slapped a tiny wooden gavel against his bucket. "Then we shall accept compliments, warm socks, or a polite round of applause. Who wishes to negotiate?"`,
    choices: [
      {
        id: 'choice-penguino-applause',
        verb: 'Offer a dignified round of applause',
        label: 'Clap politely as though attending a royal opening at the harbor',
        characterName: 'Penguino',
        characterImage: '/images/Animals/penguin.webp',
        virtueType: 'honor',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'A little theatrical courtesy costs nothing and buys lifelong loyalty from a penguin.',
        resolutionText: `You clap with grave, parliament-grade approval. Penguino bows so low his paper hat slides neatly over his beak.

Deeply moved, he waives the herring tax permanently and presses a shiny frozen coin from his secret bucket into your palm.`,
      },
      {
        id: 'choice-penguino-audit',
        verb: 'Inspect his tax ledger',
        label: 'Ask to see the official parchment with the seal of Castle Valoreth',
        characterName: 'Flippur',
        characterImage: '/images/creatures/Flippur.webp',
        virtueType: 'knowledge',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Most self-appointed toll collectors fold the moment someone asks for paperwork.',
        resolutionText: `Penguino produces a damp leaf containing three crayon drawings of fish. After a brisk two-minute audit, he concedes the jurisdiction belongs to Flippur and hands over a small finder's fee.`,
      },
      {
        id: 'choice-penguino-bucket',
        verb: 'Try standing on the bucket yourself',
        label: 'Claim the frosted podium and declare a rival herring republic',
        characterName: 'Penguino',
        characterImage: '/images/Animals/penguin.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 12,
        outcomeTier: 'disaster',
        lessonMoral: 'Never challenge a penguin to a balance contest on wet ice.',
        resolutionText: `The upturned bucket shoots across the pond like a curling stone, depositing you neatly into a snowdrift while Penguino scores the landing a generous four out of ten.

You tip 12 gold to have your boots dried by Flippur's campfire.`,
      },
    ],
  },
  {
    id: 'story-horse-shortcut',
    storyNumber: 'Tale 12',
    title: 'The horse who refused the scenic route',
    spawnCadence: 'animal',
    animalTrigger: 'horse',
    characters: [
      { name: 'Realm horse', image: '/images/Animals/horse.webp' },
      { name: 'Turtlo', image: '/images/creatures/Turtlo.webp' },
    ],
    avatarImage: '/images/Animals/horse.webp',
    locationName: 'Clover crossroads',
    rumorHint: 'A stubborn Realm horse is reportedly debating geography at the crossroads.',
    narrativeText: `The brown Realm horse had stopped dead in the middle of the clover lane, staring fixedly at a muddy ditch while ignoring the freshly cobbled road beside it.

Turtlo leaned on a milestone, chewing a blade of grass. "He insists the cobbles are too predictable. Says a proper adventure ought to involve at least one wet boot."

The horse snorted in firm agreement and nodded toward a hedge that looked distinctly like it contained nettles.

"Care to settle the route before dusk?" Turtlo asked, offering you a wrinkled map.`,
    choices: [
      {
        id: 'choice-horse-apple',
        verb: 'Negotiate with a crisp meadow apple',
        label: 'Offer a civilized snack in exchange for taking the cobbled road',
        characterName: 'Realm horse',
        characterImage: '/images/Animals/horse.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Good diplomacy is rarely louder than the crunch of a decent apple.',
        resolutionText: `The horse considers the apple with the solemnity of a magistrate, accepts it in two polite bites, and trots briskly down the cobbled road without another word.

Along the milestone wall you spot a forgotten courier pouch tucked neatly behind a stone.`,
      },
      {
        id: 'choice-horse-hedge',
        verb: 'Follow the horse through the hedge',
        label: 'Trust equine instinct and march straight into the mystery shortcut',
        characterName: 'Turtlo',
        characterImage: '/images/creatures/Turtlo.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 35,
        outcomeTier: 'good',
        riskRoll: {
          successChance: 0.55,
          greatResolutionText: `To Turtlo's sheer astonishment, the hedge opens onto a sunlit Roman paving stone shortcut lined with wild blackberries and a lost silver buckle. The horse looks smug for the remainder of the week.`,
          greatGoldReward: 65,
          greatVirtuePoints: 25,
          greatMoral: 'Occasionally the stubborn horse genuinely does know a better road.',
          disasterResolutionText: `The shortcut leads directly into a thigh-deep turnip furrow belonging to a deeply unamused farmer, who charges 15 gold for emotional damage to his root vegetables.`,
          disasterGoldPenalty: 15,
          disasterMoral: 'Never assume a horse distinguishes between a shortcut and a turnip patch.',
        },
        lessonMoral: 'Shortcuts are either legends or laundry bills.',
        resolutionText: `You push past two cooperative branches and emerge onto a quiet meadow path, smelling faintly of wild mint.`,
      },
      {
        id: 'choice-horse-lecture',
        verb: 'Read the road map aloud to the horse',
        label: 'Explain contour lines and civic planning in a calm, thorough voice',
        characterName: 'Turtlo',
        characterImage: '/images/creatures/Turtlo.webp',
        virtueType: 'knowledge',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Horses respect carrots far more than cartography.',
        resolutionText: `Five minutes into your explanation of north-eastern elevations, the horse politely eats the corner of your map and wanders off to inspect a dandelion.

Turtlo pats your shoulder. "Very thorough briefing, though."`,
      },
    ],
  },
  {
    id: 'story-sheep-wool-audit',
    storyNumber: 'Tale 13',
    title: 'The sheep who counted shepherds',
    spawnCadence: 'animal',
    animalTrigger: 'sheep',
    characters: [
      { name: 'Realm sheep', image: '/images/Animals/sheep.webp' },
      { name: 'Rockie', image: '/images/creatures/Rockie.webp' },
    ],
    avatarImage: '/images/Animals/sheep.webp',
    locationName: 'Whispering pasture',
    rumorHint: 'A remarkably drowsy sheep in the Realm pasture appears to be tallying passing travellers.',
    narrativeText: `A plump white sheep was perched beside a mossy fence post, blinking slowly each time a villager walked by and tapping one hoof against a flat pebble.

Rockie whispered behind a bush so as not to break the concentration. "She says humans always count sheep when they cannot sleep, so she is returning the favour to see if it cures her afternoon fidgets."

The sheep glanced at you, tilted her woolly head, and gave one decisive hoof-tap.

"Congratulations," Rockie murmured. "You are number fourteen. Do you stay still or disrupt the census?"`,
    choices: [
      {
        id: 'choice-sheep-sit',
        verb: 'Sit quietly on the grass for two minutes',
        label: 'Join the pasture peace and let the sheep finish her gentle tally',
        characterName: 'Realm sheep',
        characterImage: '/images/Animals/sheep.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Two unhurried minutes in the grass can untangle half a morning of noise.',
        resolutionText: `You sit beside the fence and watch clouds drift lazily over the ridge. By shepherd seventeen, the sheep lets out a contented sigh and drifts into a textbook nap.

Rockie hands you a warm tuft of prize fleece and a handful of meadow coins for keeping the peace.`,
      },
      {
        id: 'choice-sheep-hop',
        verb: 'Hop back and forth over the fence',
        label: 'Speed up the count by leaping the rail like a proper bedtime tale',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Mild absurdity is an underrated form of light cardio.',
        resolutionText: `You clear the low rail three times with surprising grace. The sheep nods approvingly, closes both eyes, and Rockie applauds your form.`,
      },
      {
        id: 'choice-sheep-debate',
        verb: 'Point out a counting error',
        label: 'Inform the sheep that Rockie is technically made of granite, not wool',
        characterName: 'Realm sheep',
        characterImage: '/images/Animals/sheep.webp',
        virtueType: 'knowledge',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Never correct the bookkeeping of a creature trying to take a nap.',
        resolutionText: `The sheep stares at you for ten silent seconds, sighs with devastating disappointment, and starts counting all over again from one.

Rockie shakes his head. "We shall be here until supper now."`,
      },
    ],
  },
  {
    id: 'story-eagle-post',
    storyNumber: 'Tale 14',
    title: 'The eagle and the upside-down letter',
    spawnCadence: 'animal',
    animalTrigger: 'eagle',
    characters: [
      { name: 'Realm eagle', image: '/images/Animals/eagle.webp' },
      { name: 'Sage Owl', image: '/images/creatures/SageOwl.webp' },
    ],
    avatarImage: '/images/Animals/eagle.webp',
    locationName: 'Highwind ridge',
    rumorHint: 'High above the Realm, an eagle has been circling with a wax-sealed scroll.',
    narrativeText: `A regal eagle glided onto a timber post and dropped a wax-sealed envelope squarely onto Sage Owl's reading table, rattling three inkpots.

Sage Owl adjusted his spectacles, stared at the parchment for a full minute, and frowned. "Either the northern lords have invented a deeply eccentric cipher, or this courier flew upside down for six miles."

The eagle puffed out its feathers with wounded dignity and tapped the wax seal sharply with one talon.

"Well," Sage Owl sighed, turning to you. "How shall we handle royal airmail today?"`,
    choices: [
      {
        id: 'choice-eagle-flip',
        verb: 'Turn the parchment right-side up',
        label: 'Politely rotate the letter without mentioning the matter to the eagle',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 45,
        outcomeTier: 'great',
        lessonMoral: 'Half of all grand mysteries vanish once you turn the page the right way round.',
        resolutionText: `Rotated properly, the cipher reveals itself to be an entirely pleasant invitation to the harbor bakery's autumn scones, plus a 45-gold courier stipend.

The eagle accepts a polite bow and departs with its pride fully intact.`,
      },
      {
        id: 'choice-eagle-snack',
        verb: 'Thank the eagle with a dried berry strip',
        label: 'Reward the prompt delivery before decoding a single syllable',
        characterName: 'Realm eagle',
        characterImage: '/images/Animals/eagle.webp',
        virtueType: 'honor',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Always tip the messenger before criticising the handwriting.',
        resolutionText: `The eagle accepts the snack with royal composure and drops a gleaming brass feather token onto the desk before soaring back over the hills.`,
      },
      {
        id: 'choice-eagle-translate',
        verb: 'Attempt to translate it upside down',
        label: 'Declare it ancient Valoreth runes and invent a dramatic prophecy',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'craft',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Overthinking a simple note is the fastest way to confuse an owl.',
        resolutionText: `Twenty minutes later you have drafted a three-page treatise predicting a cheese shortage, until Sage Owl notices the signature says "Love, Aunt Berta" upside down.

The eagle leaves without saying goodbye.`,
      },
    ],
  },

  // --- 10 NEW DAILY WANDERER TALES ---
  {
    id: 'story-shello-tide-ledger',
    storyNumber: 'Tale 15',
    title: 'Shello and the runaway tide',
    spawnCadence: 'daily',
    preferredTiles: ['grass', 'sand', 'bridge', 'road'],
    characters: [
      { name: 'Shello', image: '/images/creatures/Shello.webp' },
      { name: 'Turtlo', image: '/images/creatures/Turtlo.webp' },
    ],
    avatarImage: '/images/creatures/Shello.webp',
    locationName: 'Pebble ford',
    rumorHint: 'Shello has been spotted near a quiet crossing in your Realm arguing with a damp pocket watch.',
    narrativeText: `Shello was crouching beside a shallow brook, scowling at a brass pocket watch as though it had personally arrived late to dinner.

"The tide table clearly promised high water at half past two," Shello muttered. "It is now twenty-five to three, and this creek has shown zero ambition."

Turtlo ambled over carrying a picnic basket. "Shello, my dear friend, this is a freshwater stream three miles inland. It does not subscribe to ocean schedules."

Shello folded his arms firmly. "Then someone ought to inform the stream."`,
    choices: [
      {
        id: 'choice-shello-picnic',
        verb: 'Declare tea time instead of high tide',
        label: 'Spread the checkered cloth and let the creek run at its own pace',
        characterName: 'Turtlo',
        characterImage: '/images/creatures/Turtlo.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'When the schedule disagrees with reality, sandwiches are usually the wiser investment.',
        resolutionText: `Shello reluctantly pockets the brass watch and accepts a cucumber sandwich. Within five minutes he decides the creek is actually quite charming for an amateur body of water.

He gifts you a pearlescent river shell worth a tidy sum at the market.`,
      },
      {
        id: 'choice-shello-boat',
        verb: 'Fold two paper boats for the brook',
        label: 'Test the current with a miniature naval expedition',
        characterName: 'Shello',
        characterImage: '/images/creatures/Shello.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'A small stream still carries a paper fleet surprisingly far.',
        resolutionText: `Your folded sloop glides cleanly past three mossy stones, prompting Shello to salute with solemn pride and award you a navigator's coin.`,
      },
      {
        id: 'choice-shello-dam',
        verb: 'Build a grand pebble dam',
        label: 'Force the brook to produce a respectable tide through sheer engineering',
        characterName: 'Shello',
        characterImage: '/images/creatures/Shello.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 10,
        outcomeTier: 'disaster',
        lessonMoral: 'Rivers have far more patience than amateur civil engineers.',
        resolutionText: `The dam holds heroically for eleven seconds before collapsing with a cheerful splash directly into Turtlo's picnic basket.

You spend 10 gold on replacement scones while Shello insists the experiment proved his point.`,
      },
    ],
  },
  {
    id: 'story-boulty-lantern',
    storyNumber: 'Tale 16',
    title: 'Boulty and the flickering signpost',
    spawnCadence: 'daily',
    preferredTiles: ['road', 'grass', 'forest'],
    characters: [
      { name: 'Boulty', image: '/images/creatures/Boulty.webp' },
      { name: 'Sparky', image: '/images/creatures/Sparky.webp' },
    ],
    avatarImage: '/images/creatures/Boulty.webp',
    locationName: 'Lantern lane',
    rumorHint: 'Boulty was seen hovering around a roadside post in your Realm trying to light a stubborn lamp.',
    narrativeText: `A crossroads lantern had gone out just before dusk, and Boulty was circling it with the fierce intensity of a tiny thunderstorm.

"Just one medium zap," Boulty announced, crackling faintly. "A tasteful, artisan spark. Nothing dramatic."

Sparky stepped hurriedly behind a wooden barrel. "Last time you promised an artisan spark, the bakery sign stayed lit for four days and toasted three pigeons' tail feathers."

Boulty glanced over at you. "Ignore the pessimist. Shall I give it a proper jolt?"`,
    choices: [
      {
        id: 'choice-boulty-wick',
        verb: 'Trim the lamp wick first',
        label: 'Check the oil and give Boulty a tiny dry splinter to touch',
        characterName: 'Boulty',
        characterImage: '/images/creatures/Boulty.webp',
        virtueType: 'craft',
        virtuePoints: 20,
        goldReward: 45,
        outcomeTier: 'great',
        lessonMoral: 'A small spark in a well-prepared lamp outshines a lightning bolt every time.',
        resolutionText: `With the wick trimmed and oiled, Boulty delivers a single crisp pop. The lantern blooms with warm amber light, illuminating the entire fork in the road.

Even Sparky emerges from behind the barrel to applaud.`,
      },
      {
        id: 'choice-boulty-team',
        verb: 'Hold the glass shade steady',
        label: 'Let Boulty try a gentle glow while Sparky stands by with a bucket',
        characterName: 'Sparky',
        characterImage: '/images/creatures/Sparky.webp',
        virtueType: 'honor',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Backup buckets are the quiet foundation of every sensible guild.',
        resolutionText: `The lantern flickers twice, emits a modest puff of violet smoke, and settles into a cheerful steady burn. No barrels are harmed.`,
      },
      {
        id: 'choice-boulty-max',
        verb: 'Encourage maximum voltage',
        label: 'Tell Boulty not to hold back and light up the entire county',
        characterName: 'Boulty',
        characterImage: '/images/creatures/Boulty.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 15,
        outcomeTier: 'disaster',
        lessonMoral: 'Enthusiasm without a dimmer switch gets expensive quickly.',
        resolutionText: `For half a second, Lantern Lane is visible from the upper atmosphere. Then the brass lamp pops neatly off its hinge and lands in a cabbage patch.

You leave 15 gold with the local lamplighter and a polite note of apology.`,
      },
    ],
  },
  {
    id: 'story-flippur-puddle',
    storyNumber: 'Tale 17',
    title: 'Flippur and the royal puddle',
    spawnCadence: 'daily',
    preferredTiles: ['grass', 'sand', 'forest'],
    characters: [
      { name: 'Flippur', image: '/images/creatures/Flippur.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' },
    ],
    avatarImage: '/images/creatures/Flippur.webp',
    locationName: 'Raindrop hollow',
    rumorHint: 'Flippur is reportedly hosting a grand splash exhibition in a modest Realm puddle.',
    narrativeText: `After a light morning shower, a puddle roughly the size of a dinner plate had collected beside the footpath. Flippur was standing at its rim wearing imaginary diving goggles.

"Behold," Flippur declared proudly. "The Grand Valoreth Aquatics Arena. Admission is free, though front-row spectators may experience mild mist."

Leaf stood three paces back holding a dry towel. "It is two inches deep, Flippur. Even a frog would ask for a refund."

Flippur beamed at you. "Care to judge the opening belly-flop?"`,
    choices: [
      {
        id: 'choice-flippur-judge',
        verb: 'Hold up a ten-out-of-ten scorecard',
        label: 'Play along with solemn Olympic gravitas',
        characterName: 'Flippur',
        characterImage: '/images/creatures/Flippur.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Joy rarely waits for an Olympic-sized swimming pool.',
        resolutionText: `Flippur executes a tidy, remarkably dignified splash that sends shimmering droplets across the clover. Upon seeing your perfect score, he bows thrice and flicks a gleaming lost coin from the mud straight into your hand.`,
      },
      {
        id: 'choice-flippur-towel',
        verb: 'Stand beside Leaf with a spare towel',
        label: 'Cheer warmly from a sensible, splash-proof distance',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'honor',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'You can support a friend wholeheartedly without soaking your socks.',
        resolutionText: `Flippur completes three enthusiastic laps in a circle, accepts the warm towel with gratitude, and shares a pocketful of polished river pebbles.`,
      },
      {
        id: 'choice-flippur-measure',
        verb: 'Measure the puddle with a ruler',
        label: 'Point out that it falls well short of official municipal pond bylaws',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'knowledge',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Bringing a ruler to a puddle splash is a quick way to end the party.',
        resolutionText: `Flippur listens politely to your municipal depth calculations, then accidentally splashes your trouser cuffs while stepping out.

Leaf tries very hard not to smirk.`,
      },
    ],
  },
  {
    id: 'story-hailey-umbrella',
    storyNumber: 'Tale 18',
    title: 'Hailey and the polite hailstorm',
    spawnCadence: 'daily',
    preferredTiles: ['ice', 'snow', 'grass', 'road'],
    characters: [
      { name: 'Hailey', image: '/images/creatures/Hailey.webp' },
      { name: 'Blizzey', image: '/images/creatures/Blizzey.webp' },
    ],
    avatarImage: '/images/creatures/Hailey.webp',
    locationName: 'Frostbell lane',
    rumorHint: 'A single tiny cloud has been following Hailey across the Realm all afternoon.',
    narrativeText: `Above an otherwise sunny meadow hung one remarkably stubborn silver cloud, drifting directly over Hailey's head and dropping occasional hailstones the size of peas.

"Honestly, it is just poor manners," Hailey sighed, tapping a small ice pellet off her shoulder. "I sneezed once on Tuesday and this cloud has followed me like a grumpy butler ever since."

Blizzey caught a hailstone in a teacup. "On the bright side, our iced lemonades are sorted until Friday."

Hailey looked at you hopefully. "Do you know any polite way to dismiss a cloud?"`,
    choices: [
      {
        id: 'choice-hailey-lemonade',
        verb: 'Set up an impromptu iced tea stall',
        label: 'Put the grumpy cloud to work chilling drinks for passing travellers',
        characterName: 'Blizzey',
        characterImage: '/images/creatures/Blizzey.webp',
        virtueType: 'craft',
        virtuePoints: 20,
        goldReward: 45,
        outcomeTier: 'great',
        lessonMoral: 'When life hands you an uninvited hail cloud, charge two copper for chilled lemonade.',
        resolutionText: `Within ten minutes, six warm travellers line up for frost-chilled tea. Feeling unexpectedly appreciated, the silver cloud puffs up with pride, sprinkles one final polite flurry of ice cubes, and drifts peacefully away.`,
      },
      {
        id: 'choice-hailey-walk',
        verb: 'Share your cloak and stroll to the sunlit hill',
        label: 'Walk calmly together until the chilly mood blows over',
        characterName: 'Hailey',
        characterImage: '/images/creatures/Hailey.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Bad weather shrinks noticeably when you do not walk under it alone.',
        resolutionText: `Halfway up the warm grass slope, the cloud yawns, dissolves into a harmless silver mist, and leaves behind a crisp rainbow and a grateful Hailey.`,
      },
      {
        id: 'choice-hailey-shout',
        verb: 'Sternly order the cloud to leave',
        label: 'Wag a finger at the sky and cite Valoreth weather etiquette',
        characterName: 'Hailey',
        characterImage: '/images/creatures/Hailey.webp',
        virtueType: 'might',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Clouds do not respond well to formal reprimands.',
        resolutionText: `The cloud pauses thoughtfully, shifts two feet to the left, and drops a single remarkably accurate hailstone down the back of your collar before floating away.`,
      },
    ],
  },
  {
    id: 'story-icey-scarf',
    storyNumber: 'Tale 19',
    title: 'Icey and the knitted sweater',
    spawnCadence: 'daily',
    preferredTiles: ['ice', 'snow', 'grass'],
    characters: [
      { name: 'Icey', image: '/images/creatures/Icey.webp' },
      { name: 'Embera', image: '/images/creatures/Embera.webp' },
    ],
    avatarImage: '/images/creatures/Icey.webp',
    locationName: 'Chilly knoll',
    rumorHint: 'Icey was last seen admiring a remarkably bright woollen scarf in the Realm.',
    narrativeText: `Icey was standing very still beside a wooden bench, wearing a bright crimson woollen scarf that someone had kindly knitted for winter.

"I am made entirely of glacial frost," Icey murmured, looking torn. "Technically I do not get cold. In fact, wool makes me slightly damp around the ears."

Embera sat warming her mittens nearby. "Then take it off, Icey! Nobody will mind."

"Ah," Icey whispered, "but Leaf spent three evenings knitting the tassels. I cannot hurt his feelings."`,
    choices: [
      {
        id: 'choice-icey-banner',
        verb: 'Wear it as a ceremonial belt sash',
        label: 'Show off the craftsmanship without overheating Icey’s frosty collar',
        characterName: 'Icey',
        characterImage: '/images/creatures/Icey.webp',
        virtueType: 'honor',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Thoughtful compromises keep both frost spirits and knitters happy.',
        resolutionText: `Tied neatly like a knight's sash, the crimson wool looks remarkably dashing and keeps Icey's frost perfectly crisp.

Embera nods in approval and passes you a warm guild coin for diplomatic excellence.`,
      },
      {
        id: 'choice-icey-honest',
        verb: 'Thank Leaf and trade for a chilly linen ribbon',
        label: 'Be gently honest about frost-creature fashion needs',
        characterName: 'Embera',
        characterImage: '/images/creatures/Embera.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Kind honesty is far easier to wear than an itchy scarf.',
        resolutionText: `Icey practices a gracious thank-you speech, drapes the scarf over Embera's chilly shoulders instead, and feels instantly lighter.`,
      },
      {
        id: 'choice-icey-keep',
        verb: 'Insist on wearing two more wool layers',
        label: 'Commit fully to winter fashion regardless of basic thermodynamics',
        characterName: 'Icey',
        characterImage: '/images/creatures/Icey.webp',
        virtueType: 'vitality',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Politeness has limits when you are slowly turning into a puddle.',
        resolutionText: `Within three minutes, Icey begins dripping briskly into his boots like an apologetic snowman. Embera swiftly rescues the scarf before it shrinks to the size of a sock.`,
      },
    ],
  },
  {
    id: 'story-fireon-toast',
    storyNumber: 'Tale 20',
    title: 'Fireon and the stubborn campfire',
    spawnCadence: 'daily',
    preferredTiles: ['grass', 'forest', 'road'],
    characters: [
      { name: 'Fireon', image: '/images/creatures/Fireon.webp' },
      { name: 'Rockie', image: '/images/creatures/Rockie.webp' },
    ],
    avatarImage: '/images/creatures/Fireon.webp',
    locationName: 'Traveler clearing',
    rumorHint: 'A smell of slightly ambitious toast has been drifting from Fireon’s camp in the Realm.',
    narrativeText: `Fireon was kneeling beside a ring of stones, glaring at a slice of bread skewered on a twig that had somehow turned entirely charcoal black on one side while remaining raw dough on the other.

"I am a creature of pure elemental flame," Fireon muttered darkly. "I can melt iron ore before breakfast. Why does sourdough defeat me?"

Rockie gently turned a marshmallow on a long stick. "Perhaps because iron ore does not mind being shouted at at eight hundred degrees."

Fireon looked up at you with quiet desperation. "Be honest. Is toast supposed to smoke like a signal tower?"`,
    choices: [
      {
        id: 'choice-fireon-embers',
        verb: 'Move the bread over the quiet glowing embers',
        label: 'Show Fireon that steady low heat beats dramatic flames',
        characterName: 'Fireon',
        characterImage: '/images/creatures/Fireon.webp',
        virtueType: 'craft',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Steady warmth builds far more than a dramatic flare.',
        resolutionText: `Held patiently over the soft orange coals, the next slice turns a crisp, textbook golden brown. Fireon stares at it as though he has just forged a legendary sword, and rewards you generously from his travel purse.`,
      },
      {
        id: 'choice-fireon-scrape',
        verb: 'Scrape the burnt crust and add honey',
        label: 'Rescue breakfast with optimism and a generous spoonful of clover honey',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Clover honey forgives a multitude of culinary sins.',
        resolutionText: `With a light scrape and a swirl of honey, the toast becomes entirely edible. Rockie declares it "rustic" and Fireon recovers his pride.`,
      },
      {
        id: 'choice-fireon-roar',
        verb: 'Try an even bigger flame for half a second',
        label: 'Attempt flash-seared lightning toast at full dragon temperature',
        characterName: 'Fireon',
        characterImage: '/images/creatures/Fireon.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 12,
        outcomeTier: 'disaster',
        lessonMoral: 'Flash-searing sourdough mostly produces a very neat pile of ash.',
        resolutionText: `The slice vanishes in a heroic puff of cinnamon-scented smoke, along with half the twig. You chip in 12 gold to buy a fresh loaf from the next cart.`,
      },
    ],
  },
  {
    id: 'story-embera-kettle',
    storyNumber: 'Tale 21',
    title: 'Embera and the impatient stew',
    spawnCadence: 'daily',
    preferredTiles: ['grass', 'road', 'forest'],
    characters: [
      { name: 'Embera', image: '/images/creatures/Embera.webp' },
      { name: 'Buldour', image: '/images/creatures/Buldour.webp' },
    ],
    avatarImage: '/images/creatures/Embera.webp',
    locationName: 'Hearthstone bend',
    rumorHint: 'Embera has set up a bubbling copper cauldron along a quiet bend in your Realm.',
    narrativeText: `Embera was lifting the heavy lid of her stew pot every twelve seconds to see if the carrots had softened yet.

"They are mocking me," Embera informed a passing sparrow. "I have stared at them four times and they remain stubbornly crunchy."

Buldour leaned on his mallet, chuckling. "Every time you lift the lid, lass, all the steam escapes and the carrots get another five minutes of holiday."

Embera hovered her hand over the handle again. "Yes, well, how else do we know they are behaving?"`,
    choices: [
      {
        id: 'choice-embera-timer',
        verb: 'Sit on a log and leave the lid closed',
        label: 'Trade stories with Buldour until the aroma tells you it is ready',
        characterName: 'Buldour',
        characterImage: '/images/creatures/Buldour.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Watched pots and watched habits both cook faster when you stop peeking every ten seconds.',
        resolutionText: `Ten unbothered minutes later, a rich scent of thyme and sweet carrots drifts across the lane. The stew turns out magnificent, and Embera insists on tucking a generous pouch of spice coins into your bag.`,
      },
      {
        id: 'choice-embera-chop',
        verb: 'Slice the carrots slightly smaller',
        label: 'Help prep the pot neatly so dinner arrives right on schedule',
        characterName: 'Embera',
        characterImage: '/images/creatures/Embera.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Breaking a stubborn task into smaller pieces saves half the simmering time.',
        resolutionText: `With tidy coin-sized slices, the carrots soften in half the usual time. Buldour raises his wooden spoon in salute.`,
      },
      {
        id: 'choice-embera-peek',
        verb: 'Offer to take turns lifting the lid',
        label: 'Establish a rigorous two-person carrot supervision schedule',
        characterName: 'Embera',
        characterImage: '/images/creatures/Embera.webp',
        virtueType: 'knowledge',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Micromanaging a stew pot only produces lukewarm carrots.',
        resolutionText: `By dusk, you have inspected the carrots nineteen times and achieved a soup that can best be described as "enthusiastically tepid." Buldour quietly orders bread and cheese instead.`,
      },
    ],
  },
  {
    id: 'story-voulty-compass',
    storyNumber: 'Tale 22',
    title: 'Voulty and the spinning compass',
    spawnCadence: 'daily',
    preferredTiles: ['road', 'grass', 'sand'],
    characters: [
      { name: 'Voulty', image: '/images/creatures/Voulty.webp' },
      { name: 'Grove Fox', image: '/images/creatures/GroveFox.webp' },
    ],
    avatarImage: '/images/creatures/Voulty.webp',
    locationName: 'Copper milepost',
    rumorHint: 'Voulty is reportedly perplexed by a brass compass somewhere along the Realm paths.',
    narrativeText: `Voulty was holding a brass pocket compass at arm's length, frowning as the needle spun briskly around like a tiny propeller.

"North appears to be everywhere today," Voulty observed dryly. "Which is marvellous news if you are lost, though rather unhelpful if you want lunch."

Grove Fox peered over his shoulder, ears twitching. "Voulty, you are literally humming with static electricity. The needle is just trying to shake your hand."

Voulty blinked. "Ah. That would explain why my keys stuck to the signpost earlier."`,
    choices: [
      {
        id: 'choice-voulty-sun',
        verb: 'Navigate by the sun and the castle spire',
        label: 'Tuck the dizzy compass away and read the skyline instead',
        characterName: 'Grove Fox',
        characterImage: '/images/creatures/GroveFox.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 45,
        outcomeTier: 'great',
        lessonMoral: 'When your fancy gadget gets confused, look up at the actual world.',
        resolutionText: `Following the sunlight on the western ridge brings you straight to the roadside tea house in six minutes flat. Voulty thanks you with a crisp silver coin and promises to keep his static away from the silverware.`,
      },
      {
        id: 'choice-voulty-hold',
        verb: 'Hold the compass five paces back',
        label: 'Take a quick reading outside Voulty’s personal magnetic field',
        characterName: 'Voulty',
        characterImage: '/images/creatures/Voulty.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'A little distance often clears up a noisy reading.',
        resolutionText: `Five paces away, the brass needle snaps calmly to true north. Voulty jots down the bearing with immense satisfaction.`,
      },
      {
        id: 'choice-voulty-spin',
        verb: 'Follow whichever way the needle stops first',
        label: 'Embrace pure magnetic destiny and march straight ahead',
        characterName: 'Voulty',
        characterImage: '/images/creatures/Voulty.webp',
        virtueType: 'vitality',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Magnetic destiny has a suspicious habit of leading straight into brambles.',
        resolutionText: `The compass leads you in one remarkably tidy circle right back to the exact milepost where you started. Grove Fox politely refrains from saying "I told you so."`,
      },
    ],
  },
  {
    id: 'story-seqoio-nap',
    storyNumber: 'Tale 23',
    title: 'Seqoio and the hurried squirrel',
    spawnCadence: 'daily',
    preferredTiles: ['forest', 'grass'],
    characters: [
      { name: 'Seqoio', image: '/images/creatures/Seqoio.webp' },
      { name: 'Oaky', image: '/images/creatures/Oaky.webp' },
    ],
    avatarImage: '/images/creatures/Seqoio.webp',
    locationName: 'Elder bark grove',
    rumorHint: 'Seqoio has been seen standing quietly in a wooded corner of your Realm, watching a frantic squirrel.',
    narrativeText: `A squirrel had darted past Seqoio's roots seven times in three minutes, carrying a single acorn as though the sky were closing at noon.

"Forgive me," Seqoio murmured in a voice like creaking oak beams. "Is there an acorn emergency I failed to receive a memo about?"

Oaky chuckled from a nearby stump. "He mislaid his winter stash last Tuesday and has been running laps around the grove ever since."

Seqoio gently tapped a mossy hollow right beside his left foot, where twenty-four tidy acorns sat gleaming. "Should we tell him, or let him finish his cardio?"`,
    choices: [
      {
        id: 'choice-seqoio-point',
        verb: 'Place one acorn neatly in plain sight',
        label: 'Leave a gentle trail straight back to the mossy hollow',
        characterName: 'Seqoio',
        characterImage: '/images/creatures/Seqoio.webp',
        virtueType: 'honor',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Quiet kindness solves more panic than loud advice.',
        resolutionText: `The squirrel skids to a halt, spots the trail, and lets out a squeak of profound relief upon rediscovering his entire treasury. In gratitude, he rolls a forgotten brass button and three shiny coins right to your boots.`,
      },
      {
        id: 'choice-seqoio-breathe',
        verb: 'Invite the squirrel to pause for a sip of dew',
        label: 'Slow the frantic pace down for thirty calm seconds',
        characterName: 'Oaky',
        characterImage: '/images/creatures/Oaky.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Standing still for thirty seconds often reveals what you ran past seven times.',
        resolutionText: `The moment the squirrel stops sprinting, he blinks, looks down, and spots his own hollow two feet away. Oaky laughs softly and hands you a carved wooden token.`,
      },
      {
        id: 'choice-seqoio-chase',
        verb: 'Sprint alongside the squirrel to help search',
        label: 'Match his frantic pace around the elder trees',
        characterName: 'Oaky',
        characterImage: '/images/creatures/Oaky.webp',
        virtueType: 'vitality',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Joining somebody else’s panic mostly produces two tired people.',
        resolutionText: `After four breathless laps around the grove, both you and the squirrel collapse beside the exact mossy hollow you started next to. Seqoio politely offers you a leaf to fan yourself.`,
      },
    ],
  },
  {
    id: 'story-turtlo-umbrella',
    storyNumber: 'Tale 24',
    title: 'Turtlo and the sunny parasol',
    spawnCadence: 'daily',
    preferredTiles: ['grass', 'road', 'sand'],
    characters: [
      { name: 'Turtlo', image: '/images/creatures/Turtlo.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
    ],
    avatarImage: '/images/creatures/Turtlo.webp',
    locationName: 'Sunbeam footpath',
    rumorHint: 'Turtlo is reportedly strolling across the Realm carrying a remarkably large striped umbrella.',
    narrativeText: `There was not a single cloud anywhere over Valoreth, yet Turtlo was marching proudly down the lane beneath a giant striped rain umbrella.

Turtoisy peered over his spectacles. "Expecting a localized monsoon, cousin?"

"Not at all," Turtlo replied crisply. "I read that prepared travellers never get caught out. Therefore I carry an umbrella, a lantern, three spare laces, and a small folding stool."

Turtoisy glanced at the creaking backpack. "Marvellous. Though at this weight you may not reach the tavern before next Thursday."`,
    choices: [
      {
        id: 'choice-turtlo-shade',
        verb: 'Compliment the shade and lighten the pack',
        label: 'Keep the parasol for the sun and stow the folding stool by the gate',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Being prepared is wise; carrying your entire attic is optional.',
        resolutionText: `Relieved of the folding stool and two bricks he forgot were in the side pocket, Turtlo glides down the road in cool shade and insists on sharing his travel coins over tea.`,
      },
      {
        id: 'choice-turtlo-share',
        verb: 'Walk under the umbrella together',
        label: 'Enjoy the portable patch of shade at a leisurely turtle stroll',
        characterName: 'Turtlo',
        characterImage: '/images/creatures/Turtlo.webp',
        virtueType: 'honor',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'A ridiculous umbrella becomes a splendid idea the moment two friends fit under it.',
        resolutionText: `The three of you stroll comfortably out of the midday glare, and Turtlo beams with pride at having been vindicated.`,
      },
      {
        id: 'choice-turtlo-extra',
        verb: 'Suggest packing a winter coat just in case',
        label: 'Encourage Turtlo to prepare for every conceivable climate at once',
        characterName: 'Turtlo',
        characterImage: '/images/creatures/Turtlo.webp',
        virtueType: 'castle',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Preparing for every imaginary disaster leaves no room to enjoy today.',
        resolutionText: `Turtlo enthusiastically adds a woollen cloak and two snowshoes to his satchel, promptly tips gently backwards onto his shell, and requires both you and Turtoisy to set him upright again.`,
      },
    ],
  },
];
