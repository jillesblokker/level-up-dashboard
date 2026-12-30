"use client"

import { useState, useEffect, useRef } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { gainGold, spendGold } from '@/lib/gold-manager'
import { gainExperience } from '@/lib/experience-manager'
import { useToast } from '@/components/ui/use-toast'
import {
    Music, CloudRain, CloudSun, Snowflake, Hammer,
    Trees, Ghost, Coins, Sprout, Droplets, Trophy, Zap, Skull
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'

// Types
type GameState = 'intro' | 'playing' | 'success' | 'fail'

interface MinigameProps {
    gameState: GameState
    setGameState: (state: GameState) => void
    setReward: (reward: string) => void
    onWeatherChange?: ((weather: 'sunny' | 'rainy' | 'snowy') => void) | undefined
}

// --- MINIGAMES (Defined outside to prevent re-creation/remounting bugs) ---

// 1. Mermaid: Siren's Symphony — 3-Round Crescendo (4 → 6 → 8 notes)
const SIREN_ROUNDS = [
    { round: 1, length: 4, xp: 120, gold: 0, tempoMs: 750, title: 'Verse I · Gentle tide' },
    { round: 2, length: 6, xp: 220, gold: 100, tempoMs: 650, title: 'Verse II · Rising swell' },
    { round: 3, length: 8, xp: 350, gold: 220, tempoMs: 560, title: 'Verse III · Grand crescendo' },
]

const MermaidGame = ({ gameState, setGameState, setReward }: MinigameProps) => {
    const { toast } = useToast()
    const [roundIdx, setRoundIdx] = useState(0)
    const [sequence, setSequence] = useState<number[]>([])
    const [playbackIndex, setPlaybackIndex] = useState(-1)
    const [userIndex, setUserIndex] = useState(0)
    const [isUserTurn, setIsUserTurn] = useState(false)
    const [awaitingChoice, setAwaitingChoice] = useState(false)

    // Reset on mount/intro
    useEffect(() => {
        if (gameState === 'intro') {
            setRoundIdx(0)
            setSequence([])
            setPlaybackIndex(-1)
            setUserIndex(0)
            setIsUserTurn(false)
            setAwaitingChoice(false)
        }
    }, [gameState])

    const startRound = (idx: number) => {
        const spec = SIREN_ROUNDS[idx] || SIREN_ROUNDS[0]!
        const newSeq = Array(spec.length).fill(0).map(() => Math.floor(Math.random() * 4))
        setRoundIdx(idx)
        setSequence(newSeq)
        setGameState('playing')
        setPlaybackIndex(0)
        setUserIndex(0)
        setIsUserTurn(false)
        setAwaitingChoice(false)
    }

    const startGame = () => startRound(0)

    const currentRoundSpec = SIREN_ROUNDS[roundIdx] || SIREN_ROUNDS[0]!

    // Playback logic
    useEffect(() => {
        let timer: NodeJS.Timeout

        if (gameState === 'playing' && !isUserTurn && !awaitingChoice && playbackIndex >= 0 && playbackIndex < sequence.length) {
            timer = setTimeout(() => {
                setPlaybackIndex(prev => prev + 1)
            }, currentRoundSpec.tempoMs)
        } else if (playbackIndex >= sequence.length && !isUserTurn && !awaitingChoice && sequence.length > 0) {
            setIsUserTurn(true)
            setUserIndex(0)
        }

        return () => {
            if (timer) clearTimeout(timer)
        }
    }, [playbackIndex, gameState, isUserTurn, awaitingChoice, sequence, currentRoundSpec.tempoMs])

    const bankCurrentReward = (idx: number) => {
        const spec = SIREN_ROUNDS[idx] || SIREN_ROUNDS[0]!
        gainExperience(spec.xp, 'siren-symphony')
        if (spec.gold > 0) gainGold(spec.gold, 'siren-symphony', { silent: true })
        setReward(spec.gold > 0 ? `+${spec.xp} XP & +${spec.gold} gold` : `+${spec.xp} XP`)
        setGameState('success')
        toast({
            title: "Harmony achieved",
            description: spec.gold > 0 ? `Earned +${spec.xp} XP and +${spec.gold} gold.` : `Earned +${spec.xp} XP.`,
        })
    }

    const handleNoteClick = (colorIndex: number) => {
        if (!isUserTurn || awaitingChoice) return

        if (colorIndex === sequence[userIndex]) {
            const next = userIndex + 1
            setUserIndex(next)
            if (next >= sequence.length) {
                if (roundIdx >= SIREN_ROUNDS.length - 1) {
                    bankCurrentReward(roundIdx)
                } else {
                    setIsUserTurn(false)
                    setAwaitingChoice(true)
                }
            }
        } else {
            setGameState('fail')
            toast({ title: "Discord", description: "A wave broke the melody — try again!", variant: "destructive" })
        }
    }

    const notes = [
        {
            id: 'ruby',
            label: 'Coral chime',
            base: 'bg-rose-950/85 border-rose-500/45 text-rose-300 hover:border-rose-400/80 hover:bg-rose-900/70',
            active: 'bg-rose-700/90 border-rose-300 text-white shadow-[0_0_22px_rgba(244,63,94,0.65)] scale-105',
            rune: 'I',
        },
        {
            id: 'sapphire',
            label: 'Tide chime',
            base: 'bg-sky-950/85 border-sky-500/45 text-sky-300 hover:border-sky-400/80 hover:bg-sky-900/70',
            active: 'bg-sky-700/90 border-sky-300 text-white shadow-[0_0_22px_rgba(56,189,248,0.65)] scale-105',
            rune: 'II',
        },
        {
            id: 'emerald',
            label: 'Kelp chime',
            base: 'bg-emerald-950/85 border-emerald-500/45 text-emerald-300 hover:border-emerald-400/80 hover:bg-emerald-900/70',
            active: 'bg-emerald-700/90 border-emerald-300 text-white shadow-[0_0_22px_rgba(52,211,153,0.65)] scale-105',
            rune: 'III',
        },
        {
            id: 'amber',
            label: 'Pearl chime',
            base: 'bg-amber-950/85 border-amber-500/45 text-amber-300 hover:border-amber-400/80 hover:bg-amber-900/70',
            active: 'bg-amber-600/90 border-amber-200 text-white shadow-[0_0_22px_rgba(251,191,36,0.65)] scale-105',
            rune: 'IV',
        },
    ]

    return (
        <div className="flex flex-col items-center gap-4 py-3 w-full">
            <div className="text-center space-y-1">
                <div className="text-xs font-mono text-amber-300">{currentRoundSpec.title}</div>
                <div className="font-serif italic text-sm text-zinc-300">
                    {gameState === 'intro'
                        ? 'Clear up to 3 verses — bank anytime or push to the crescendo.'
                        : awaitingChoice
                            ? `Verse ${currentRoundSpec.round} cleared! Push on or bank your reward.`
                            : isUserTurn
                                ? `Repeat the melody (${userIndex}/${sequence.length})`
                                : 'Listen closely...'}
                </div>
            </div>

            <div className="grid grid-cols-4 gap-3 w-full max-w-[300px]">
                {notes.map((note, idx) => {
                    const isActive = (!isUserTurn && !awaitingChoice && sequence[playbackIndex] === idx)
                    return (
                        <div
                            key={note.id}
                            role="button"
                            tabIndex={isUserTurn ? 0 : -1}
                            onClick={() => handleNoteClick(idx)}
                            onKeyDown={(e) => {
                                if (isUserTurn && (e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault()
                                    handleNoteClick(idx)
                                }
                            }}
                            aria-label={`Play ${note.label}`}
                            aria-disabled={!isUserTurn}
                            className={cn(
                                "aspect-square rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-1 select-none shadow-inner min-h-[56px]",
                                isUserTurn ? "cursor-pointer active:scale-95" : "cursor-default",
                                isActive ? note.active : note.base
                            )}
                        >
                            <Music className="w-4 h-4 opacity-90" />
                            <span className="font-serif text-xs font-bold tracking-wider opacity-85">
                                {note.rune}
                            </span>
                        </div>
                    )
                })}
            </div>

            {awaitingChoice && (
                <div className="flex flex-col sm:flex-row gap-2 w-full max-w-[300px] pt-1">
                    <Button
                        variant="default"
                        onClick={() => startRound(roundIdx + 1)}
                        className="flex-1 min-h-[44px] text-xs"
                    >
                        Next verse
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => bankCurrentReward(roundIdx)}
                        className="flex-1 min-h-[44px] text-xs"
                    >
                        Bank (+{currentRoundSpec.xp} XP)
                    </Button>
                </div>
            )}
            {gameState === 'intro' && (
                <Button variant="default" onClick={startGame} className="mt-2 min-w-[140px] min-h-[44px]">
                    Start
                </Button>
            )}
        </div>
    )
}

// 2. Island: Storm Caller
const IslandGame = ({ setGameState, onWeatherChange }: MinigameProps) => {
    const { toast } = useToast()
    const setWeather = (w: 'sunny' | 'rainy' | 'snowy') => {
        if (onWeatherChange) onWeatherChange(w)
        toast({ title: "Weather Changed", description: `You commanded the skies to be ${w}!` })
        setGameState('success')
    }

    return (
        <div className="flex flex-col items-center gap-6 py-4">
            <p className="text-center text-zinc-300">You stand above the clouds. What weather do you command?</p>
            <div className="flex gap-4">
                <Button variant="outline" className="flex flex-col h-24 w-24 gap-2 hover:bg-yellow-900/20" onClick={() => setWeather('sunny')}>
                    <CloudSun className="w-8 h-8 text-yellow-500" />
                    <span>Sun</span>
                </Button>
                <Button variant="outline" className="flex flex-col h-24 w-24 gap-2 hover:bg-blue-900/20" onClick={() => setWeather('rainy')}>
                    <CloudRain className="w-8 h-8 text-blue-500" />
                    <span>Rain</span>
                </Button>
                <Button variant="outline" className="flex flex-col h-24 w-24 gap-2 hover:bg-white/10" onClick={() => setWeather('snowy')}>
                    <Snowflake className="w-8 h-8 text-white" />
                    <span>Snow</span>
                </Button>
            </div>
        </div>
    )
}

// 3. Crystal Cavern: Geode Breaker
const GeodeGame = ({ gameState, setGameState, setReward }: MinigameProps) => {
    const { toast } = useToast()
    const [clicks, setClicks] = useState(0)
    const [timeLeft, setTimeLeft] = useState(5.0)
    const [isActive, setIsActive] = useState(false)
    const TARGET_CLICKS = 30

    // Reset on mount
    useEffect(() => {
        if (gameState === 'intro') {
            setClicks(0)
            setTimeLeft(5.0)
            setIsActive(false)
        }
    }, [gameState])

    useEffect(() => {
        let interval: NodeJS.Timeout

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(prev => Math.max(0, prev - 0.1))
            }, 100)
        } else if (isActive && timeLeft <= 0) {
            setIsActive(false)
            if (clicks >= TARGET_CLICKS) {
                gainGold(100, 'geode-breaker')
                setReward('100 Gold + Gemstone')
                setGameState('success')
                toast({ title: "Geode Shattered!", description: "You found precious gems inside!" })
            } else {
                setGameState('fail')
                toast({ title: "Hard as Rock", description: "The geode refused to break.", variant: "destructive" })
            }
        }

        return () => {
            if (interval) clearInterval(interval)
        }
    }, [isActive, timeLeft, clicks, setGameState, setReward, toast])
    // Added extensive deps, but removed 'clicks' from logic to avoid restart loops if possible. 
    // Actually Logic REQUIRES checking clicks when time runs out.
    // The previous bug was "resets on unmount". With component moved out, this should be stable.

    const handleClick = () => {
        if (!isActive) {
            setIsActive(true)
        }
        setClicks(prev => prev + 1)
        // Instant win check
        if (clicks + 1 >= TARGET_CLICKS) {
            setIsActive(false)
            gainGold(100, 'geode-breaker')
            setReward('100 Gold + Gemstone')
            setGameState('success')
            toast({ title: "Geode Shattered!", description: "You found precious gems inside!" })
        }
    }

    return (
        <div className="flex flex-col items-center gap-6 py-4">
            <div className="text-4xl font-bold mb-4">{Math.max(0, timeLeft).toFixed(1)}s</div>
            <div className="w-full max-w-xs bg-zinc-700 h-4 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full transition-all duration-75" style={{ width: `${Math.min(100, (clicks / TARGET_CLICKS) * 100)}%` }}></div>
            </div>
            <p className="text-sm text-zinc-400">{clicks} / {TARGET_CLICKS} Clicks</p>

            {gameState === 'intro' || (gameState === 'playing' && timeLeft > 0) ? (
                <Button
                    size="lg"
                    className="w-40 h-40 rounded-full text-xl font-bold animate-pulse hover:animate-none active:scale-95 transition-transform"
                    onClick={handleClick}
                    disabled={gameState !== 'intro' && !isActive}
                >
                    {isActive ? "CLICK!" : "START"}
                </Button>
            ) : null}
        </div>
    )
}

