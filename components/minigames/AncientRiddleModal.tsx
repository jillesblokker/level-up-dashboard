'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { BookOpen, Sparkles, CheckCircle2, XCircle, Lightbulb } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { addToCharacterStat } from '@/lib/character-stats-service'
import { getLocalDateKey } from '@/lib/castle-service'

interface AncientRiddleModalProps {
  isOpen: boolean
  onClose: () => void
}

interface RiddleDef {
  id: string
  question: string
  answer: string
  distractors: [string, string, string]
  hint: string
  gold: number
  xp: number
}

const RIDDLE_POOL: RiddleDef[] = [
  { id: 'r-1', question: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?", answer: "An echo", distractors: ["A ghost", "A thought", "A shadow"], hint: "Call out across a canyon and listen.", gold: 200, xp: 60 },
  { id: 'r-2', question: "The more you take, the more you leave behind. What am I?", answer: "Footsteps", distractors: ["Memories", "Time", "Breath"], hint: "Look down at the muddy road behind a traveler.", gold: 200, xp: 60 },
  { id: 'r-3', question: "I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?", answer: "A map", distractors: ["A globe", "A tapestry", "A mirror"], hint: "Cartographers unfurl me before every voyage.", gold: 200, xp: 60 },
  { id: 'r-4', question: "I'm light as a feather, yet the strongest knight cannot hold me for much more than a minute. What am I?", answer: "Breath", distractors: ["A whisper", "A feather", "Gold coins"], hint: "You take me in without even thinking.", gold: 200, xp: 60 },
  { id: 'r-5', question: "What has roots nobody sees, is taller than trees, up, up it goes, and yet never grows?", answer: "A mountain", distractors: ["A castle", "The sky", "A river"], hint: "Snow crowns my peak above the clouds.", gold: 220, xp: 65 },
  { id: 'r-6', question: "Voiceless it cries, wingless flutters, toothless bites, mouthless mutters. What is it?", answer: "The wind", distractors: ["A brook", "Thunder", "A shadow"], hint: "It fills the sails of Valoreth's airships.", gold: 200, xp: 60 },
  { id: 'r-7', question: "What can travel around the world while staying in a single corner?", answer: "A stamp", distractors: ["A compass", "A star", "A sparrow"], hint: "Look at the top corner of a royal courier's letter.", gold: 200, xp: 60 },
  { id: 'r-8', question: "What has many keys but cannot open a single lock?", answer: "A piano", distractors: ["A lockbox", "A skeleton", "A chest"], hint: "Bards press them to play music.", gold: 210, xp: 60 },
  { id: 'r-9', question: "I protect your streak when a day is missed, freezing decay until you return. What am I?", answer: "A streak freeze", distractors: ["A health potion", "A build token", "A titan crest"], hint: "A safeguard for busy days in Thrivehaven.", gold: 200, xp: 60 },
  { id: 'r-10', question: "I hold virtue hourglasses that rise whenever you complete daily habits. What am I?", answer: "The House Cup", distractors: ["The town clock", "The dungeon altar", "The market scale"], hint: "Check the grand stained-glass hall of friendly competition.", gold: 240, xp: 75 },
  { id: 'r-11', question: "I am the ancient shadow below, feeding on broken vows until daily habits drive me back. Who am I?", answer: "Necrion the Shadow Lord", distractors: ["The Red Cyclops", "The Abyssal Kraken", "The Stone Golem"], hint: "The dark adversary of Castle Valoreth's chronicle.", gold: 250, xp: 80 },
  { id: 'r-12', question: "I wander with a lute in hand, singing ballads of persistent rulers across the realm. Who am I?", answer: "Alistair the Bard", distractors: ["Archmage Turtoisy", "Ignisio the Sprite", "Barnaby the Scholar"], hint: "Look to the minstrel who chronicles your deeds.", gold: 200, xp: 60 },
  { id: 'r-13', question: "I am the wise sage who counsels patience, reminding runners that steady sparks outlast sprints. Who am I?", answer: "Archmage Turtoisy", distractors: ["Sparky the Drake", "Oaky the Guardian", "Flippur the Otter"], hint: "Slow and steady — and carries his shell.", gold: 210, xp: 65 },
  { id: 'r-14', question: "I am the monarch who rides from the Sunspire Empire to stand beside King Valoreth. Who am I?", answer: "Queen Valandriel", distractors: ["Princess Beatrice", "Lady Seraphina", "Empress Morgana"], hint: "Her collector card unlocks at level 50.", gold: 240, xp: 75 },
  { id: 'r-15', question: "Feed me and I live; give me a drink and I die. What am I?", answer: "Fire", distractors: ["Iron", "Moss", "A lantern"], hint: "It crackles inside the Throne Room hearth.", gold: 200, xp: 60 },
  { id: 'r-16', question: "I follow you all day long, vanish in total darkness, and weigh nothing at all. What am I?", answer: "Your shadow", distractors: ["A cloak", "The wind", "A footprint"], hint: "Stand in sunlight and look at the cobblestones.", gold: 200, xp: 60 },
  { id: 'r-17', question: "The more of me there is, the less you see. What am I?", answer: "Darkness", distractors: ["Fog", "Smoke", "Silence"], hint: "Night brings me over the kingdom until dawn.", gold: 200, xp: 60 },
  { id: 'r-18', question: "I have hands that cannot clap and a face that never sleeps. What am I?", answer: "A clock", distractors: ["A statue", "A knight", "A mirror"], hint: "Watch me strike midnight when daily quests reset.", gold: 200, xp: 60 },
  { id: 'r-19', question: "I have a spine and many leaves, yet I am neither beast nor tree. What am I?", answer: "A book", distractors: ["A fern", "A shield", "A quill"], hint: "Dozens of me line the Hidden Reading Room.", gold: 210, xp: 65 },
  { id: 'r-20', question: "I run without legs, have a bed yet never sleep, and a mouth that never speaks. What am I?", answer: "A river", distractors: ["A road", "A carriage", "A cloud"], hint: "Bridges arch over me across the Realm.", gold: 210, xp: 65 },
  { id: 'r-21', question: "What breaks the very moment you say its name?", answer: "Silence", distractors: ["Glass", "A vow", "A secret"], hint: "In the Silent Abbey, I am treasured.", gold: 220, xp: 70 },
  { id: 'r-22', question: "I have teeth that cannot bite, yet I tame wild tangles every morning. What am I?", answer: "A comb", distractors: ["A saw", "A rake", "A dagger"], hint: "Used before stepping out for the day.", gold: 200, xp: 60 },
  { id: 'r-23', question: "I grow shorter the longer I stand and give light by giving myself away. What am I?", answer: "A candle", distractors: ["An icicle", "A torchbearer", "An hourglass"], hint: "Wax pools at my base on the study desk.", gold: 210, xp: 65 },
  { id: 'r-24', question: "Which legendary royal blade rests in Valoreth granite, inscribed with 'The smallest spark can enlighten the darkest forest'?", answer: "Sunspire", distractors: ["Irony", "Morningstar", "Dawnbreaker"], hint: "Tested once a day on the Realm map.", gold: 250, xp: 80 },
  { id: 'r-25', question: "Where in Castle Valoreth is the secret doorway to the Hidden Reading Room concealed?", answer: "The Throne Room fireplace", distractors: ["The Wine Cellar barrels", "The Courtyard well", "The Kitchen pantry"], hint: "Warm embers hide a subtle latch.", gold: 240, xp: 75 },
  { id: 'r-26', question: "I am always in front of you, yet you can never see me. What am I?", answer: "The future", distractors: ["The horizon", "Your breath", "The wind"], hint: "Every habit you build today shapes me.", gold: 210, xp: 65 },
  { id: 'r-27', question: "What belongs to you, yet other people use it far more than you do?", answer: "Your name", distractors: ["Your gold", "Your sword", "Your cloak"], hint: "Citizens and heralds call you by it.", gold: 200, xp: 60 },
  { id: 'r-28', question: "I can fill a whole castle hall, yet I take up no space at all. What am I?", answer: "Light", distractors: ["Music", "Warmth", "Aroma"], hint: "Stained-glass windows let me pour through.", gold: 210, xp: 65 },
  { id: 'r-29', question: "You see me once in June, twice in November, and never in May. What am I?", answer: "The letter E", distractors: ["A full moon", "A frost", "A comet"], hint: "Look closely at the spelling of the months.", gold: 230, xp: 70 },
  { id: 'r-30', question: "I have a ring with no finger and a crown with no head. What am I?", answer: "A bell", distractors: ["A coin", "A tower", "A goblet"], hint: "I toll from the abbey belfry at dawn.", gold: 220, xp: 70 },
]

const RIDDLE_DECK_KEY = 'riddle_puzzle_deck_v2'
const RIDDLE_DATE_KEY = 'town_riddle_solve_date'

interface ActiveRiddle {
  def: RiddleDef
  options: string[]
  correctIndex: number
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]!
    arr[i] = arr[j]!
    arr[j] = tmp
  }
  return arr
}

