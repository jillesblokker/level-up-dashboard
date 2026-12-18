import { StoryAdventure } from '@/lib/storybook-manager';

export const STORY_ADVENTURES: StoryAdventure[] = [
  {
    id: 'story-sparky-pace',
    storyNumber: 'Tale 1',
    title: 'Sparky and the gentlemanly jog',
    characters: [
      { name: 'Sparky', image: '/images/creatures/Sparky.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' }
    ],
    avatarImage: '/images/creatures/Sparky.webp',
    locationName: 'South meadow bridle path',
    narrativeText: `Sparky had announced to three sheep and a hedge that he intended to shatter the Valoreth land-speed record before elevenses. Four seconds later, he had overtaken two startled butterflies and collapsed face-first into a dandelion patch.

"My calves," Sparky wheezed to the daisies, "have formally handed in their resignation. Tomorrow's courier trial is ruined."

Down the gravel path came Archmage Turtoisy, travelling at the dignified velocity of an armchair on a Sunday afternoon, balancing an unspilled saucer of Earl Grey on his shell.

"Do stop dramatising the botany, lad," Turtoisy murmured, squinting fondly at the sky. "Lightning is terribly impressive for half a second. Real travel, however, is mostly polite negotiation with your lungs."

Leaf strolled up carrying a pewter flask. "He does rather look like a felled kettle. Care to borrow his walking pace, Sparky?"`,
    dialogue: [
      {
        speaker: 'Sparky',
        speakerImage: '/images/creatures/Sparky.webp',
        text: 'Sparky had announced a record-breaking sprint, overtook two bewildered butterflies, and immediately collapsed in a hedgerow. "My calves have formally handed in their resignation. Tomorrow\'s courier trial is ruined."'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy ambled past with an unspilled teacup on his shell. "Lightning is terribly impressive for half a second, lad. Real travel is mostly polite negotiation with your lungs."'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf arrived with a pewter flask of water. "He does look rather like an overturned kettle. Shall we ask Turtoisy to set the pace?"'
      }
    ],
    choices: [
      {
        id: 'choice-jog-turtoisy',
        verb: 'Keep Turtoisy\'s tea pace',
        label: 'Match his absurdly modest stride without checking your pocket watch',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'A pace humble enough to hold a conversation beats a heroic sprint that ends in a ditch.',
        resolutionText: `Sparky agrees, looking mildly offended at the sheer lack of wind whistling past his ears.

By minute four, something peculiar happens: his lungs stop filing complaints. By minute ten, they have rounded the entire southern wall, discussed the questionable state of Valerion's aqueduct valves, and overtaken three overly ambitious squirrels who bolted at the gate.

"Good heavens," Sparky murmurs, upright and entirely un-fainted. "It turns out running slowly still covers ground." Turtoisy pins a tin ribbon shaped like a tortoise onto his scarf.`
      },
      {
        id: 'choice-breathe-leaf',
        verb: 'Regulate the bellows',
        label: 'Breathe steadily through the nose as though inspecting a quiet museum',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Unpanicked breathing convinces your body there is no wolf behind the hedge.',
        resolutionText: `Leaf instructs Sparky to inhale calmly through his nose and stop huffing like an offended steam engine.

Sparky's erratic blue sparks settle into an even, clockwork hum. He finishes the entire meadow circuit looking surprisingly composed, even pausing near the stile to admire a beetle without needing to lie down.`
      },
      {
        id: 'choice-sprint-fast',
        verb: 'Sprint regardless',
        label: 'Declare moderation cowardly and bolt for the horizon immediately',
        characterName: 'Sparky',
        characterImage: '/images/creatures/Sparky.webp',
        virtueType: 'might',
        virtuePoints: 10,
        goldReward: 20,
        lessonMoral: 'Heroics performed at full tilt generally require an afternoon nap afterward.',
        resolutionText: `Sparky vanishes in a crackle of violet dignity. For six heroic seconds, he is undoubtedly the fastest creature in southern Valoreth.

At second seven, both shoes come untied and he slides gracefully into the duck pond. Turtoisy arrives nine minutes later, fishes him out with a walking stick, and offers him half a dry scone. "Splendid dash, though. Very theatrical."`
      }
    ]
  },
  {
    id: 'story-leaf-tidy',
    storyNumber: 'Tale 2',
    title: 'Leaf and the committee of clutter',
    characters: [
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' },
      { name: 'Rockie', image: '/images/creatures/Rockie.webp' }
    ],
    avatarImage: '/images/creatures/Leaf.webp',
    locationName: "Leaf's damp conservatory",
    narrativeText: `Leaf was sitting on a stack of unopened alchemy bills, glaring stiffly at an untidy room as though it had insulted his grandmother.

Three teacups, seven botany manuals, and an unlabelled sack of moss occupied every surface. Rather than move any of them, Leaf had spent forty minutes drafting a formal apology to himself for being behind schedule.

"The whole cottage requires an architectural overhaul," Leaf sighed miserably. "One simply cannot begin before Tuesday."

A polite shadow fell across the casement. Rockie peered in, adjusting the fresh pink daisy tucked neatly behind his granite ear.

"Pardon the intrusion, Mr Leaf," Rockie rumbled. "Stonehenge was famously erected across several centuries because nobody wanted to move the second boulder before lunch. Might we merely evict three books first?"`,
    dialogue: [
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf sat atop three botany books glaring at the floor. "The entire cottage needs an architectural overhaul. Since I cannot fix everything before tea, I have elected to sit here and sulk."'
      },
      {
        speaker: 'Rockie',
        speakerImage: '/images/creatures/Rockie.webp',
        text: 'Rockie leaned his mossy shoulder through the window, adjusting his pink daisy. "Stonehenge was built in phases, Mr Leaf. Might we merely rescue three innocent books before debating the furniture?"'
      }
    ],
    choices: [
      {
        id: 'choice-pick-three',
        verb: 'Rescue precisely three books',
        label: 'Clear one corner of the desk and refuse to think about the rest',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'A table cleared of three objects quietly humiliates the rest of the mess into tidying itself.',
        resolutionText: `With profound reluctance, Leaf carries three heavy herbals back to the oak shelf. It takes forty-two seconds.

To his mild irritation, the cleared corner of oak looks rather handsome. Without intending to, he nudges a stray saucer to the sink—and by the time the kettle whistles, one can actually locate the floorboards.`
      },
      {
        id: 'choice-help-rockie',
        verb: 'Draft Rockie as porter',
        label: 'Hand the suspiciously heavy crates to a creature made of granite',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Delegating boulders to someone built from rock is scarcely a moral failing.',
        resolutionText: `Rockie hoists two tea-chests of gravel and misplaced flowerpots as though they contain feathers, pausing only to rescue a worm he nearly stepped on.

Together you sort the cottage in twelve brisk minutes. Rockie accepts a polished river pebble for his collection and departs humming pleasantly.`
      },
      {
        id: 'choice-hide-bed',
        verb: 'Conceal under the eiderdown',
        label: 'Sweep all evidence beneath the bedframe before guests look closely',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'honor',
        virtuePoints: 10,
        goldReward: 20,
        lessonMoral: 'Furniture is remarkably poor at keeping secrets when shoved from underneath.',
        resolutionText: `Leaf executes a sweeping manoeuvre with a hearth-broom. Everything vanishes beneath the valance.

Unfortunately, there are so many potted ferns underneath that the mattress rises six inches into the air like a suspicious soufflé, and a teapot lid clatters back onto the rug. Leaf sighs, rolls up his sleeves, and fetches the proper crate.`
      }
    ]
  },
  {
    id: 'story-flamio-sleep',
    storyNumber: 'Tale 3',
    title: 'Flamio and the midnight audit',
    characters: [
      { name: 'Flamio', image: '/images/creatures/Flamio.webp' },
      { name: 'Sage Owl', image: '/images/creatures/SageOwl.webp' }
    ],
    avatarImage: '/images/creatures/Flamio.webp',
    locationName: 'North watchtower hearth',
    narrativeText: `Half past midnight hung peacefully over Castle Valoreth. The cows were asleep, the moat had stopped rippling, and even Valerion's aqueduct pipes had ceased gurgling for the night.

Inside the watchtower fireplace, however, Flamio was briskly pacing in tight circles, reheating a cold poker with unnecessary enthusiasm.

"Suppose tomorrow's smithy coal arrives damp?" Flamio hissed at the floorboards. "Suppose the bread burns? Suppose I forget which boot belongs on my left foot?!"

Up in the oak rafters, Sage Owl removed his brass spectacles, rubbed the bridge of his beak, and peered down like an exasperated headmaster.

"It is twenty past twelve, Flamio. Even King Necrion's worst ledgers never demanded furnace maintenance before sunrise. Your mind has turned into a runaway committee. Shall we adjourn it until morning?"`,
    dialogue: [
      {
        speaker: 'Flamio',
        speakerImage: '/images/creatures/Flamio.webp',
        text: 'At half past midnight Flamio was rehearsing tomorrow\'s emergencies at full crackle. "Suppose the coal arrives damp? Suppose I forget my chores? Suppose an owl judges my bedtime?!"'
      },
      {
        speaker: 'Sage Owl',
        speakerImage: '/images/creatures/SageOwl.webp',
        text: 'Sage Owl sighed softly from the rafters. "Your thoughts have formed an unruly committee, little ember. Put tomorrow in writing and turn down the lamp before you scorch the mantelpiece."'
      }
    ],
    choices: [
      {
        id: 'choice-dim-lights',
        verb: 'Bank the coals and dim the room',
        label: 'Shut the bright lanterns and breathe slowly until the sparks behave',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 30,
        lessonMoral: 'Darkness and slow breath persuade an over-caffeinated imagination to clock off.',
        resolutionText: `You draw the woollen curtains over the hearth-lanterns until only amber embers remain, and count five unhurried breaths together.

Denied an audience and bright light, Flamio's anxious crackles soften into a polite kettle-hum. Three minutes later, he curls neatly behind the fender and snores a tiny curl of lavender smoke.`
      },
      {
        id: 'choice-write-worries',
        verb: 'Post tomorrow onto parchment',
        label: 'Write down three morning duties so the skull stops holding them',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Paper has a vastly superior memory to a drowsy brain at midnight.',
        resolutionText: `Sage Owl drops a scrap of parchment onto the flagstones.

Flamio scratches down three modest lines: sweep grate, test bellows, fetch porridge. Seeing the entire catastrophe contained on three inches of paper, he blinks in astonishment, folds his arms, and falls promptly asleep.`
      }
    ]
  },
  {
    id: 'story-oaky-stretch',
    storyNumber: 'Tale 4',
    title: 'Oaky develops the stiffness',
    characters: [
      { name: 'Oaky', image: '/images/creatures/Oaky.webp' },
      { name: 'Dolphio', image: '/images/creatures/Dolphio.webp' }
    ],
    avatarImage: '/images/creatures/Oaky.webp',
    locationName: 'Fountain terrace',
    narrativeText: `Oaky had maintained an exemplary guard posture beside the courtyard fountain since quarter past eight—which was admirable discipline, right up until the moment a pigeon landed on his nose and he could not turn his neck to glare at it.

"Hrummm," Oaky creaked, resembling a particularly dignified wardrobe. "I have become solid oak from the elbows down. Should an enemy knight approach from the left, I shall simply have to ignore him."

From the stone basin beside him, Dolphio vaulted neatly through a ring of fountain spray, landed back in the water, and inspected Oaky critically.

"You look terribly ornamental, old chap," Dolphio remarked cheerfully. "Have you considered moving your shoulders at least once before autumn?"`,
    dialogue: [
      {
        speaker: 'Oaky',
        speakerImage: '/images/creatures/Oaky.webp',
        text: 'Oaky had stood frozen at attention for four hours straight. "I appear to have petrified myself in the line of duty. If trouble approaches from my left flank, I shall have to handle it purely by frowning."'
      },
      {
        speaker: 'Dolphio',
        speakerImage: '/images/creatures/Dolphio.webp',
        text: 'Dolphio surfaced beside the stone lip, glistening cheerfully. "Very regal, Oaky, though even drawbridges get oiled occasionally. Care to move a branch before dusk?"'
      }
    ],
    choices: [
      {
        id: 'choice-branch-stretch',
        verb: 'Perform a dignified sway',
        label: 'Reach skyward and tilt gently side to side like a civilised willow',
        characterName: 'Oaky',
        characterImage: '/images/creatures/Oaky.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'One minute of unhurried movement spares hours of complaining to passers-by.',
        resolutionText: `With a sound like an ancient wardrobe unlocking, Oaky lifts his wooden arms toward the clouds and sways solemnly left, then right.

Three stiff knots in his bark release in satisfying pops, scattering two acorns and one startled sparrow. "Splendid," Oaky rumbles, rotating both shoulders. "I believe I can turn toward visitors again."`
      },
      {
        id: 'choice-fountain-break',
        verb: 'Take a civilised water break',
        label: 'Step down from your post and splash cool fountain water on your leaves',
        characterName: 'Dolphio',
        characterImage: '/images/creatures/Dolphio.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Even stubborn timber wilts when nobody brings a watering can.',
        resolutionText: `Oaky steps down off his plinth while Dolphio sends a precise arc of cold spring water across his dusty crown.

The dry leaves drink it in, deepening from dusty olive to crisp emerald, and Oaky admits—privately—that staring at one brick wall without water is slightly over-rated.`
      }
    ]
  },
  {
    id: 'story-penguin-walk',
    storyNumber: 'Tale 5',
    title: 'Penguin and the tyranny of friction',
    characters: [
      { name: 'Penguin', image: '/images/Animals/penguin.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' }
    ],
    avatarImage: '/images/Animals/penguin.webp',
    locationName: 'Southern clover slope',
    narrativeText: `Happy Penguin firmly believed that legs were a brief decorative afterthought designed solely for waiting in fishmonger queues. In winter he tobogganed everywhere on his waistcoat at dazzling speeds.

Unfortunately, July had arrived unannounced.

Penguin launched himself onto the clover meadow with supreme confidence, travelled precisely four inches, and came to a damp halt with daisies wedged under his beak.

"An outrage," Penguin declared indignantly from the turf. "Whoever upholstered this mountain in grass ought to be sacked. Walking twenty paces up an incline is sheer barbarism."

Leaf sat politely on a stone marker nearby. "Still, the orchard at the top isn't sliding down to meet us. Twenty modest steps?"`,
    dialogue: [
      {
        speaker: 'Penguin',
        speakerImage: '/images/Animals/penguin.webp',
        text: 'Happy Penguin launched into a triumphant belly-slide on summer turf and stopped dead in four inches. "An outrage! Whoever replaced the ice with lawn ought to be summoned before the guild!"'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf tapped his little root against the cobbles. "Unfortunately, the apple orchard refuses to toboggan downhill. Twenty modest steps together?"'
      }
    ],
    choices: [
      {
        id: 'choice-twenty-steps',
        verb: 'March twenty brisk paces',
        label: 'Lock flippers with Leaf and count twenty ridiculous, steady strides',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'Twenty honest steps today settle into legs capable of mountains next month.',
        resolutionText: `With the solemnity of a regiment inspecting suspect boots, Penguin and Leaf count aloud: one, two, three—all the way to twenty.

By step nineteen, Penguin stops scowling at his ankles and realises he has reached the crest of the knoll without a single grass stain. "Hmph," he mutters, visibly pleased. "Barely worse than ice. Don't tell the gulls."`
      },
      {
        id: 'choice-apple-snack',
        verb: 'Consult the orchard',
        label: 'Pursue the promise of cold orchard apples waiting at the hilltop',
        characterName: 'Penguin',
        characterImage: '/images/Animals/penguin.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Dignity evaporates quickly when crisp orchard snacks await at the top of a hill.',
        resolutionText: `Leaf casually mentions crisp honeyed apples near the upper bench.

Penguin's disapproval cools at once into brisk, purposeful marching. They crest the hill together, split an apple on a mossy stone, and inspect the kingdom roofs below.`
      }
    ]
  },
  {
    id: 'story-grove-fox-vase',
    storyNumber: 'Tale 6',
    title: 'Grove Fox and the shattered heirloom',
    characters: [
      { name: 'Grove Fox', image: '/images/creatures/GroveFox.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' }
    ],
    avatarImage: '/images/creatures/GroveFox.webp',
    locationName: 'Royal Library veranda',
    narrativeText: `Grove Fox had been demonstrating an entirely unnecessary backward vault on the Library veranda when his tail swept a Ming-style Valoreth teapot squarely off its plinth.

It landed with the sort of crisp porcelain crash that makes an entire wing of scholars drop their quills.

"Ah," whispered Grove Fox to the nine fragments. "Right. Technically the floor jumped up to meet it. If I nudge these neatly under the lavender hedge, perhaps Archmage Turtoisy will assume the pot eloped."

Slow, rhythmic footsteps echoed down the oak gallery, accompanied by the gentle clink of an empty saucer.

"Concealing a broken teapot in a rosebush rarely fools a mage," Turtoisy called mildly before even rounding the corner. "Nor, oddly enough, does it help one's digestion."`,
    dialogue: [
      {
        speaker: 'Grove Fox',
        speakerImage: '/images/creatures/GroveFox.webp',
        text: 'Grove Fox stared down at nine porcelain shards on the flagstones. "Technically the veranda floor leaped upward. If I nudge these beneath the lavender, perhaps nobody will miss the teapot."'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy\'s slow footsteps paused at the archway. "Lavender hedges make poor alibis, lad. A candid apology mends things much quicker than subterfuge."'
      }
    ],
    choices: [
      {
        id: 'choice-confess-truth',
        verb: 'Own up cleanly',
        label: 'Present the shards honestly and volunteer with the golden lacquer',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'honor',
        virtuePoints: 20,
        goldReward: 35,
        lessonMoral: 'Owning a blunder early turns an awkward afternoon into golden-seamed porcelain.',
        resolutionText: `Swallowing his pride, Grove Fox collects all nine shards into his waistcoat and lays them cleanly beside Turtoisy's chair. "I attempted an aerial pirouette, sir, and the teapot disagreed."

Turtoisy chuckles fondly and fetches a tiny bottle of golden resin. An hour later the seams gleam like winter sunbeams, and the teapot pours better than before.`
      },
      {
        id: 'choice-sweep-rosebush',
        verb: 'Consult the rosebush',
        label: 'Brush the pieces into the thorns and whistle nonchalantly',
        characterName: 'Grove Fox',
        characterImage: '/images/creatures/GroveFox.webp',
        virtueType: 'craft',
        virtuePoints: 10,
        goldReward: 15,
        lessonMoral: 'Stashed mistakes rattle louder inside your conscience than porcelain on stone.',
        resolutionText: `Grove Fox flicks the porcelain under the hedge and whistles a jaunty tune—until a teacup-sized bulge ruins the symmetry of the garden and his stomach knots tightly through lunch.

Half an hour later he trudges back, scratches his arm retrieving all nine pieces, and confesses anyway. Turtoisy merely hands over the lacquer. "I wondered how long the hedge would hold out. Pull up a stool, lad."`
      }
    ]
  },
  {
    id: 'story-montano-boulder',
    storyNumber: 'Tale 7',
    title: 'Montano and the unreasonable rock',
    characters: [
      { name: 'Montano', image: '/images/creatures/Montano.webp' },
      { name: 'Rockie', image: '/images/creatures/Rockie.webp' }
    ],
    avatarImage: '/images/creatures/Montano.webp',
    locationName: 'North quarry yard',
    narrativeText: `Montano had chosen the single largest slab of granite in the Iron Peaks quarry—roughly the weight of a small chapel—and decided he was going to hoist it overhead before supper to impress two passing donkeys.

His knees clicked ominously. His lower back filed a formal protest. The boulder remained calmly anchored to the geology of the northern hemisphere.

"Ungh!" Montano grunted, stubborn as rusted iron. "Either I lift this mountain in one theatrical heave, or my honor as vanguard is besmirched!"

Sitting peacefully upon a crate nearby, Rockie adjusted his daisy and cleared a gravelly throat.

"Speaking from professional experience as stone," Rockie observed politely, "granite does not care about theatrical dignity. Break your spine today and you'll spend three weeks sipping soup through a straw. Why not lift a stone that actually respects your vertebrae?"`,
    dialogue: [
      {
        speaker: 'Montano',
        speakerImage: '/images/creatures/Montano.webp',
        text: 'Montano braced under a boulder the size of an innkeeper\'s cart. "Stand back! I shall hoist this entire cliff-face at once, or perish proudly!"'
      },
      {
        speaker: 'Rockie',
        speakerImage: '/images/creatures/Rockie.webp',
        text: 'Rockie tapped a smaller quarry stone gently with his knuckles. "Speaking as rock myself, Montano, boulders have no interest in bravado. Lift steady weight cleanly so you can still walk tomorrow."'
      }
    ],
    choices: [
      {
        id: 'choice-progressive-form',
        verb: 'Choose the sensible boulder',
        label: 'Swap to a balanced stone and complete five crisp, upright lifts',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'might',
        virtuePoints: 20,
        goldReward: 40,
        lessonMoral: 'Consistent weight lifted cleanly outlasts one heroic strain that benches you for a fortnight.',
        resolutionText: `Grumbling under his breath, Montano abandons the chapel-sized monolith for a balanced quarry block, sets his feet properly, and hoists five crisp repetitions with spotless posture.

His shoulders burn in all the right places, nothing clicks ominously, and even the passing donkeys nod with mild respect.`
      },
      {
        id: 'choice-rest-day-stretch',
        verb: 'Honour a recovery pause',
        label: 'Set down the ironwork, drink cold well water, and let your muscles rebuild',
        characterName: 'Montano',
        characterImage: '/images/creatures/Montano.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Strength grows during quiet recovery, never during heroic foolishness.',
        resolutionText: `Montano lowers his shoulders, accepts a wooden dipper of cold spring water, and sits beside Rockie watching clouds drift over the aqueduct bridge.

By evening the tight tremor in his back eases completely. Tomorrow, he notes calmly, that boulder can wait.`
      }
    ]
  },
  {
    id: 'story-buldour-blueprint',
    storyNumber: 'Tale 8',
    title: 'Buldour and the blank parchment',
    characters: [
      { name: 'Buldour', image: '/images/creatures/Buldour.webp' },
      { name: 'Sage Owl', image: '/images/creatures/SageOwl.webp' }
    ],
    avatarImage: '/images/creatures/Buldour.webp',
    locationName: 'Draughtsman loft',
    narrativeText: `For three entire hours, Buldour had sharpened seven pencils, rearranged two inkwells by size, and stared grimly at a blank roll of vellum labeled *Eastern Aqueduct Extension (Urgent—See Valerion)*.

Not a single line existed on the paper.

"The gradient is hopeless," Buldour sighed, flattening slightly into a puddle of gloom across his stool. "I must calculate pressure, quarry tonnage, and stone arches all before dusk. Obviously the only logical response is to reorganize my chalk drawer again."

Sage Owl landed noiselessly atop the brass drafting lamp.

"A grand map drawn in one trembling breath usually looks like spaghetti," Sage Owl remarked drily. "Turn over the twenty-minute egg-timer and ink precisely one arch. You have my permission to dislike the rest afterwards."`,
    dialogue: [
      {
        speaker: 'Buldour',
        speakerImage: '/images/creatures/Buldour.webp',
        text: 'Buldour had sharpened seven pencils purely to avoid drawing one stone arch. "The entire aqueduct must be plotted before tea! Clearly I should sort my chalk by colour instead."'
      },
      {
        speaker: 'Sage Owl',
        speakerImage: '/images/creatures/SageOwl.webp',
        text: 'Sage Owl tapped a small sand-glass onto the parchment. "Turn the timer over and sketch one miserable archway in twenty minutes. You may complain freely once it exists."'
      }
    ],
    choices: [
      {
        id: 'choice-focus-timer',
        verb: 'Ink one archway in 20 minutes',
        label: 'Flip the little sand-glass and draw only the western pillar before stopping',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 35,
        lessonMoral: 'Twenty minutes of imperfect ink clears more dread than three hours of sharpening pencils.',
        resolutionText: `Buldour flips the glass with the air of a man signing a mildly insulting truce.

Since only one pillar is asked of him, the solemn dread dissolves at minute three. By the time the sand stops falling, three clean arches cross the vellum—and he refuses to stop for biscuits until the cistern joins neatly.`
      },
      {
        id: 'choice-outline-steps',
        verb: 'Draft a three-line shopping list',
        label: 'Jot three plain steps on the margin instead of attempting greatness at once',
        characterName: 'Buldour',
        characterImage: '/images/creatures/Buldour.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'A grand undertaking reduced to three dull bullet points quickly loses its teeth.',
        resolutionText: `In small tidy handwriting, Buldour writes: 1. Measure canal bank. 2. Pick dry stone. 3. Draw one line.

Crossing off line one feels suspiciously satisfying. Within the hour, Valerion receives a spotless blueprint and stops muttering about pipe pressure.`
      }
    ]
  },
  {
    id: 'story-spirit-sprite-walk',
    storyNumber: 'Tale 9',
    title: 'Spirit Sprite sees daylight',
    characters: [
      { name: 'Spirit Sprite', image: '/images/creatures/SpiritSprite.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' }
    ],
    avatarImage: '/images/creatures/SpiritSprite.webp',
    locationName: 'Lower archives cellar',
    narrativeText: `Since Tuesday morning, Spirit Sprite had remained three floors underground sorting glowing ledger crystals, living chiefly on lukewarm herbal tea and candlelight.

Her usual violet radiance had dulled to the approximate colour of wet slate. Her eyelids twitched every time a crystal blinked.

"Strange," Spirit Sprite murmured, drifting lazily an inch above the carpet. "My motivation appears to have packed its luggage and departed."

The cellar oak door creaked open, letting in an alarming glare of genuine sunlight and the smell of cut clover. Leaf squinted into the gloom.

"Good Lord, Sprite—you've turned the colour of damp laundry," Leaf noted briskly. "Ten minutes outside under a proper sky, please. No scrolls permitted."`,
    dialogue: [
      {
        speaker: 'Spirit Sprite',
        speakerImage: '/images/creatures/SpiritSprite.webp',
        text: 'Spirit Sprite drifted through the dim cellar resembling an exhausted lantern. "Three days indoors and my spark feels entirely flat. Perhaps I simply require another cup of tea."'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf propped open the heavy oak door into the bright clover meadow. "Good grief, you look like wet parchment. Ten minutes in daylight, please—scrolls strictly confiscated."'
      }
    ],
    choices: [
      {
        id: 'choice-sunlight-walk',
        verb: 'Inspect the actual sky',
        label: 'Walk through the clover field and let proper daylight settle your head',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'vitality',
        virtuePoints: 20,
        goldReward: 35,
        lessonMoral: 'Even ancient woodland spirits turn mouldy when locked inside without daylight.',
        resolutionText: `Spirit Sprite drifts blinkingly out across the southern turf like a scholar discovering that trees come in colours other than ink.

Within five minutes in the afternoon breeze, her dull grey shimmer brightens into crisp violet light, and the stubborn knot behind her eyes vanishes altogether.`
      },
      {
        id: 'choice-deep-breaths',
        verb: 'Sit by the clover bank',
        label: 'Take ten slow breaths of outdoor air without checking a single list',
        characterName: 'Spirit Sprite',
        characterImage: '/images/creatures/SpiritSprite.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Fresh air clears stubborn fog better than another hour squandered indoors.',
        resolutionText: `Leaf and Spirit Sprite settle quietly onto the sunny embankment overlooking the canal bridge.

Ten unhurried breaths later, the buzzing behind her ribs settles smoothly—leaving enough calm focus to finish the archives cleanly before dinner.`
      }
    ]
  },
  {
    id: 'story-turtoisy-tea',
    storyNumber: 'Tale 10',
    title: 'Turtoisy and the evening kettle',
    characters: [
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
      { name: 'Flamio', image: '/images/creatures/Flamio.webp' }
    ],
    avatarImage: '/images/creatures/Turtoisy.webp',
    locationName: 'Bamboo terrace at dusk',
    narrativeText: `Twilight had settled softly along Castle Valoreth's outer battlements. Below, the lamps along the bridge clicked on one by one, and Archmage Turtoisy was brewing peppermint tea over a quiet copper brazier.

Flamio burst through the courtyard gate clutching three scrolls and radiating furious sparks.

"Archmage!" Flamio cried, nearly singeing a bonsai tree. "What if tomorrow's Titan raid comes early?! What if we haven't trained quite hard enough?! Hadn't we better draft twenty extra chores before supper?!"

Without looking up from his strainer, Turtoisy poured two bone-china cups—one of them suspiciously repaired along nine fine golden seams.

"That is precisely how old King Necrion cracked the realm," Turtoisy said softly, sliding a saucer across the bench. "Sit down, lad. Today is settled. Fighting tomorrow's battle in your teacup ruins both evenings."`,
    dialogue: [
      {
        speaker: 'Flamio',
        speakerImage: '/images/creatures/Flamio.webp',
        text: 'Flamio hurried onto the terrace clutching three extra schedules. "Archmage! What if tomorrow\'s watch arrives early? Should we draft twenty extra drills tonight just to be safe?!"'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy poured tea into two golden-seamed porcelain cups. "That exact habit once exhausted an entire king, Flamio. Sit down. Today is finished; hold your cup and name three modest blessings before dusk."'
      }
    ],
    choices: [
      {
        id: 'choice-practice-gratitude',
        verb: 'Name three quiet wins',
        label: 'Drink the warm tea slowly and notice three honest moments from today',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'wellness',
        virtuePoints: 25,
        goldReward: 40,
        lessonMoral: 'Counting what actually went right keeps tomorrow from turning into King Necrion\'s ledger.',
        resolutionText: `Flamio sets his nervous scrolls aside and wraps both hands round the warm porcelain.

He names three plain truths: he lit the morning forge on time, Rockie lent him a spare daisy, and Valoreth's aqueducts haven't leaked since Tuesday. His brittle sparks settle into steady hearthlight. "I see why you repair the cups in gold, sir," Flamio murmurs.`
      },
      {
        id: 'choice-mindful-silence',
        verb: 'Listen to the bamboo',
        label: 'Leave the parchment closed and watch the twilight mist settle peacefully',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'knowledge',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Knowing when the day is done is half the art of keeping a streak alive.',
        resolutionText: `For five quiet minutes neither mage nor spark utters a word. Bamboo leaves rustle above the terrace, the repaired ward stones glow comfortably along the wall, and Thrivehaven rests cleanly without rushing tomorrow.`
      }
    ]
  }
];

export function getStoryById(id: string): StoryAdventure | undefined {
  return STORY_ADVENTURES.find(s => s.id === id);
}

export function getRandomAvailableStory(completedStoryIds: string[]): StoryAdventure {
  const uncompleted = STORY_ADVENTURES.filter(s => !completedStoryIds.includes(s.id));
  if (uncompleted.length > 0) {
    return uncompleted[Math.floor(Math.random() * uncompleted.length)]!;
  }
  return STORY_ADVENTURES[Math.floor(Math.random() * STORY_ADVENTURES.length)]!;
}