// 4. Jungle: Vine Swing
const VineGame = ({ gameState, setGameState, setReward }: MinigameProps) => {
    const { toast } = useToast()
    const [pos, setPos] = useState(0)
    const [isActive, setIsActive] = useState(false)

    // Reset on mount
    useEffect(() => {
        if (gameState === 'intro') {
            setPos(0)
            setIsActive(false)
        }
    }, [gameState])

    const startSwing = () => {
        setIsActive(true)
        setGameState('playing')
    }

    // Smooth Sine Wave Swing
    useEffect(() => {
        if (!isActive) return

        const startTime = Date.now()
        // Start from -PI/2 to start at 0? sin(-PI/2) = -1. (-1+1)=0. Yes.
        // Or just let it run. 
        // Logic: val = (sin() + 1) * 50. 
        // 0 -> 0. 50 -> 100. 100 -> 0.

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime
            // Use offset to start at left (0)
            // sin starts at 0. (0+1)*50 = 50 (Middle).
            // We want start at 0?
            // sin(-PI/2) = -1. 
            // So phase shift: elapsed/200 - Math.PI/2
            const val = (Math.sin((elapsed / 200) - Math.PI / 2) + 1) * 50
            setPos(val)
        }, 16)

        return () => clearInterval(interval)
    }, [isActive])

    const jump = () => {
        setIsActive(false)
        if (pos >= 70 && pos <= 90) {
            gainGold(50, 'vine-swing')
            setReward('Rare Fruit (50 Gold)')
            setGameState('success')
            toast({ title: "Perfect Jump!", description: "You caught the rare fruit!" })
        } else {
            setGameState('fail')
            toast({ title: "Missed!", description: "You fell into the mud.", variant: "destructive" })
        }
    }

    return (
        <div className="flex flex-col items-center gap-6 py-4">
            <p className="text-zinc-300">Jump when the marker is in the <span className="text-green-400 font-bold">Green Zone</span>!</p>
            <div className="w-full relative h-8 bg-zinc-700 rounded-full overflow-hidden">
                {/* Target Zone */}
                <div className="absolute top-0 bottom-0 left-[70%] width-[20%] bg-green-500/50 border-x border-green-400 z-0 h-full w-[20%]"></div>
                {/* Marker */}
                <div
                    className="absolute top-0 bottom-0 w-2 bg-white z-10 shadow-[0_0_10px_white] transition-none"
                    style={{ left: `${pos}%` }}
                ></div>
            </div>

            {gameState === 'intro' ? (
                <Button onClick={startSwing}>Grab Vine</Button>
            ) : (
                gameState === 'playing' && (
                    <Button size="lg" className="px-12 font-bold" onClick={jump}>JUMP!</Button>
                )
            )}
        </div>
    )
}