function buildShuffledRiddle(def: RiddleDef): ActiveRiddle {
  const options = shuffleArray([def.answer, ...def.distractors])
  return {
    def,
    options,
    correctIndex: options.indexOf(def.answer),
  }
}

function drawDailyRiddle(todayKey: string): ActiveRiddle {
  try {
    const raw = localStorage.getItem(RIDDLE_DECK_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed?.date === todayKey && typeof parsed.activeIndex === 'number' && RIDDLE_POOL[parsed.activeIndex]) {
      return buildShuffledRiddle(RIDDLE_POOL[parsed.activeIndex]!)
    }

    let queue: number[] = Array.isArray(parsed?.queue)
      ? parsed.queue.filter((n: unknown) => typeof n === 'number' && n >= 0 && n < RIDDLE_POOL.length)
      : []

    if (queue.length === 0) {
      queue = shuffleArray(Array.from({ length: RIDDLE_POOL.length }, (_, i) => i))
      if (typeof parsed?.activeIndex === 'number' && queue[0] === parsed.activeIndex && queue.length > 1) {
        const swap = 1 + Math.floor(Math.random() * (queue.length - 1))
        const tmp = queue[0]!
        queue[0] = queue[swap]!
        queue[swap] = tmp
      }
    }

    const nextIndex = queue.shift()!
    localStorage.setItem(RIDDLE_DECK_KEY, JSON.stringify({ date: todayKey, activeIndex: nextIndex, queue }))
    return buildShuffledRiddle(RIDDLE_POOL[nextIndex]!)
  } catch {
    return buildShuffledRiddle(RIDDLE_POOL[0]!)
  }
}

