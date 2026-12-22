import { StoryAdventure } from '@/lib/storybook-manager';
import { DAILY_AND_ANIMAL_TALES } from './stories-daily';
import { WEEKLY_TALES } from './stories-weekly';
import { MONTHLY_RARE_TALES } from './stories-monthly';

const CORE_STORY_ADVENTURES: StoryAdventure[] = [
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
    rumorHint: 'Rumor has it Sparky is out in the Realm attempting to outrun a mildly bored butterfly.',
    narrativeText: `Sparky announced to three sheep and a bush that he was going to break the Valoreth speed record before lunch. Four seconds later, he passed two confused butterflies and fell face-first into a patch of grass.

"My legs," Sparky wheezed to the flowers, "have officially resigned. Tomorrow's runner test is ruined."

Down the gravel path came Archmage Turtoisy, moving at the calm speed of an armchair on a Sunday afternoon, balancing a full cup of tea on his shell.

"Do stop being dramatic in the weeds, lad," Turtoisy said, squinting pleasantly at the sky. "Lightning looks impressive for half a second. Proper travel is mostly a polite agreement with your lungs."

Leaf walked up holding a water bottle. "He does rather look like a dropped kettle. Want to try Turtoisy's pace instead, Sparky?"`,
    dialogue: [
      {
        speaker: 'Sparky',
        speakerImage: '/images/creatures/Sparky.webp',
        text: 'Sparky tried to break a speed record, passed two confused butterflies, and collapsed four seconds later. "My legs have officially resigned. Tomorrow\'s runner test is ruined."'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy ambled past with a full teacup balanced on his shell. "Lightning looks impressive for half a second, lad. Proper travel is mostly a polite agreement with your lungs."'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf arrived with a bottle of water. "He does rather look like a dropped kettle. Should we ask Turtoisy to set the pace?"'
      }
    ],
    choices: [
      {
        id: 'choice-jog-turtoisy',
        verb: "Match Turtoisy's tea pace",
        label: 'Copy his very slow jog without once looking at the clock',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'vitality',
        virtuePoints: 20,
        goldReward: 45,
        outcomeTier: 'great',
        lessonMoral: 'A steady pace where you can still hold a conversation beats a heroic sprint that ends in a hedge.',
        resolutionText: `Sparky agrees, looking deeply offended that there is no wind blowing dramatically through his scarf.

By minute four, something peculiar happens: his lungs stop filing complaints. By minute ten, they have jogged around the entire south wall, discussed the state of Valoreth's tea biscuits, and overtaken three over-ambitious squirrels who sprinted too early.

"Wait a minute," Sparky says, still upright and entirely un-dizzy. "Running slowly actually gets you somewhere." Turtoisy pins a tiny tin tortoise medal onto his collar with grave ceremony.`
      },
      {
        id: 'choice-breathe-leaf',
        verb: 'Steady your breathing',
        label: 'Breathe quietly through your nose as though strolling through a museum',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Calm breathing convinces your body that nothing with large teeth is currently chasing it.',
        resolutionText: `Leaf demonstrates how to breathe calmly through the nose instead of puffing like a distressed steam engine.

Sparky's erratic blue sparks settle into a respectable hum. He finishes the meadow loop looking almost composed, and even pauses by the fence to nod politely at a beetle.`
      },
      {
        id: 'choice-sprint-fast',
        verb: 'Sprint anyway',
        label: 'Declare slow jogging undignified and bolt straight for the horizon',
        characterName: 'Sparky',
        characterImage: '/images/creatures/Sparky.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 15,
        outcomeTier: 'disaster',
        lessonMoral: 'Heroic velocity loses much of its dignity when both shoelaces conspire against you.',
        resolutionText: `Sparky launches himself in a blinding streak of violet lightning. For six magnificent seconds, he is undeniably the fastest creature in Valoreth.

At second seven, both shoelaces tie themselves into a maritime knot and he skids smoothly into the duck pond, scattering four deeply unimpressed mallards. Turtoisy arrives nine minutes later, fishes him out with a walking stick, and politely charges 15 gold for the replacement tea he spilled laughing.`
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
    rumorHint: 'Leaf has reportedly been spotted in the Realm negotiating with a suspiciously tall stack of books.',
    narrativeText: `Leaf was sitting on a stack of unopened bills, glaring at his messy room as if it had personally insulted his aunt.

Three teacups, seven plant books, and a mystery bag of moss covered every table. Instead of moving any of them, Leaf had spent forty minutes drafting a formal apology to himself for being behind.

"This entire cottage requires a structural overhaul," Leaf sighed. "Clearly I cannot begin before Tuesday."

A polite shadow fell across the window. Rockie peeked inside, adjusting the fresh pink daisy tucked behind his stone ear.

"Terribly sorry to intrude, Mr Leaf," Rockie rumbled. "Even ancient stone circles took ages because nobody fancied moving the second rock before lunch. Could we simply put away three books first?"`,
    dialogue: [
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf sat on three plant books glaring at the floor. "This whole cottage needs a total rebuild. Since I cannot fix everything before tea, I have decided to sit here and sulk."'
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
        label: 'Clear one modest corner of the desk and ignore the rest of the room',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'wellness',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Clearing three things off a table makes the rest of the clutter feel awkwardly overdressed.',
        resolutionText: `With a theatrical sigh, Leaf carries three plant books back to the wooden shelf. The ordeal lasts forty-two seconds.

To his mild irritation, the tidy corner looks rather pleasant. Without consulting his schedule, he ferries a teacup to the sink, and by the time the kettle whistles, one can actually locate the floorboards again.`
      },
      {
        id: 'choice-help-rockie',
        verb: 'Ask Rockie to lift the heavy stuff',
        label: 'Hand the heavy crates to a gentleman who is literally made of granite',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Asking a rock creature to lift heavy boxes is not laziness; it is basic engineering.',
        resolutionText: `Rockie hoists two heavy crates of gravel and flowerpots as though they were filled with scones, pausing only to escort an earthworm to safety.

Together you sort the cottage in twelve civilised minutes. Rockie accepts a shiny river pebble as his fee and strolls off humming.`
      },
      {
        id: 'choice-hide-bed',
        verb: 'Shove it under the bed',
        label: 'Sweep the entire archaeological layer under the bedframe before guests arrive',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'honor',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Furniture is notoriously poor at keeping secrets when stuffed with potted ferns.',
        resolutionText: `Leaf executes one decisive sweep with a broom. Everything vanishes beneath the bedframe.

Regrettably, there are now so many flowerpots underneath that the mattress rises six inches into the air like an alarmed soufflé, and a teapot lid rolls casually back onto the rug. Rockie says nothing, which is somehow much worse.`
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
    rumorHint: 'Someone in the Realm has been pacing in tight, glowing circles muttering about damp coal.',
    narrativeText: `It was half past midnight at Castle Valoreth. The cows were asleep, the moat was still, and even Valerion's plumbing had stopped gurgling for the night.

Inside the watchtower fireplace, however, Flamio was marching in tight circles, heating up a cold iron poker for no discernible reason.

"What if tomorrow's coal arrives damp?" Flamio hissed at the hearth. "What if the scones burn? What if I forget which boot belongs on my left foot?!"

Up in the wooden rafters, Sage Owl removed his spectacles, pinched the bridge of his beak, and looked down like an exhausted headmaster.

"It is twenty past twelve, Flamio. Even King Necrion's worst checklists never demanded forge audits before sunrise. Your mind has turned into an unscheduled committee meeting. Shall we adjourn?"`,
    dialogue: [
      {
        speaker: 'Flamio',
        speakerImage: '/images/creatures/Flamio.webp',
        text: 'At half past midnight, Flamio was panicking about tomorrow at full volume. "What if the coal arrives damp? What if I forget my chores? What if an owl judges my bedtime?!"'
      },
      {
        speaker: 'Sage Owl',
        speakerImage: '/images/creatures/SageOwl.webp',
        text: 'Sage Owl sighed softly from the rafters. "Your thoughts have turned into an unscheduled committee meeting, little spark. Write tomorrow down and turn off the lamp before you singe the shelf."'
      }
    ],
    choices: [
      {
        id: 'choice-write-worries',
        verb: 'Write tomorrow on paper',
        label: 'Jot down three morning tasks so your brain can stop rehearsing them',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'A scrap of paper has a vastly better memory than a sleepy brain at half past midnight.',
        resolutionText: `Sage Owl drifts a small scrap of parchment down to the hearth.

Flamio writes three plain lines: sweep floor, light forge, eat toast. Seeing his entire impending catastrophe fit comfortably on three inches of paper, he blinks in mild embarrassment, folds his arms, and falls straight asleep.`
      },
      {
        id: 'choice-dim-lights',
        verb: 'Dim the lights and slow down',
        label: 'Draw the heavy curtains and count five slow breaths together',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'A dim room and a quiet pace politely convince an overactive mind to clock off.',
        resolutionText: `You draw the thick curtains until only a soft amber ember remains, and count five unhurried breaths.

With nobody left to argue with, Flamio's nervous crackling softens into a polite kettle hum. Three minutes later, he curls neatly by the bricks and snores a tiny puff of lavender smoke.`
      },
      {
        id: 'choice-midnight-forge',
        verb: 'Audit the forge at 1 AM',
        label: 'March downstairs right now and sort every single iron bar before dawn',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'craft',
        virtuePoints: 25,
        goldReward: 65,
        riskRoll: {
          successChance: 0.5,
          greatResolutionText: `Against all sensible advice, Flamio tiptoes downstairs, discovers a forgotten crate of polished silver hinges behind the anvil, and finishes before 1:15 AM. Sage Owl peers down from the balcony, adjusts his spectacles, and mutters, "Well. That was statistically impolite."`,
          greatGoldReward: 70,
          greatVirtuePoints: 25,
          greatMoral: 'Once in a blue moon, sheer stubbornness stumbles straight into a pleasant surprise.',
          disasterResolutionText: `Flamio trips over a bucket of cold horseshoes at 1:04 AM, producing a metallic symphony that wakes two guards, three sheep, and an extraordinarily cross Sage Owl. You owe 15 gold for a bent lantern and a very awkward morning apology.`,
          disasterGoldPenalty: 15,
          disasterMoral: 'Midnight productivity mostly produces noise complaints and dented buckets.',
        },
        lessonMoral: 'Midnight productivity is a gamble best left to owls.',
        resolutionText: `Flamio tiptoes downstairs into the dark forge.`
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
    rumorHint: 'A suspiciously decorative wooden statue has been spotted glaring at a pigeon in the Realm.',
    narrativeText: `Oaky had stood in impeccable guard posture beside the courtyard fountain since eight in the morning. It was very dignified, right up until a pigeon perched on his nose and he discovered he could no longer turn his neck to glare at it.

"Hrummm," Oaky creaked, resembling a rather polite wardrobe. "I appear to have become solid oak from the elbows down. Should an enemy knight approach from the left, I shall simply have to ignore him."

From the fountain pool beside him, Dolphio vaulted neatly through a spray of water and looked Oaky up and down.

"You look terribly ornamental, old friend," Dolphio grinned. "Have you considered moving your shoulders at least once before autumn?"`,
    dialogue: [
      {
        speaker: 'Oaky',
        speakerImage: '/images/creatures/Oaky.webp',
        text: 'Oaky had stood frozen on guard for four hours straight. "I seem to have turned myself into furniture. If trouble comes from my left, I shall have to defeat it purely by frowning."'
      },
      {
        speaker: 'Dolphio',
        speakerImage: '/images/creatures/Dolphio.webp',
        text: 'Dolphio popped up from the fountain, dripping cheerfully. "Very noble, Oaky, but even castle gates appreciate oil occasionally. Fancy moving a branch before sunset?"'
      }
    ],
    choices: [
      {
        id: 'choice-branch-stretch',
        verb: 'Do a slow shoulder stretch',
        label: 'Reach for the clouds and lean gently side to side like a civilised tree',
        characterName: 'Oaky',
        characterImage: '/images/creatures/Oaky.webp',
        virtueType: 'vitality',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'One minute of gentle stretching spares you hours of complaining like an antique door.',
        resolutionText: `With a sound like an old library cupboard opening, Oaky lifts his wooden arms toward the clouds and leans slowly left, then right.

Three stiff knots release with deeply satisfying pops, dislodging two acorns and one mildly indignant pigeon. "Splendid," Oaky rumbles, rolling both shoulders. "I believe I am operational again."`
      },
      {
        id: 'choice-fountain-break',
        verb: 'Take a quick water break',
        label: 'Step off guard duty and let Dolphio splash cool fountain water on your leaves',
        characterName: 'Dolphio',
        characterImage: '/images/creatures/Dolphio.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Even the sturdiest oak gets cranky when nobody remembers the watering can.',
        resolutionText: `Oaky steps down from his stone plinth while Dolphio sends a courteous arc of cool water across his dusty leaves.

His foliage brightens immediately from tired olive to crisp emerald. Oaky concedes quietly that staring at a brick wall without water is slightly overrated.`
      },
      {
        id: 'choice-stare-pigeon',
        verb: 'Out-stare the pigeon',
        label: 'Refuse to budge an inch until the bird acknowledges your authority',
        characterName: 'Oaky',
        characterImage: '/images/creatures/Oaky.webp',
        virtueType: 'honor',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Pigeons have infinite patience and zero respect for rank.',
        resolutionText: `Oaky narrows his eyes and holds his stance with monumental resolve.

Twenty minutes later, the pigeon fetches two twigs, arranges them neatly between Oaky's eyebrows, and settles in for an afternoon nap. Dolphio claps politely from the fountain. "A bold new hat, sir."`
      }
    ]
  },
  {
    id: 'story-penguin-walk',
    storyNumber: 'Tale 5',
    title: 'Penguin vs. summer grass',
    spawnCadence: 'animal',
    animalTrigger: 'penguin',
    characters: [
      { name: 'Penguino', image: '/images/Animals/penguin.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' }
    ],
    avatarImage: '/images/Animals/penguin.webp',
    locationName: 'South clover hill',
    rumorHint: 'Visit Penguino on your Realm map to hear why summer clover has offended him deeply.',
    narrativeText: `Happy Penguin firmly believed that legs were an awkward backup feature meant solely for queueing at the fishmonger. In winter, he slid everywhere on his belly at respectable speeds.

Unfortunately, July had arrived without consulting him.

Penguin hurled himself onto the grassy hill with total confidence, travelled precisely four inches, and came to a damp halt with daisies tucked under his chin.

"This is a scandal," Penguin announced furiously from the lawn. "Whoever covered this hill in turf ought to be dismissed. Walking twenty steps uphill is plainly unreasonable."

Leaf sat calmly on a stone nearby. "Sadly, the orchard refuses to slide downhill to meet us. Twenty modest steps together?"`,
    dialogue: [
      {
        speaker: 'Penguin',
        speakerImage: '/images/Animals/penguin.webp',
        text: 'Happy Penguin launched into a proud belly-slide on summer grass and stopped dead after four inches. "This is a scandal! Whoever replaced the ice with lawn ought to be dismissed!"'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf tapped his little root on the path. "Sadly, the apple orchard refuses to slide downhill. How about twenty modest steps together?"'
      }
    ],
    choices: [
      {
        id: 'choice-twenty-steps',
        verb: 'Walk twenty steady steps',
        label: 'March beside Leaf and count twenty dignified, unhurried steps uphill',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'vitality',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Twenty honest steps today build the legs that handle steep hills next month.',
        resolutionText: `Like two tiny inspectors on official business, Penguin and Leaf count aloud from one to twenty.

By step nineteen, Penguin stops glaring at his feet and realises he has reached the hilltop without a single grass stain. "Hmph," he mutters, clearly chuffed. "Barely worse than ice. Do not inform the seagulls."`
      },
      {
        id: 'choice-apple-snack',
        verb: 'Walk for the apples',
        label: 'Follow the rumour of crisp cold apples waiting on the hilltop bench',
        characterName: 'Penguin',
        characterImage: '/images/Animals/penguin.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Principled objections evaporate remarkably fast when quality snacks are involved.',
        resolutionText: `Leaf casually mentions crisp cold apples waiting by the hilltop bench.

Penguin's philosophical protest transforms instantly into a brisk, purposeful waddle. They reach the crest together, split an apple on a mossy stone, and survey the kingdom roofs below.`
      },
      {
        id: 'choice-butter-slide',
        verb: 'Butter the belly and try again',
        label: 'Borrow kitchen butter to prove physics simply lacked imagination',
        characterName: 'Penguin',
        characterImage: '/images/Animals/penguin.webp',
        virtueType: 'might',
        virtuePoints: 25,
        goldReward: 60,
        riskRoll: {
          successChance: 0.5,
          greatResolutionText: `Against every sensible law of friction, Penguin achieves a dazzling, gleaming summer slide straight down the clover slope and stops neatly beside a forgotten pouch of market coins. Leaf stares in stunned silence. "I shall never doubt dairy again."`,
          greatGoldReward: 65,
          greatVirtuePoints: 25,
          greatMoral: 'Occasionally, an absurd idea works well enough to silence the experts.',
          disasterResolutionText: `Penguin shoots sideways off the path, flattens Leaf's prize daisies, and halts upside-down in a berry bush smelling strongly of toast. You politely contribute 15 gold toward new garden fencing.`,
          disasterGoldPenalty: 15,
          disasterMoral: 'Butter belongs on crumpets, not on hillside logistics.',
        },
        lessonMoral: 'Improvised physics carries real botanical risks.',
        resolutionText: `Penguin prepares for a second, significantly shinier launch.`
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
    rumorHint: 'Grove Fox has been loitering near the Realm hedges, whistling far too casually.',
    narrativeText: `Grove Fox had been performing a wholly unnecessary backflip on the Library balcony when his tail clipped a prized Valoreth teapot straight off its stand.

It struck the flagstones with the sort of resonant crash that makes an entire reading room drop its quills.

"Ah," whispered Grove Fox to the nine porcelain pieces. "Right. Strictly speaking, the floor leapt up to meet it. If I nudge these discreetly under the hedge, perhaps Archmage Turtoisy will assume the teapot emigrated."

Slow, measured footsteps echoed down the corridor, accompanied by the quiet clink of an empty saucer.

"A hedge makes an appalling alibi," Turtoisy called serenely before even turning the corner. "And curiously enough, it does nothing for your digestion either."`,
    dialogue: [
      {
        speaker: 'Grove Fox',
        speakerImage: '/images/creatures/GroveFox.webp',
        text: 'Grove Fox stared down at nine porcelain pieces. "Strictly speaking, the floor leapt up to meet it. If I nudge these under the hedge, perhaps nobody will notice."'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy stopped at the doorway. "Hedges make appalling alibis, lad. An honest apology mends things far quicker than a clumsy cover-up."'
      }
    ],
    choices: [
      {
        id: 'choice-confess-truth',
        verb: 'Own up straight away',
        label: 'Gather all nine pieces honestly and offer to help mend it',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'honor',
        virtuePoints: 25,
        goldReward: 45,
        outcomeTier: 'great',
        lessonMoral: 'Owning a blunder early turns an awkward silence into a much sturdier repair.',
        resolutionText: `Swallowing his pride, Grove Fox scoops all nine shards into his scarf and places them neatly beside Turtoisy's chair. "I attempted an ambitious backflip, sir, and the crockery disagreed."

Turtoisy chuckles warmly and fetches a small bottle of gold lacquer. An hour later, the mended seams gleam like sunlight, and the teapot pours better than ever.`
      },
      {
        id: 'choice-sweep-rosebush',
        verb: 'Hide it in the rosebush',
        label: 'Brush the pieces into the foliage and whistle an innocent tune',
        characterName: 'Grove Fox',
        characterImage: '/images/creatures/GroveFox.webp',
        virtueType: 'craft',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'A concealed mistake makes far more racket in your head than porcelain ever did on stone.',
        resolutionText: `Grove Fox kicks the pieces under the rosebush and whistles a jaunty tune. Unfortunately, a distinctly teapot-shaped bulge ruins the neat hedge, and his stomach feels like a knotted shoelace all through lunch.

Half an hour later, he scratches both paws retrieving all nine pieces and confesses anyway. Turtoisy merely slides over the gold lacquer. "I did wonder how long the roses would hold out. Pull up a chair, lad."`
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
    rumorHint: 'Montano is reportedly in the Realm trying to impress two unbothered donkeys with a very large boulder.',
    narrativeText: `Montano had selected the single largest boulder in the Iron Peaks quarry, roughly the size of a modest cottage, and resolved to hoist it overhead before supper to impress two passing donkeys.

His knees clicked politely. His lower back filed a formal objection. The boulder remained calmly attached to the continent.

"Ungh!" Montano grunted, stubborn as cast iron. "Either I lift this cliff in one grand gesture, or my reputation is finished!"

Seated peacefully on a crate nearby, Rockie adjusted his pink daisy and cleared his throat.

"Speaking as an actual rock," Rockie said mildly, "boulders are entirely unmoved by theatrics. Pull your back today and you will spend a fortnight sipping soup through a reed. Might we try a stone that actually fits your shoulders?"`,
    dialogue: [
      {
        speaker: 'Montano',
        speakerImage: '/images/creatures/Montano.webp',
        text: 'Montano gripped a boulder the size of a cart. "Stand clear! I shall lift this entire cliff at once, or fail with dignity!"'
      },
      {
        speaker: 'Rockie',
        speakerImage: '/images/creatures/Rockie.webp',
        text: 'Rockie tapped a smaller stone with his knuckles. "Speaking as a rock myself, Montano, boulders do not care about showing off. Lift a sensible weight cleanly so you can still walk tomorrow."'
      }
    ],
    choices: [
      {
        id: 'choice-progressive-form',
        verb: 'Pick the sensible rock',
        label: 'Switch to a balanced granite block and complete five crisp, clean lifts',
        characterName: 'Rockie',
        characterImage: '/images/creatures/Rockie.webp',
        virtueType: 'might',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Steady weight lifted cleanly beats one dramatic stunt that books you two weeks on the sofa.',
        resolutionText: `Muttering under his breath, Montano trades the cottage-sized boulder for a balanced granite block, sets his stance properly, and performs five spotless lifts.

His shoulders work in all the right places, nothing clicks ominously, and even the two donkeys offer a nod of restrained approval.`
      },
      {
        id: 'choice-rest-day-stretch',
        verb: 'Take a proper rest break',
        label: 'Set the stone down, drink cold spring water, and let your muscles recover',
        characterName: 'Montano',
        characterImage: '/images/creatures/Montano.webp',
        virtueType: 'vitality',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Genuine strength is built during sensible recovery, rarely during quarry theatrics.',
        resolutionText: `Montano lowers his shoulders, accepts a tin cup of cold spring water, and sits beside Rockie watching clouds drift over the ridge.

By dusk, the tightness in his back has vanished completely. Tomorrow, he decides calmly, the quarry will still be there.`
      },
      {
        id: 'choice-lift-house-boulder',
        verb: 'Hoist the cottage-sized boulder anyway',
        label: 'Ignore the donkeys, ignore Rockie, and commit fully to the legend',
        characterName: 'Montano',
        characterImage: '/images/creatures/Montano.webp',
        virtueType: 'might',
        virtuePoints: 30,
        goldReward: 75,
        riskRoll: {
          successChance: 0.45,
          greatResolutionText: `With a sound like tectonic plates renegotiating their borders, Montano actually lifts the massive boulder three whole inches off the mud, uncovering a buried prospector's strongbox underneath. Both donkeys stop chewing in genuine astonishment.`,
          greatGoldReward: 75,
          greatVirtuePoints: 30,
          greatMoral: 'Every now and then, sheer theatrical determination shifts something immovable.',
          disasterResolutionText: `Montano heaves heroically, moves the boulder zero millimetres, and produces an alarming twang from his left shoulder. Rockie gently fetches the herbal ointment while the donkeys applaud politely. You spend 20 gold on soothing balm.`,
          disasterGoldPenalty: 20,
          disasterMoral: 'Gravity has never once lost a staring contest.',
        },
        lessonMoral: 'Gravity is famously difficult to negotiate with.',
        resolutionText: `Montano plants both boots and takes a monumental breath.`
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
    rumorHint: 'Buldour was last seen in the Realm sharpening his seventh pencil to avoid drawing a single line.',
    narrativeText: `For three solid hours, Buldour had sharpened seven pencils, arranged two inkpots by height, and stared grimly at a blank roll of parchment labelled East Water Pipe Plan (Urgent, See Valerion).

Not a single line graced the page.

"The geometry is hopeless," Buldour sighed, slumping across his stool. "I must calculate water pressure, stone load, and bridge arches all before tea. Clearly the only rational response is to sort my chalk drawer by shade of beige."

Sage Owl glided silently onto the brass desk lamp.

"A grand blueprint drawn in one frantic rush usually resembles cooked noodles," Sage Owl remarked dryly. "Turn the twenty-minute glass and sketch a single stone arch. You have my permission to complain thoroughly once it exists."`,
    dialogue: [
      {
        speaker: 'Buldour',
        speakerImage: '/images/creatures/Buldour.webp',
        text: 'Buldour had sharpened seven pencils just to avoid drawing one arch. "The entire aqueduct must be finished before tea! Clearly I should sort my chalk by shade of beige instead."'
      },
      {
        speaker: 'Sage Owl',
        speakerImage: '/images/creatures/SageOwl.webp',
        text: 'Sage Owl placed a small sandglass onto the blank page. "Turn the glass and sketch one simple arch in twenty minutes. You are welcome to grumble once it exists."'
      }
    ],
    choices: [
      {
        id: 'choice-focus-timer',
        verb: 'Draw one arch in 20 minutes',
        label: 'Flip the small sandglass and sketch only the first stone pillar',
        characterName: 'Sage Owl',
        characterImage: '/images/creatures/SageOwl.webp',
        virtueType: 'knowledge',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Twenty minutes of imperfect ink beats three hours of sharpening pencils.',
        resolutionText: `Buldour flips the sandglass with the solemnity of a diplomat signing a mildly inconvenient treaty.

Because he only has to draw one pillar, the dread evaporates by minute three. When the last grain falls, three neat arches span the parchment, and he declines biscuits until the water tank connects properly.`
      },
      {
        id: 'choice-outline-steps',
        verb: 'Write a 3-line checklist',
        label: 'Jot three plain steps in the margin instead of attempting instant brilliance',
        characterName: 'Buldour',
        characterImage: '/images/creatures/Buldour.webp',
        virtueType: 'craft',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'An intimidating project shrinks remarkably fast once reduced to three dull bullet points.',
        resolutionText: `In tidy little letters, Buldour writes: 1. Measure the bank. 2. Pick dry stone. 3. Draw one line.

Ticking off item one feels unreasonably satisfying. Within the hour, Valerion receives a spotless blueprint and stops muttering about pipe pressure.`
      },
      {
        id: 'choice-sort-chalk',
        verb: 'Sort the chalk by shade of beige',
        label: 'Commit wholeheartedly to organising stationery before drawing anything',
        characterName: 'Buldour',
        characterImage: '/images/creatures/Buldour.webp',
        virtueType: 'craft',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Immaculately sorted chalk has never yet carried water across a valley.',
        resolutionText: `By sunset, Buldour's chalk drawer is a triumph of pale-beige curation, arranged from "oatmeal" through "damp limestone" to "polite sandstone."

The aqueduct blueprint, however, remains majestically blank. Sage Owl inspects the drawer, nods gravely, and remarks, "Magnificent. Perhaps the river will admire it as it floods the bakery."`
      }
    ]
  },
  {
    id: 'story-spirit-sprite-walk',
    storyNumber: 'Tale 9',
    title: 'Spirit Sprite sees daylight',
    spawnCadence: 'weekly',
    weeklyDays: [0, 3, 6],
    characters: [
      { name: 'Spirit Sprite', image: '/images/creatures/SpiritSprite.webp' },
      { name: 'Leaf', image: '/images/creatures/Leaf.webp' }
    ],
    avatarImage: '/images/creatures/SpiritSprite.webp',
    locationName: 'Underground archive room',
    rumorHint: 'Spirit Sprite has not been seen above ground since Tuesday, though faint muttering echoes from the Realm cellar.',
    narrativeText: `Since Tuesday morning, Spirit Sprite had remained three floors underground sorting glowing memory crystals, subsisting largely on lukewarm herbal tea and candlelight.

Her usual vivid glow had faded to the colour of wet pavement. Her left eyelid twitched whenever a crystal blinked.

"Curious," Spirit Sprite muttered, hovering lazily an inch above the rug. "My enthusiasm appears to have packed a small suitcase and caught the morning coach."

The heavy oak door creaked open, admitting an outrageous burst of real daylight and the scent of fresh clover. Leaf squinted into the gloom.

"Good heavens, Sprite, you look like damp parchment," Leaf said briskly. "Ten minutes beneath an actual sky, please. No clipboards permitted."`,
    dialogue: [
      {
        speaker: 'Spirit Sprite',
        speakerImage: '/images/creatures/SpiritSprite.webp',
        text: 'Spirit Sprite hovered through the dim cellar like a fading lantern. "Three days indoors and my energy is completely flat. Perhaps I simply require a fourth cup of cold tea."'
      },
      {
        speaker: 'Leaf',
        speakerImage: '/images/creatures/Leaf.webp',
        text: 'Leaf propped open the door to the sunny meadow. "Good heavens, you look like damp parchment. Ten minutes in daylight, please, and I am confiscating your clipboard."'
      }
    ],
    choices: [
      {
        id: 'choice-sunlight-walk',
        verb: 'Go see the actual sky',
        label: 'Stroll across the sunny meadow and let fresh air clear the cobwebs',
        characterName: 'Leaf',
        characterImage: '/images/creatures/Leaf.webp',
        virtueType: 'vitality',
        virtuePoints: 20,
        goldReward: 40,
        outcomeTier: 'great',
        lessonMoral: 'Even ancient forest spirits turn slightly grey when kept in a cupboard without sunlight.',
        resolutionText: `Spirit Sprite floats blinking across the meadow like a scholar rediscovering that trees come in colours other than ink.

Within five minutes of warm breeze, her dull grey shimmer brightens back into crisp emerald-violet light, and the headache behind her eyes quietly excuses itself.`
      },
      {
        id: 'choice-deep-breaths',
        verb: 'Sit by the sunny grass',
        label: 'Take ten unhurried breaths of fresh air without checking a single list',
        characterName: 'Spirit Sprite',
        characterImage: '/images/creatures/SpiritSprite.webp',
        virtueType: 'wellness',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Ten minutes of genuine fresh air clears fog faster than another tired hour at the desk.',
        resolutionText: `Leaf and Spirit Sprite sit quietly on the warm bank overlooking the canal bridge.

Ten calm breaths later, the buzzing tightness in her chest settles down, leaving plenty of crisp focus to finish the archive cleanly before supper.`
      },
      {
        id: 'choice-fourth-tea',
        verb: 'Brew a fourth cup of cold tea in the dark',
        label: 'Politely decline daylight and power through the cellar shelves',
        characterName: 'Spirit Sprite',
        characterImage: '/images/creatures/SpiritSprite.webp',
        virtueType: 'knowledge',
        virtuePoints: 5,
        goldReward: 0,
        outcomeTier: 'bad',
        lessonMoral: 'Cold tea in a dim basement is a poor substitute for oxygen.',
        resolutionText: `Spirit Sprite waves Leaf away, sips her fourth lukewarm mug, and drifts serenely straight into a velvet curtain, mistaking it for an open corridor.

Leaf quietly opens the door again and holds out her cloak. "Whenever you are ready to stop losing arguments with curtains, madam."`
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
    rumorHint: 'Archmage Turtoisy has been sighted setting up a copper kettle along a quiet stretch of the Realm.',
    narrativeText: `Evening had settled neatly over Castle Valoreth's outer walls. Below, the bridge lamps flickered on one by one, and Archmage Turtoisy was brewing mint tea over a small copper stove.

Flamio burst through the courtyard gate clutching three schedules and shedding anxious sparks everywhere.

"Archmage!" Flamio cried, narrowly missing a potted fern. "What if tomorrow's raid starts early?! What if we haven't trained enough?! Surely we ought to add twenty extra drills before dinner?!"

Without looking up from his kettle, Turtoisy poured two teacups, one of them neatly mended along nine gleaming gold seams.

"That is the exact habit that undid old King Necrion," Turtoisy said mildly, sliding a cup across the bench. "Sit down, lad. Today is finished. Fighting tomorrow's battles in your teacup spoils both evenings."`,
    dialogue: [
      {
        speaker: 'Flamio',
        speakerImage: '/images/creatures/Flamio.webp',
        text: 'Flamio rushed onto the terrace clutching three extra schedules. "Archmage! What if tomorrow\'s shift starts early? Should we add twenty extra drills tonight just to be safe?!"'
      },
      {
        speaker: 'Turtoisy',
        speakerImage: '/images/creatures/Turtoisy.webp',
        text: 'Turtoisy poured tea into two gold-mended cups. "That exact panic once burned out an entire monarch, Flamio. Sit down. Today is done. Hold your cup and name three modest wins."'
      }
    ],
    choices: [
      {
        id: 'choice-practice-gratitude',
        verb: 'Name three quiet wins',
        label: 'Sip the warm tea slowly and notice three honest things that went well today',
        characterName: 'Turtoisy',
        characterImage: '/images/creatures/Turtoisy.webp',
        virtueType: 'wellness',
        virtuePoints: 25,
        goldReward: 45,
        outcomeTier: 'great',
        lessonMoral: 'Noticing what went right today stops tomorrow from turning into King Necrion\'s panic ledger.',
        resolutionText: `Flamio sets his frantic scrolls aside and wraps both hands around the warm cup.

He names three plain facts: he lit the morning forge on time, Rockie offered him a spare daisy, and Valoreth's water pipes have not leaked since Tuesday. His wild sparks soften into a pleasant hearth glow. "Now I see why you mend the cups with gold, sir," Flamio says quietly.`
      },
      {
        id: 'choice-mindful-silence',
        verb: 'Listen to the wind',
        label: 'Leave the schedules closed and watch the evening mist settle over the wall',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'knowledge',
        virtuePoints: 15,
        goldReward: 30,
        outcomeTier: 'good',
        lessonMoral: 'Knowing when the day is finished is half the secret to keeping a streak alive.',
        resolutionText: `For five peaceful minutes, neither wizard nor fire spirit utters a syllable. Bamboo leaves rustle above the terrace, the mended stones glow softly along the wall, and Valoreth rests without trying to rush into Tuesday.`
      },
      {
        id: 'choice-twenty-drills',
        verb: 'Add twenty extra evening drills',
        label: 'Draft an emergency midnight roster so nobody can possibly fall behind',
        characterName: 'Flamio',
        characterImage: '/images/creatures/Flamio.webp',
        virtueType: 'might',
        virtuePoints: 0,
        goldReward: 0,
        goldPenalty: 15,
        outcomeTier: 'disaster',
        lessonMoral: 'When you invent twenty extra chores at sunset, you have accidentally hired yourself as King Necrion.',
        resolutionText: `Flamio scribbles twenty urgent evening drills onto a chalkboard with such ferocious enthusiasm that he snaps the board clean in half and singes Turtoisy's spare tablecloth.

Turtoisy takes a calm sip of mint tea. "Splendid initiative, lad. That will be 15 gold for the replacement board, and you are still going to bed at nine."`
      }
    ]
  }
];

export const STORY_ADVENTURES: StoryAdventure[] = [
  ...CORE_STORY_ADVENTURES,
  ...DAILY_AND_ANIMAL_TALES,
  ...WEEKLY_TALES,
  ...MONTHLY_RARE_TALES,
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