// 5. Ruins: Excavation
const RuinsGame = ({ gameState, setGameState, setReward }: MinigameProps) => {
    const { toast } = useToast()
    const [grid, setGrid] = useState(Array(9).fill(null))
    const [attempts, setAttempts] = useState(3)
    const [found, setFound] = useState(0)

    useEffect(() => {
        if (gameState === 'intro') {
            setGrid(Array(9).fill(null))
            setAttempts(3)
            setFound(0)
        }
    }, [gameState])

    const dig = (idx: number) => {
        if (grid[idx] !== null || attempts <= 0) return

        const rand = Math.random()
        let content = 'dust'
        if (rand > 0.7) content = 'artifact'
        else if (rand > 0.4) content = 'gold'

        const newGrid = [...grid]
        newGrid[idx] = content
        setGrid(newGrid)
        setAttempts(prev => prev - 1)

        if (content === 'artifact') {
            gainGold(50, 'ruins-artifact')
            setFound(prev => prev + 50)
            toast({ title: "Artifact Found!", description: "Valuable details unearthed." })
        } else if (content === 'gold') {
            gainGold(10, 'ruins-gold')
            setFound(prev => prev + 10)
        }

        if (attempts <= 1) {
            // After this Update, attempts will be 0.
            // Wait slight delay to show result?
            setTimeout(() => {
                setGameState('success')
                // Calc total found (including just added)
                const total = found + (content === 'artifact' ? 50 : content === 'gold' ? 10 : 0)
                setReward(`${total} Gold Found`)
            }, 500)
        }
    }

    return (
        <div className="flex flex-col items-center gap-4 py-4">
            <p>Attempts Left: {attempts}</p>
            <div className="grid grid-cols-3 gap-2">
                {grid.map((cell, i) => (
                    <button
                        key={i}
                        disabled={cell !== null || attempts <= 0}
                        onClick={() => dig(i)}
                        className={cn(
                            "w-16 h-16 bg-neutral-800 border border-neutral-600 rounded flex items-center justify-center text-2xl transition-colors",
                            !cell && attempts > 0 && "hover:bg-neutral-700",
                            cell === 'dust' && "bg-neutral-900",
                            cell === 'gold' && "bg-amber-900/50 border-amber-500",
                            cell === 'artifact' && "bg-purple-900/50 border-purple-500"
                        )}
                    >
                        {cell === 'dust' && "💨"}
                        {cell === 'gold' && "🪙"}
                        {cell === 'artifact' && "🏺"}
                    </button>
                ))}
            </div>
        </div>
    )
}