export function AncientRiddleModal({ isOpen, onClose }: AncientRiddleModalProps) {
  const { toast } = useToast()
  const [active, setActive] = useState<ActiveRiddle>(() => buildShuffledRiddle(RIDDLE_POOL[0]!))
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const today = getLocalDateKey()
    const lastRiddleDate = localStorage.getItem(RIDDLE_DATE_KEY)
    const todaysRiddle = drawDailyRiddle(today)
    setActive(todaysRiddle)
    setShowHint(false)

    if (lastRiddleDate === today) {
      setIsAnswered(true)
      setIsCorrect(true)
      setSelectedOpt(todaysRiddle.correctIndex)
    } else {
      setIsAnswered(false)
      setIsCorrect(false)
      setSelectedOpt(null)
    }
  }, [isOpen])

  const handleSelectOption = async (index: number) => {
    if (isAnswered) return
    setSelectedOpt(index)
    setIsAnswered(true)
    const today = getLocalDateKey()
    localStorage.setItem(RIDDLE_DATE_KEY, today)

    if (index === active.correctIndex) {
      setIsCorrect(true)
      await addToCharacterStat('gold', active.def.gold, 'town-riddle-solve')
      await addToCharacterStat('experience', active.def.xp, 'town-riddle-solve')

      try {
        await fetch('/api/house-cup/minigame-virtue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ minigameType: 'riddle', points: 10 }),
        })
      } catch {}

      toast({
        title: "Riddle solved",
        description: `+${active.def.gold} gold, +${active.def.xp} XP, and +10 Knowledge virtue.`,
      })
    } else {
      setIsCorrect(false)
      toast({
        title: "Incorrect answer",
        description: "Return tomorrow for a fresh riddle.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(op) => { if (!op) onClose() }}>
      <DialogContent className="w-[94vw] sm:max-w-md bg-zinc-950 border border-amber-500/35 text-zinc-100 p-5 sm:p-6 rounded-2xl shadow-2xl font-serif max-h-[88dvh] overflow-y-auto overflow-x-hidden">
        <DialogHeader className="text-center items-center px-6">
          <div className="mx-auto w-11 h-11 rounded-full bg-amber-950/50 border border-amber-500/40 flex items-center justify-center mb-1.5">
            <BookOpen className="w-5 h-5 text-amber-300" />
          </div>
          <DialogTitle className="text-xl sm:text-2xl font-serif text-amber-200 break-words">
            Town scholar&apos;s riddle
          </DialogTitle>
          <DialogDescription className="sr-only">
            Answer today&apos;s riddle to earn gold, XP, and Knowledge virtue.
          </DialogDescription>
        </DialogHeader>

        {/* Sage Owl Companion */}
        <div className="hidden sm:flex items-center gap-3 bg-zinc-900/70 border border-amber-900/35 p-3 rounded-xl">
          <div className="relative w-11 h-11 rounded-full overflow-hidden border border-amber-500/40 shrink-0 bg-zinc-950">
            <Image src="/images/creatures/SageOwl.webp" alt="Sage Owl" fill className="object-cover" unoptimized />
          </div>
          <p className="text-xs text-zinc-300 font-serif italic leading-snug text-left">
            {isAnswered
              ? isCorrect
                ? '"Wisely deduced! The archives reward sharp minds."'
                : '"Not quite today. Rest your thoughts and return at dawn."'
              : '"Ponder the riddle carefully before choosing your answer."'}
          </p>
        </div>

        <div className="my-2 p-4 bg-zinc-900/70 rounded-xl border border-amber-900/30 space-y-3.5 text-left">
          <p className="text-sm font-serif italic text-amber-100 leading-relaxed">
            &ldquo;{active.def.question}&rdquo;
          </p>

          {!isAnswered && (
            !showHint ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowHint(true)}
                className="h-8 px-2.5 text-xs text-amber-300 hover:text-amber-200"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Hint</span>
              </Button>
            ) : (
              <p className="text-xs text-amber-300/90 italic bg-amber-950/30 border border-amber-500/25 rounded-lg p-2.5">
                {active.def.hint}
              </p>
            )
          )}

          <div className="space-y-2">
            {active.options.map((opt, idx) => {
              let btnStyle = "bg-zinc-950/80 border-zinc-800 text-zinc-200 hover:border-amber-500/50"
              if (isAnswered) {
                if (idx === active.correctIndex) btnStyle = "bg-emerald-950/70 border-emerald-500/70 text-emerald-200"
                else if (selectedOpt === idx) btnStyle = "bg-red-950/70 border-red-500/70 text-red-200"
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full min-h-[44px] p-3 rounded-xl border text-xs font-sans font-medium text-left transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span className="break-words">{opt}</span>
                  {isAnswered && idx === active.correctIndex && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  {isAnswered && selectedOpt === idx && idx !== active.correctIndex && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                </button>
              )
            })}
          </div>

          {isAnswered && isCorrect && (
            <div className="p-2.5 bg-amber-950/35 border border-amber-500/35 rounded-lg text-xs text-amber-200 font-mono flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>+{active.def.gold} gold · +{active.def.xp} XP · +10 Knowledge</span>
            </div>
          )}
        </div>

        <Button
          type="button"
          variant={isAnswered ? "default" : "secondary"}
          onClick={onClose}
          className="w-full min-h-[44px]"
        >
          {isAnswered ? 'Done' : 'Close'}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
