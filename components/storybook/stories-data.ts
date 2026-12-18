import { StoryAdventure } from '@/lib/storybook-manager';

export const STORY_ADVENTURES: StoryAdventure[] = [
  {
    id: 'story-sparky-pace',
    storyNumber: 'Tale 1',
    title: 'Sparky and the polite jog',
    characters: [
      { name: 'Sparky', image: '/images/creatures/Sparky.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' }
    ],
    avatarImage: '/images/creatures/Sparky.webp',
    locationName: 'South meadow path',
    narrativeText: `Sparky announced to three sheep and a bush that he was going to break the Valoreth speed record before lunch. Four seconds later, he passed two confused butterflies and fell face-first into a patch of grass.

"My legs," Sparky wheezed to the flowers, "have officially quit. Tomorrow's runner test is ruined."

Down the gravel path came Archmage Turtoisy, moving at the calm speed of an armchair on a Sunday afternoon, balancing a full cup of tea on his shell.

"Stop being dramatic in the weeds, kid," Turtoisy said, squinting happily at the sky. "Lightning looks impressive for half a second. Real travel is mostly making a polite deal with your lungs."

Leaf walked up holding a water bottle. "He really does look like a dropped kettle. Want to try Turtoisy's pace instead, Sparky?"`,
    dialogue: [
      {
        speaker: 'Sparky',
        speakerImage: '/images/creatures/Sparky.webp',
        text: 'Sparky tried to break a speed record, passed two confused butterflies, and collapsed four seconds later. "My legs have officially quit. Tomorrow\'s runner test is ruined."'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy walked past with a full teacup balanced on his shell. "Lightning looks cool for half a second, kid. Real travel is mostly making a polite deal with your lungs."'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf arrived with a bottle of water. "He really does look like a dropped kettle. Should we ask Turtoisy to lead the pace?"'
      }
    ],
    choices: [
      {
        id: 'choice-jog-turtoisy',
        verb: 'Match Turtoisy\'s tea pace',
        label: 'Copy his very slow jog without checking the clock',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'A steady pace where you can still talk beats a heroic sprint that ends in a bush.',
        resolutionText: `Sparky agrees, looking slightly offended that there is no wind blowing in his face.

By minute four, something strange happens: his lungs stop complaining. By minute ten, they have jogged around the entire south wall, chatted about Valerion's water pipes, and passed three over-excited squirrels who sprinted too early.

"Wait a second," Sparky says, still standing and not dizzy at all. "Running slowly actually gets you somewhere." Turtoisy pins a tiny tin tortoise medal onto his scarf.`
      },
      {
        id: 'choice-breathe-leaf',
        verb: 'Steady your breathing',
        label: 'Breathe slowly through your nose as if walking through a quiet museum',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Calm breathing tells your body there is no wolf chasing you.',
        resolutionText: `Leaf shows Sparky how to breathe calmly through his nose instead of puffing like an angry train.

Sparky's wild blue sparks settle into a smooth, steady glow. He finishes the whole meadow loop looking surprisingly relaxed, and even stops by the fence to admire a beetle without needing to lie down.`
      },
      {
        id: 'choice-sprint-fast',
        verb: 'Sprint anyway',
        label: 'Call slow running boring and blast toward the horizon right now',
        characterName: 'Sparky',
        characterImage: '/images/creatures/Sparky.webp',
        virtueType: 'might',
        virtuePoints: 10,
        goldReward: 20,
        lessonMoral: 'Going all-out at full speed usually ends with an unplanned afternoon nap.',
        resolutionText: `Sparky shoots off in a flash of bright purple lightning. For six heroic seconds, he is easily the fastest creature in Valoreth.

At second seven, both shoelaces come untied and he slides smoothly into the duck pond. Turtoisy arrives nine minutes later, pulls him out with a walking stick, and offers him half a dry biscuit. "Great show, though. Very dramatic."`
      }
    ]
  },
  {
    id: 'story-leaf-tidy',
    storyNumber: 'Tale 2',
    title: 'Leaf and the pile of mess',
    characters: [
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' },
      { name: 'Rockie', image: '/images/creatures/Rockie.webp' }
    ],
    avatarImage: '/images/creatures/Leaf.webp',
    locationName: "Leaf's cozy greenhouse",
    narrativeText: `Leaf was sitting on a stack of unopened bills, glaring at his messy room as if it had personally insulted his grandmother.

Three teacups, seven plant books, and a mystery bag of moss covered every table. Instead of moving any of them, Leaf had spent forty minutes writing an apology note to himself for being behind.

"This whole cottage needs a total rebuild," Leaf sighed. "I clearly can't start before Tuesday."

A polite shadow fell across the window. Rockie peeked inside, adjusting the fresh pink daisy tucked behind his stone ear.

"Sorry to interrupt, Mr Leaf," Rockie rumbled. "Famous stone circles took centuries to build because nobody wanted to move the second rock before lunch. Could we just put away three books first?"`,
    dialogue: [
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf sat on three plant books glaring at the floor. "This whole cottage needs a total rebuild. Since I can\'t fix everything before tea, I have decided to sit here and sulk."'
      },
      {
        speaker: 'Rockie',
        speakerImage: '/images/creatures/Rockie.webp',
        text: 'Rockie leaned his mossy shoulder through the window and adjusted his pink daisy. "Even stone castles are built one brick at a time, Mr Leaf. How about we just put away three books first?"'
      }
    ],
    choices: [
      {
        id: 'choice-pick-three',
        verb: 'Put away exactly three books',
        label: 'Clear one corner of the desk and ignore the rest of the room',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'Clearing three things off a table makes the rest of the mess feel embarrassed enough to move.',
        resolutionText: `With a heavy sigh, Leaf carries three plant books back to the wooden shelf. It takes forty-two seconds.

To his mild annoyance, the clean corner of the desk looks pretty nice. Without even planning to, he takes a stray cup to the sink — and by the time the kettle boils, you can actually see the floor again.`
      },
      {
        id: 'choice-help-rockie',
        verb: 'Ask Rockie to lift the heavy stuff',
        label: 'Hand the heavy boxes to a friend who is literally made of stone',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Asking a rock creature to carry heavy boxes is not cheating — it is smart.',
        resolutionText: `Rockie picks up two heavy crates of gravel and flowerpots like they are filled with feathers, stopping only to move a worm out of the way.

Together you sort the whole cottage in twelve easy minutes. Rockie accepts a shiny river pebble as payment and walks off humming happily.`
      },
      {
        id: 'choice-hide-bed',
        verb: 'Shove it under the bed',
        label: 'Sweep all the mess under the bedframe before anyone visits',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'honor',
        virtuePoints: 10,
        goldReward: 20,
        lessonMoral: 'Furniture is terrible at keeping secrets when you stuff things underneath it.',
        resolutionText: `Leaf makes one big sweep with a broom. Everything disappears under the bed.

Unfortunately, there are so many potted plants under there that the mattress rises six inches into the air like a giant burger, and a teapot lid rolls back onto the rug. Leaf sighs, rolls up his sleeves, and grabs a proper storage box.`
      }
    ]
  },
  {
    id: 'story-flamio-sleep',
    storyNumber: 'Tale 3',
    title: 'Flamio and the midnight worry list',
    characters: [
      { name: 'Flamio', image: '/images/creatures/Flamio.webp' },
      { name: 'Sage Owl', image: '/images/creatures/SageOwl.webp' }
    ],
    avatarImage: '/images/creatures/Flamio.webp',
    locationName: 'North watchtower fireplace',
    narrativeText: `It was half past midnight at Castle Valoreth. The cows were asleep, the water was still, and even Valerion's water pipes had stopped gurgling for the night.

Inside the watchtower fireplace, however, Flamio was marching in tight circles, heating up a cold iron stick for no reason at all.

"What if tomorrow's coal arrives wet?" Flamio hissed at the floor. "What if the bread burns? What if I forget which boot goes on my left foot?!"

Up in the wooden beams, Sage Owl took off his glasses, rubbed his eyes, and looked down like a tired teacher.

"It is twenty past twelve, Flamio. Even King Necrion's worst lists never asked for forge repairs before sunrise. Your brain has turned into a noisy meeting. Should we close it until morning?"`,
    dialogue: [
      {
        speaker: 'Flamio',
        speakerImage: '/images/creatures/Flamio.webp',
        text: 'At half past midnight, Flamio was panicking about tomorrow at full volume. "What if the coal arrives wet? What if I forget my chores? What if an owl judges my bedtime?!"'
      },
      {
        speaker: 'Sage Owl',
        speakerImage: '/images/creatures/SageOwl.webp',
        text: 'Sage Owl sighed softly from the roof beams. "Your thoughts have turned into a noisy meeting, little spark. Write tomorrow down and turn off the lamp before you burn the shelf."'
      }
    ],
    choices: [
      {
        id: 'choice-dim-lights',
        verb: 'Dim the lights and slow down',
        label: 'Close the bright curtains and breathe slowly until the sparks calm down',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 30,
        lessonMoral: 'A dark room and slow breaths convince an overactive brain to clock out for the night.',
        resolutionText: `You pull the heavy curtains shut until only a soft orange glow remains, and count five slow breaths together.

With no bright lights and nobody arguing back, Flamio's nervous crackling fades into a soft kettle hum. Three minutes later, he curls up neatly by the bricks and snores a tiny puff of purple smoke.`
      },
      {
        id: 'choice-write-worries',
        verb: 'Write tomorrow on paper',
        label: 'Jot down three morning tasks so your brain can stop holding onto them',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Paper has a much better memory than a sleepy brain at midnight.',
        resolutionText: `Sage Owl drops a small scrap of paper onto the floor.

Flamio writes down three simple lines: sweep floor, check fire, eat breakfast. Seeing his whole "disaster" fit on three inches of paper, he blinks in surprise, folds his arms, and falls right asleep.`
      }
    ]
  },
  {
    id: 'story-oaky-stretch',
    storyNumber: 'Tale 4',
    title: 'Oaky gets stuck in place',
    characters: [
      { name: 'Oaky', image: '/images/creatures/Oaky.webp' },
      { name: 'Dolphio', image: '/images/creatures/Dolphio.webp' }
    ],
    avatarImage: '/images/creatures/Oaky.webp',
    locationName: 'Fountain terrace',
    narrativeText: `Oaky had stood in perfect guard posture beside the courtyard fountain since eight in the morning. It was very impressive — right up until a pigeon landed on his nose and he couldn't turn his neck to glare at it.

"Hrummm," Oaky creaked, looking like a very polite wooden wardrobe. "I have turned into solid oak from the elbows down. If an enemy knight attacks from the left, I'll just have to ignore him."

From the fountain pool beside him, Dolphio jumped neatly through a spray of water, splashed back in, and looked Oaky up and down.

"You look very decorative, old friend," Dolphio grinned. "Have you thought about moving your shoulders at least once before autumn?"`,
    dialogue: [
      {
        speaker: 'Oaky',
        speakerImage: '/images/creatures/Oaky.webp',
        text: 'Oaky had stood frozen on guard for four hours straight. "I seem to have turned myself into a statue. If trouble comes from my left side, I will have to fight it purely by frowning."'
      },
      {
        speaker: 'Dolphio',
        speakerImage: '/images/creatures/Dolphio.webp',
        text: 'Dolphio popped up from the fountain, dripping happily. "Very noble, Oaky, but even castle gates need oil sometimes. Want to move a branch before sunset?"'
      }
    ],
    choices: [
      {
        id: 'choice-branch-stretch',
        verb: 'Do a slow shoulder stretch',
        label: 'Reach for the sky and lean gently side to side like a relaxed tree',
        characterName: 'Oaky',
        characterImage: '/images/creatures/Oaky.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'One minute of easy stretching saves hours of complaining about a stiff back.',
        resolutionText: `With a sound like an old cupboard door opening, Oaky lifts his wooden arms toward the clouds and leans slowly left, then right.

Three stiff knots in his back release with satisfying pops, dropping two acorns and one startled sparrow. "Much better," Oaky rumbles, rolling both shoulders. "I think I can face visitors again."`
      },
      {
        id: 'choice-fountain-break',
        verb: 'Take a quick water break',
        label: 'Step off your guard post and splash cool fountain water on your leaves',
        characterName: 'Dolphio',
        characterImage: '/images/creatures/Dolphio.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Even the toughest tree dries out when nobody brings a watering can.',
        resolutionText: `Oaky steps down from his stone stand while Dolphio sends a neat splash of cool water across his dusty leaves.

His dry leaves drink it right up, turning from tired brown-green to bright emerald. Oaky quietly admits that staring at a brick wall without water is a bit overrated.`
      }
    ]
  },
  {
    id: 'story-penguin-walk',
    storyNumber: 'Tale 5',
    title: 'Penguin vs. summer grass',
    characters: [
      { name: 'Penguin', image: '/images/Animals/penguin.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' }
    ],
    avatarImage: '/images/Animals/penguin.webp',
    locationName: 'South clover hill',
    narrativeText: `Happy Penguin strongly believed that legs were a silly backup feature meant only for waiting in line at the fish shop. In winter, he slid everywhere on his belly at amazing speeds.

Sadly, July had arrived without asking permission.

Penguin threw himself onto the grassy meadow with full confidence, slid exactly four inches, and came to a damp stop with daisies stuck under his beak.

"This is a crime," Penguin announced angrily from the grass. "Whoever covered this hill in lawn should be fired. Walking twenty steps uphill is completely unfair."

Leaf sat calmly on a stone nearby. "Still, the apple trees at the top aren't sliding down to meet us. Twenty easy steps together?"`,
    dialogue: [
      {
        speaker: 'Penguin',
        speakerImage: '/images/Animals/penguin.webp',
        text: 'Happy Penguin launched into a proud belly-slide on summer grass and stopped dead after four inches. "This is a crime! Whoever replaced the ice with lawn needs to be arrested!"'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf tapped his little root on the path. "Sadly, the apple orchard refuses to slide downhill. How about twenty easy steps together?"'
      }
    ],
    choices: [
      {
        id: 'choice-twenty-steps',
        verb: 'Walk twenty steady steps',
        label: 'Walk beside Leaf and count twenty ridiculous, steady steps uphill',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 35,
        lessonMoral: 'Twenty honest steps today build legs that can climb mountains next month.',
        resolutionText: `Like two tiny soldiers on a serious mission, Penguin and Leaf count out loud: one, two, three — all the way to twenty.

By step nineteen, Penguin stops glaring at his feet and realizes he reached the top of the hill without a single grass stain. "Hmph," he mutters, clearly pleased. "Barely worse than ice. Don't tell the seagulls."`
      },
      {
        id: 'choice-apple-snack',
        verb: 'Walk for the apples',
        label: 'Follow the promise of cold, crisp apples waiting at the hilltop',
        characterName: 'Penguin',
        characterImage: '/images/Animals/penguin.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Stubborn complaints disappear fast when good snacks are waiting at the top.',
        resolutionText: `Leaf casually mentions sweet, cold apples sitting near the top bench.

Penguin's grumpy mood instantly turns into a fast, determined march. They reach the top together, share an apple on a mossy rock, and look out over the kingdom roofs below.`
      }
    ]
  },
  {
    id: 'story-grove-fox-vase',
    storyNumber: 'Tale 6',
    title: 'Grove Fox and the broken teapot',
    characters: [
      { name: 'Grove Fox', image: '/images/creatures/GroveFox.webp' },
      { name: 'Turtoisy', image: '/images/creatures/Turtoisy.webp' }
    ],
    avatarImage: '/images/creatures/GroveFox.webp',
    locationName: 'Royal Library balcony',
    narrativeText: `Grove Fox had been showing off a totally unnecessary backflip on the Library balcony when his tail knocked a prized Valoreth teapot straight off its stand.

It hit the stones with the kind of loud crash that makes an entire room of scholars drop their pens.

"Ah," whispered Grove Fox to the nine broken pieces. "Right. Technically the floor jumped up to hit it. If I kick these neatly under the bushes, maybe Archmage Turtoisy will think the teapot ran away."

Slow, steady footsteps echoed down the wooden hall, along with the quiet clink of an empty saucer.

"Hiding a broken teapot in a bush rarely fools a wizard," Turtoisy called calmly before even turning the corner. "And weirdly enough, it doesn't help your stomach feel better either."`,
    dialogue: [
      {
        speaker: 'Grove Fox',
        speakerImage: '/images/creatures/GroveFox.webp',
        text: 'Grove Fox stared down at nine broken pieces on the floor. "Technically the floor jumped up to hit it. If I kick these under the bushes, maybe nobody will notice the teapot is gone."'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy\'s slow footsteps stopped at the doorway. "Bushes make terrible hiding spots, kid. An honest apology fixes things much faster than a bad cover-up."'
      }
    ],
    choices: [
      {
        id: 'choice-confess-truth',
        verb: 'Tell the truth right away',
        label: 'Bring the broken pieces honestly and offer to help glue it back together',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'honor',
        virtuePoints: 20,
        goldReward: 35,
        lessonMoral: 'Admitting a mistake early turns an awkward moment into a stronger repair.',
        resolutionText: `Swallowing his pride, Grove Fox gathers all nine pieces into his jacket and sets them neatly beside Turtoisy's chair. "I tried a fancy backflip, sir, and the teapot didn't approve."

Turtoisy laughs warmly and grabs a tiny bottle of gold glue. An hour later, the repaired cracks shine like sunlight, and the teapot pours better than before.`
      },
      {
        id: 'choice-sweep-rosebush',
        verb: 'Hide it in the bushes',
        label: 'Brush the pieces into the plants and whistle casually',
        characterName: 'Grove Fox',
        characterImage: '/images/creatures/GroveFox.webp',
        virtueType: 'craft',
        virtuePoints: 10,
        goldReward: 15,
        lessonMoral: 'Hidden mistakes make more noise inside your head than a teapot breaking on stone.',
        resolutionText: `Grove Fox kicks the pieces under the bush and whistles a cheerful tune — until a teapot-shaped lump ruins the neat garden and his stomach feels tied in knots all through lunch.

Half an hour later, he walks back, scratches his arm pulling all nine pieces out, and confesses anyway. Turtoisy just hands him the gold glue. "I wondered how long the bush would last. Pull up a chair, kid."`
      }
    ]
  },
  {
    id: 'story-montano-boulder',
    storyNumber: 'Tale 7',
    title: 'Montano and the impossible rock',
    characters: [
      { name: 'Montano', image: '/images/creatures/Montano.webp' },
      { name: 'Rockie', image: '/images/creatures/Rockie.webp' }
    ],
    avatarImage: '/images/creatures/Montano.webp',
    locationName: 'North quarry yard',
    narrativeText: `Montano had picked the single biggest rock in the Iron Peaks quarry — roughly the weight of a small house — and decided to lift it over his head before dinner to impress two passing donkeys.

His knees clicked loudly. His lower back sent an urgent warning. The giant rock stayed calmly attached to the planet.

"Ungh!" Montano grunted, stubborn as rusted iron. "Either I lift this mountain in one epic move, or my pride as a warrior is ruined!"

Sitting peacefully on a wooden crate nearby, Rockie adjusted his pink daisy and cleared his throat.

"Speaking as an actual rock," Rockie said politely, "boulders do not care about pride. Hurt your back today and you'll spend three weeks drinking soup through a straw. Why not lift a rock that actually fits your shoulders?"`,
    dialogue: [
      {
        speaker: 'Montano',
        speakerImage: '/images/creatures/Montano.webp',
        text: 'Montano gripped a boulder the size of a wagon. "Stand back! I will lift this entire cliff at once, or fail with honor!"'
      },
      {
        speaker: 'Rockie',
        speakerImage: '/images/creatures/Rockie.webp',
        text: 'Rockie gently tapped a smaller stone with his knuckles. "Speaking as a rock myself, Montano, boulders don\'t care about showing off. Lift a smart weight cleanly so you can still walk tomorrow."'
      }
    ],
    choices: [
      {
        id: 'choice-progressive-form',
        verb: 'Pick the sensible rock',
        label: 'Switch to a balanced stone and do five clean, steady lifts',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'might',
        virtuePoints: 20,
        goldReward: 40,
        lessonMoral: 'Steady weight lifted cleanly beats one reckless lift that puts you on the couch for two weeks.',
        resolutionText: `Grumbling quietly, Montano leaves the house-sized boulder for a balanced stone block, plants his feet properly, and does five clean lifts with great form.

His shoulders burn in all the right places, nothing clicks dangerously, and even the passing donkeys nod with mild respect.`
      },
      {
        id: 'choice-rest-day-stretch',
        verb: 'Take a smart rest break',
        label: 'Put the weight down, drink cold water, and let your muscles recover',
        characterName: 'Montano',
        characterImage: '/images/creatures/Montano.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Real strength grows during smart rest, never during reckless showing off.',
        resolutionText: `Montano drops his shoulders, accepts a cup of cold spring water, and sits beside Rockie watching clouds drift over the bridge.

By evening, the tight ache in his back is completely gone. Tomorrow, he decides calmly, that rock will still be waiting.`
      }
    ]
  },
  {
    id: 'story-buldour-blueprint',
    storyNumber: 'Tale 8',
    title: 'Buldour and the blank page',
    characters: [
      { name: 'Buldour', image: '/images/creatures/Buldour.webp' },
      { name: 'Sage Owl', image: '/images/creatures/SageOwl.webp' }
    ],
    avatarImage: '/images/creatures/Buldour.webp',
    locationName: 'Builder workshop',
    narrativeText: `For three whole hours, Buldour had sharpened seven pencils, lined up two ink bottles by size, and stared grimly at a blank roll of paper labeled *East Water Pipe Plan (Urgent — See Valerion)*.

Not a single line was drawn on the page.

"The math is hopeless," Buldour sighed, melting slightly across his stool. "I have to plan the water pressure, stone weight, and bridge arches all before sunset. Clearly the only smart move is to sort my chalk drawer by color again."

Sage Owl landed silently on top of the desk lamp.

"A huge map drawn in one panicked rush usually looks like spaghetti," Sage Owl said dryly. "Flip the twenty-minute timer and draw just one arch. You have my permission to hate the rest afterward."`,
    dialogue: [
      {
        speaker: 'Buldour',
        speakerImage: '/images/creatures/Buldour.webp',
        text: 'Buldour had sharpened seven pencils just to avoid drawing one stone arch. "The whole water bridge must be finished before tea! Clearly I should sort my chalk by color instead."'
      },
      {
        speaker: 'Sage Owl',
        speakerImage: '/images/creatures/SageOwl.webp',
        text: 'Sage Owl set a small sand timer onto the blank page. "Flip the timer and sketch one simple arch in twenty minutes. You are allowed to complain once it exists."'
      }
    ],
    choices: [
      {
        id: 'choice-focus-timer',
        verb: 'Draw one arch in 20 minutes',
        label: 'Flip the small timer and draw only the first stone pillar before stopping',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 35,
        lessonMoral: 'Twenty minutes of messy progress beats three hours of sharpening pencils.',
        resolutionText: `Buldour flips the timer like he is signing a mildly annoying peace deal.

Because he only has to draw one pillar, the heavy dread fades by minute three. When the sand runs out, three clean arches stretch across the page — and he refuses to stop for biscuits until the water tank connects neatly.`
      },
      {
        id: 'choice-outline-steps',
        verb: 'Write a 3-line checklist',
        label: 'Write three plain steps in the corner instead of trying to be brilliant all at once',
        characterName: 'Buldour',
        characterImage: '/images/creatures/Buldour.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'A scary project shrinks fast once you turn it into three boring bullet points.',
        resolutionText: `In neat little handwriting, Buldour writes: 1. Measure the river bank. 2. Pick dry stone. 3. Draw one line.

Crossing off step one feels surprisingly good. Within an hour, Valerion gets a spotless blueprint and finally stops muttering about pipe pressure.`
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
    locationName: 'Underground archive room',
    narrativeText: `Since Tuesday morning, Spirit Sprite had stayed three floors underground sorting glowing memory crystals, living mostly on cold herbal tea and candlelight.

Her usual bright purple glow had faded to the color of wet concrete. Her eyes twitched every time a crystal blinked.

"Weird," Spirit Sprite muttered, floating lazily an inch above the rug. "My motivation seems to have packed a suitcase and left town."

The heavy wooden door creaked open, letting in a blinding blast of real sunlight and the smell of fresh grass. Leaf squinted into the dark room.

"Good grief, Sprite — you look like wet laundry," Leaf said briskly. "Ten minutes outside under a real sky, please. No checklists allowed."`,
    dialogue: [
      {
        speaker: 'Spirit Sprite',
        speakerImage: '/images/creatures/SpiritSprite.webp',
        text: 'Spirit Sprite floated through the dim cellar looking like a dying flashlight. "Three days indoors and my energy is totally flat. Maybe I just need another cup of tea."'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf propped open the door to the sunny meadow. "Good grief, you look like wet paper. Ten minutes in daylight, please — and I am taking your to-do list."'
      }
    ],
    choices: [
      {
        id: 'choice-sunlight-walk',
        verb: 'Go see the actual sky',
        label: 'Walk through the grassy field and let real daylight clear your head',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'vitality',
        virtuePoints: 20,
        goldReward: 35,
        lessonMoral: 'Even ancient magic spirits turn grey when locked indoors without sunlight.',
        resolutionText: `Spirit Sprite floats blinking out across the grass like a student discovering that trees come in colors other than ink.

Within five minutes in the warm breeze, her dull grey shimmer brightens back into crisp purple light, and the headache behind her eyes disappears completely.`
      },
      {
        id: 'choice-deep-breaths',
        verb: 'Sit by the sunny grass',
        label: 'Take ten slow breaths of fresh air without checking a single list',
        characterName: 'Spirit Sprite',
        characterImage: '/images/creatures/SpiritSprite.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Ten minutes of fresh air clears brain fog better than another tired hour indoors.',
        resolutionText: `Leaf and Spirit Sprite sit quietly on the sunny bank overlooking the canal bridge.

Ten slow breaths later, the buzzing tension in her chest fades away — leaving plenty of calm focus to finish the archive cleanly before dinner.`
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
    locationName: 'Bamboo terrace at sunset',
    narrativeText: `Evening had settled calmly over Castle Valoreth's outer walls. Below, the bridge lamps flickered on one by one, and Archmage Turtoisy was making mint tea over a small copper stove.

Flamio burst through the courtyard gate holding three scrolls and shooting nervous sparks everywhere.

"Archmage!" Flamio yelled, nearly setting a tiny tree on fire. "What if tomorrow's Titan raid starts early?! What if we didn't train hard enough?! Shouldn't we add twenty extra chores before dinner?!"

Without looking up from his kettle, Turtoisy poured two nice teacups — one of them neatly glued back together along nine shiny gold lines.

"That is the exact habit that broke old King Necrion," Turtoisy said gently, sliding a cup across the bench. "Sit down, kid. Today is done. Fighting tomorrow's battle in your teacup ruins both evenings."`,
    dialogue: [
      {
        speaker: 'Flamio',
        speakerImage: '/images/creatures/Flamio.webp',
        text: 'Flamio rushed onto the terrace clutching three extra schedules. "Archmage! What if tomorrow\'s shift starts early? Should we add twenty extra drills tonight just to be safe?!"'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy poured tea into two gold-repaired cups. "That exact worry once burned out an entire king, Flamio. Sit down. Today is over — hold your cup and name three small wins from today."'
      }
    ],
    choices: [
      {
        id: 'choice-practice-gratitude',
        verb: 'Name three quiet wins',
        label: 'Drink the warm tea slowly and notice three honest things that went well today',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'wellness',
        virtuePoints: 25,
        goldReward: 40,
        lessonMoral: 'Noticing what went right today keeps tomorrow from turning into King Necrion\'s panic list.',
        resolutionText: `Flamio sets his nervous scrolls down and wraps both hands around the warm cup.

He names three simple facts: he lit the morning forge on time, Rockie gave him a spare daisy, and Valoreth's water pipes haven't leaked since Tuesday. His wild sparks soften into a warm, steady glow. "Now I see why you fix the cups with gold, sir," Flamio says quietly.`
      },
      {
        id: 'choice-mindful-silence',
        verb: 'Listen to the wind',
        label: 'Leave the checklists closed and watch the evening mist settle',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'knowledge',
        virtuePoints: 15,
        goldReward: 30,
        lessonMoral: 'Knowing when the day is finished is half the secret to keeping a streak alive.',
        resolutionText: `For five peaceful minutes, neither wizard nor fire spirit says a word. Bamboo leaves rustle above the terrace, the repaired stones glow softly along the wall, and Thrivehaven rests cleanly without rushing into tomorrow.`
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