// 6. Graveyard: Wager
const GraveyardGame = ({ gameState, setGameState, setReward }: MinigameProps) => {
    const { toast } = useToast()
    const [bet, setBet] = useState(10)

    const flip = async () => {
        const success = await spendGold(bet, 'ghost-wager-entry', { silent: true })
        if (!success) return

        const win = Math.random() > 0.5
        if (win) {
            gainGold(bet * 2, 'ghost-wager-win')
            setReward(`Won ${bet} Gold`)
            setGameState('success')
            toast({ title: "You Won!", description: "The ghost pays up grumbling." })
        } else {
            setGameState('fail')
            toast({ title: "You Lost...", description: "The ghost vanishes with your coin.", variant: "destructive" })
        }
    }

    return (
        <div className="flex flex-col items-center gap-6 py-4">
            <p>Wager amount: {bet} Gold</p>
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => setBet(Math.max(10, bet - 10))}>-10</Button>
                <Button variant="outline" onClick={() => setBet(bet + 10)}>+10</Button>
            </div>
            {gameState === 'intro' && (
                <Button onClick={flip}>Flip Coin</Button>
            )}
        </div>
    )
}

// 7. Oasis: Mirage
const OasisGame = ({ setGameState, setReward }: MinigameProps) => {
    const { toast } = useToast()
    const drink = () => {
        gainExperience(50, 'oasis-drink')
        setReward('+50 XP & Refreshed')
        setGameState('success')
        toast({ title: "Refreshing!", description: "You feel revitalized." })
    }
    return (
        <div className="flex flex-col items-center gap-6 py-4">
            <p className="text-center italic">The water looks cool and inviting...</p>
            <Button onClick={drink} className="bg-blue-600 hover:bg-blue-500">Drink Water</Button>
        </div>
    )
}

// 8. Farmland: Harvest
const FarmGame = ({ setGameState, setReward }: MinigameProps) => {
    const { toast } = useToast()
    const PLANT_KEY = 'farm-planted-time'
    const [plantedAt, setPlantedAt] = useState<string | null>(null)
    const GROWTH_TIME = 24 * 60 * 60 * 1000

    useEffect(() => {
        setPlantedAt(localStorage.getItem(PLANT_KEY))

        // Timer to update UI
        const interval = setInterval(() => {
            // Force re-render to update progress bar if planted
            if (localStorage.getItem(PLANT_KEY)) {
                setPlantedAt(localStorage.getItem(PLANT_KEY))
                // Updating state with same value might not trigger render in strict effect?
                // But we want to re-calc progress.
                // Actually this is inefficient. 
            }
        }, 60000) // Update every minute
        return () => clearInterval(interval)
    }, [])

    const plant = async () => {
        if (!(await spendGold(50, 'farm-plant', { silent: true }))) return

        const now = Date.now().toString()
        localStorage.setItem(PLANT_KEY, now)
        setPlantedAt(now)
        toast({ title: "Planted!", description: "Come back in 24 hours to harvest." })
        setGameState('success')
    }

    const harvest = () => {
        if (!plantedAt) return

        const plantedTime = parseInt(plantedAt)
        const now = Date.now()
        const elapsed = now - plantedTime

        if (elapsed < GROWTH_TIME) {
            const hoursLeft = Math.ceil((GROWTH_TIME - elapsed) / (1000 * 60 * 60))
            toast({ title: "Still Growing", description: `Crops need ${hoursLeft} more hours.`, variant: "destructive" })
            return
        }

        localStorage.removeItem(PLANT_KEY)
        setPlantedAt(null)
        gainGold(200, 'farm-harvest')
        setReward('200 Gold')
        setGameState('success')
        toast({ title: "Harvested!", description: "Bountiful crops!" })
    }

    const getProgress = () => {
        if (!plantedAt) return 0
        const elapsed = Date.now() - parseInt(plantedAt)
        return Math.min(100, (elapsed / GROWTH_TIME) * 100)
    }

    return (
        <div className="flex flex-col items-center gap-6 py-4">
            {plantedAt ? (
                <>
                    <p>Crops are growing...</p>
                    <Progress value={getProgress()} className="w-full" />
                    <Button onClick={harvest} className="bg-green-600 hover:bg-green-500">
                        {getProgress() >= 100 ? "Harvest Now" : "Check Crops"}
                    </Button>
                </>
            ) : (
                <>
                    <p>Soil is ready. Planting costs 50 Gold.</p>
                    <Button onClick={plant} variant="outline">Plant Seeds (50g)</Button>
                </>
            )}
        </div>
    )
}


// --- MAIN EVENT MODAL ---

interface RealmEventModalProps {
    isOpen: boolean
    onClose: () => void
    tileType: string
    onWeatherChange?: (weather: 'sunny' | 'rainy' | 'snowy') => void
}

export function RealmEventModal({ isOpen, onClose, tileType, onWeatherChange }: RealmEventModalProps) {
    const { toast } = useToast()
    const [gameState, setGameState] = useState<GameState>('intro')
    const [reward, setReward] = useState<string>('')

    // Reset state on open
    useEffect(() => {
        if (isOpen) {
            setGameState('intro')
            setReward('')
        }
    }, [isOpen, tileType])

    const getContent = () => {
        switch (tileType) {
            case 'coral_reef': case 'mermaid': return { title: "Mermaid cove", icon: Music, comp: MermaidGame, desc: "Siren's symphony" }
            case 'floating_island': case 'island': return { title: "Mystic island", icon: CloudSun, comp: IslandGame, desc: "Storm caller" }
            case 'crystal_cavern': return { title: "Crystal cavern", icon: Coins, comp: GeodeGame, desc: "Geode breaker" }
            case 'jungle': return { title: "Deep jungle", icon: Trees, comp: VineGame, desc: "Vine swing" }
            case 'ruins': return { title: "Ancient ruins", icon: Hammer, comp: RuinsGame, desc: "Excavation" }
            case 'graveyard': return { title: "Graveyard", icon: Ghost, comp: GraveyardGame, desc: "Ghostly wager" }
            case 'oasis': return { title: "Hidden oasis", icon: Droplets, comp: OasisGame, desc: "Mirage well" }
            case 'farmland': return { title: "Farmland", icon: Sprout, comp: FarmGame, desc: "Golden harvest" }
            default: return null
        }
    }

    const content = getContent()
    if (!content) return null

    const GameComponent = content.comp
    const Icon = content.icon

    const getImageForType = (type: string) => {
        switch (type) {
            case 'coral_reef': case 'mermaid': return '/images/tiles/coral_reef-tile.webp'
            case 'floating_island': case 'island': return '/images/tiles/floating_island-tile.webp'
            case 'crystal_cavern': return '/images/tiles/crystal_cavern-tile.webp'
            case 'jungle': return '/images/tiles/jungle-tile.webp'
            case 'ruins': return '/images/tiles/ruins-tile.webp'
            case 'graveyard': return '/images/tiles/graveyard-tile.webp'
            case 'oasis': return '/images/tiles/oasis-tile.webp'
            case 'farmland': return '/images/tiles/farmland-tile.webp'
            default: return '/images/tiles/grass-tile.webp'
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[420px] bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-0">
                <div className="absolute inset-0 bg-amber-500/5 opacity-40 pointer-events-none blur-[100px]" />

                <div className="relative z-10 p-6 flex flex-col items-center">
                    <DialogHeader className="w-full text-center items-center px-4 sm:px-6 space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400/85">
                            <Icon className="w-3.5 h-3.5" />
                            <span>{content.title}</span>
                        </div>
                        <DialogTitle className="text-2xl sm:text-3xl font-serif text-amber-200 tracking-tight text-center break-words">
                            {content.desc}
                        </DialogTitle>
                    </DialogHeader>

                    {/* Portrait Display */}
                    <div className="relative w-full flex flex-col items-center py-8">
                        <div className="relative group">
                            <div className="absolute inset-0 rounded-full blur-3xl animate-pulse scale-150 opacity-20 bg-amber-500" />
                            <div className="absolute -inset-4 border border-dashed rounded-full animate-spin-slow opacity-30 border-amber-500/40" style={{ animationDuration: '15s' }} />
                            <div className="relative w-40 h-40 rounded-full border-4 shadow-2xl overflow-hidden p-1 bg-zinc-900 border-amber-500/30">
                                <div className="relative w-full h-full rounded-full overflow-hidden border border-white/10">
                                    <Image
                                        src={getImageForType(tileType)}
                                        alt={content.title}
                                        fill
                                        className="object-cover"
                                        priority
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40" />
                                </div>
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-12 h-12 rounded-full bg-zinc-900 border border-amber-500/50 flex items-center justify-center shadow-xl">
                                <Zap className="w-6 h-6 text-amber-500 animate-pulse" />
                            </div>
                        </div>
                    </div>

                    <div className="w-full min-h-[160px] flex items-center justify-center">
                        {gameState === 'success' ? (
                            <div className="text-center animate-in zoom-in-95 duration-300 w-full">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 mb-4">
                                    <Trophy className="w-8 h-8 text-green-400" />
                                </div>
                                <h3 className="text-2xl font-serif font-bold text-white mb-2">Success!</h3>
                                <div className="bg-zinc-900 rounded-xl p-3 mb-6 border border-white/5">
                                    <p className="text-lg text-amber-200 font-medium">{reward}</p>
                                </div>
                                <Button onClick={onClose} className="w-full h-12 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl shadow-lg">
                                    Continue Journey
                                </Button>
                            </div>
                        ) : gameState === 'fail' ? (
                            <div className="text-center animate-in shake duration-300 w-full">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 border border-red-500/30 mb-4">
                                    <Skull className="w-8 h-8 text-red-500" />
                                </div>
                                <h3 className="text-2xl font-serif font-bold text-white mb-2">Defeat!</h3>
                                <p className="text-zinc-400 mb-6">The challenge proved too great this time.</p>
                                <Button onClick={onClose} variant="secondary" className="w-full h-12 rounded-xl">
                                    Close
                                </Button>
                            </div>
                        ) : (
                            <div className="w-full">
                                <GameComponent
                                    gameState={gameState}
                                    setGameState={setGameState}
                                    setReward={setReward}
                                    onWeatherChange={onWeatherChange}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
