"use client"

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useGameStore } from '@/stores/game-store'
import { useCitizensStore } from '@/stores/citizensStore'
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager'
import { toast } from '@/components/ui/use-toast'
import { playSFX } from '@/lib/sound-manager'
import { Heart, Sparkles, MessageSquare, X, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { getRelevantPetNudges } from '@/lib/pet-daily-nudges'

export interface CompanionHintItem {
  text: string
  href?: string
  ctaLabel?: string
}

// Cryptic riddle-style hints keyed by achievement ID (with smart deep links).
// Only shown for achievements the player has NOT unlocked yet.
const CRYPTIC_ACHIEVEMENT_HINTS: Record<string, CompanionHintItem> = {
  // Creature collection - quest milestones
  '001': { text: "A tiny flame stirs in the embers when a hero proves their first resolve.", href: "/quests?tab=quests", ctaLabel: "Open quests" },
  '002': { text: "Some creatures only reveal themselves after a trail of ten conquered dawns.", href: "/quests?tab=quests", ctaLabel: "Open quests" },
  '003': { text: "A fire spirit of great power awaits those who walk the path of fifty sunrises.", href: "/quests?tab=quests", ctaLabel: "Open quests" },
  '004': { text: "The waters whisper of a creature born when your garden first drinks the rain.", href: "/realm", ctaLabel: "Open realm" },
  '005': { text: "Five gardens nourished, and something stirs beneath the surface.", href: "/realm", ctaLabel: "Open realm" },
  '006': { text: "A great aquatic guardian sleeps. It demands ten rivers fed by your hand.", href: "/realm", ctaLabel: "Open realm" },
  '007': { text: "The ancient woods hold secrets. Plant a single seed and something may watch.", href: "/realm", ctaLabel: "Open realm" },
  '008': { text: "Five saplings planted by steady hands, and the forest spirits begin to notice.", href: "/realm", ctaLabel: "Open realm" },
  '009': { text: "A timeless protector of the grove awakens only for the most devoted foresters.", href: "/realm", ctaLabel: "Open realm" },
  '010': { text: "When the mountains crumble, something small emerges from the rubble.", href: "/realm", ctaLabel: "Open realm" },
  '011': { text: "Persistent builders attract stonier companions on the frontier.", href: "/realm", ctaLabel: "Open realm" },
  '012': { text: "They say the mountain king only rises when ten peaks have fallen.", href: "/realm", ctaLabel: "Open realm" },
  '013': { text: "A single frost shard placed on barren ground, and a chill spirit stirs.", href: "/realm", ctaLabel: "Open realm" },
  '014': { text: "Five frozen tiles form a pattern only the cold-hearted can see.", href: "/realm", ctaLabel: "Open realm" },
  '015': { text: "The blizzard queen crowns those who master ten tiles of frozen domain.", href: "/realm", ctaLabel: "Open realm" },
  '016': { text: "The hum of a city draws a tiny spark from the ether.", href: "/realm", ctaLabel: "Open realm" },
  '017': { text: "Five cities built, and the lightning grows restless.", href: "/realm", ctaLabel: "Open realm" },
  '018': { text: "Master of the grid, lord of ten cities. The storm answers your call.", href: "/realm", ctaLabel: "Open realm" },
  '019': { text: "Carve all eight word lengths into Necrion's codex, and Crypto awakens.", href: "/riddles", ctaLabel: "Open riddles" },

  // Dragon legends - quest volume
  '101': { text: "A hundred conquered habits echo through the caves. Something ancient stirs.", href: "/quests?tab=quests", ctaLabel: "Open quests" },
  '102': { text: "Five hundred marks of discipline, and a dragon of legend circles overhead.", href: "/quests?tab=quests", ctaLabel: "Open quests" },
  '103': { text: "Only those who etch a thousand victories may summon the supreme dragon lord.", href: "/quests?tab=quests", ctaLabel: "Open quests" },

  // Milestone creatures
  '104': { text: "A cheerful shell appears when you cross your very first milestone.", href: "/quests?tab=milestones", ctaLabel: "View milestones" },
  '105': { text: "Five long journeys completed, and a wiser turtle emerges from the deep.", href: "/quests?tab=milestones", ctaLabel: "View milestones" },
  '106': { text: "Ten great milestones reached. The legendary shell-bearer has heard your name.", href: "/quests?tab=milestones", ctaLabel: "View milestones" },

  // Social - friends & quests
  '107': { text: "A lone wolf survives, but extending your hand unlocks something more.", href: "/social", ctaLabel: "Open allies" },
  '108': { text: "Gather a handful of trusted companions and a loyal creature will find you.", href: "/social", ctaLabel: "Open allies" },
  '109': { text: "Ten banners united under one cause, and a noble spirit takes notice.", href: "/social", ctaLabel: "Open allies" },
  '110': { text: "Giving is its own reward. Send a dare to an ally and see what awakens.", href: "/social", ctaLabel: "Open allies" },
  '111': { text: "Five scrolls dispatched to friends, and the strategist within you grows.", href: "/social", ctaLabel: "Open allies" },
  '112': { text: "Ten dares sent forth. Your command is legendary, and something knows it.", href: "/social", ctaLabel: "Open allies" },

  // Monster battle victories
  '201': { text: "A winged beast of old awaits in the dungeon. Watch closely and strike true.", href: "/dungeon", ctaLabel: "Enter dungeon" },
  '202': { text: "Shadows hide a cunning little thief in the dungeon. Match its moves for a trophy.", href: "/dungeon", ctaLabel: "Enter dungeon" },
  '203': { text: "A mountain of muscle blocks your descent in the dungeon. Outsmart brute force.", href: "/dungeon", ctaLabel: "Enter dungeon" },
  '204': { text: "Arcane patterns swirl in the dungeon depths. Break the spell to advance.", href: "/dungeon", ctaLabel: "Enter dungeon" },
  '205': { text: "A creature of the clouds waits below. Follow its rhythm to earn its trust.", href: "/dungeon", ctaLabel: "Enter dungeon" },
  '206': { text: "Small and swift, the fae dances out of reach in the dungeon. Keep your timing.", href: "/dungeon", ctaLabel: "Enter dungeon" },
  '207': { text: "Build enough frontier roads on your Realm and a noisy Goblin sapper may turn up.", href: "/realm", ctaLabel: "Open realm" },
  '208': { text: "Raise enough mountain peaks on your Realm to wake a roaming Stone golem.", href: "/realm", ctaLabel: "Open realm" },
  '209': { text: "Broad waterways on your Realm sometimes draw a drifting Shadow wraith.", href: "/realm", ctaLabel: "Open realm" },
  '210': { text: "Expand your frozen Realm tiles and a Frost drake may descend onto the map.", href: "/realm", ctaLabel: "Open realm" }
}

const HINTS_BY_ROUTE: Record<string, CompanionHintItem[]> = {
  '/quests': [
    { text: "Need a fresh quest idea? Try a 5-minute walk or two glasses of water before noon.", href: "/quests?new=true", ctaLabel: "Add quest" },
    { text: "Daily habits deal direct damage to the monthly Titan Wyrm.", href: "/social", ctaLabel: "View Titan raid" },
    { text: "Favorite your key habits to keep them at the top of your Daily Hub.", href: "/daily-hub", ctaLabel: "Open Daily hub" }
  ],
  '/kingdom': [
    { text: "Feed your wandering citizens to keep them producing daily gold taxes.", href: "/kingdom?tab=citizens", ctaLabel: "Visit citizens" },
    { text: "Expand your kingdom grid with libraries, barracks, and zen gardens.", href: "/realm", ctaLabel: "Open realm" },
    { text: "Visit the Apotheca to brew potions for today's habits and battles.", href: "/kingdom?tab=alchemy", ctaLabel: "Open Apotheca" }
  ],
  '/chronicle': [
    { text: "Your Chronicle records your daily milestones and sovereign reflections." },
    { text: "Consistency in habit tracking writes the history of Castle Valoreth.", href: "/quests?tab=quests", ctaLabel: "Open quests" }
  ],
  '/tales': [
    { text: "Your Chronicle records your daily milestones and sovereign reflections.", href: "/chronicle", ctaLabel: "Open Chronicle" },
    { text: "Consistency in habit tracking writes the history of Castle Valoreth.", href: "/quests?tab=quests", ctaLabel: "Open quests" }
  ],
  '/character': [
    { text: "Refine your hero equipment and unlock legendary titles as you level.", href: "/character?tab=titles", ctaLabel: "View titles" },
    { text: "Don't forget to check on your guardian pets and feed them a treat.", href: "/character?tab=pets", ctaLabel: "Visit pets" }
  ],
  '/social': [
    { text: "Send cheers and dares to allies to boost daily habit momentum." },
    { text: "Check the realm leaderboards to see where Valoreth ranks.", href: "/social?tab=legends", ctaLabel: "View legends" }
  ],
  '/profile': [
    { text: "Review your achievement trophies and unlocked mystery cards.", href: "/achievements", ctaLabel: "View achievements" }
  ],
  '/daily-hub': [
    { text: "Hit 5 habits today to light the hearth and hold your streak.", href: "/quests?tab=quests", ctaLabel: "Open quests" },
    { text: "Check the Sanctuary tab for your dragon egg, campers, and Royal pot.", href: "/daily-hub?tab=sanctuary", ctaLabel: "Open sanctuary" }
  ],
  '/market': [
    { text: "Browse the Mystic bazaar for free daily packs and rare cards.", href: "/market?tab=mystic-shop", ctaLabel: "Mystic bazaar" },
    { text: "Trade surplus kingdom materials for gold at the Trading post.", href: "/market", ctaLabel: "Trading post" }
  ]
}

const DEFAULT_HINTS: CompanionHintItem[] = [
  { text: "Consistency builds Castle Valoreth, one small habit at a time.", href: "/quests?tab=quests", ctaLabel: "Open quests" },
  { text: "Need quest inspiration? Try drinking water before noon or a 5-minute stretch.", href: "/quests?new=true", ctaLabel: "Add quest" },
  { text: "Tap your companion anytime for a fresh tip or daily reminder." }
]

export function CompanionOverlay() {
  const pathname = usePathname()
  const router = useRouter()
  const activePartnerId = useGameStore(s => s.activePartnerId)
  const citizens = useCitizensStore(s => s.citizens)
  const activePartner = useMemo(() => citizens.find(c => c.id === activePartnerId), [citizens, activePartnerId])
  
  const [hintIndex, setHintIndex] = useState(0)
  const [showSpeech, setShowSpeech] = useState(false)
  const [speakerName, setSpeakerName] = useState<'necrion' | 'guardian'>('necrion')
  const [isAnimating, setIsAnimating] = useState(false)
  const [guardianId, setGuardianId] = useState<string>('ember-drake')
  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState<Set<string>>(new Set())

  // Settings Toggles State
  const [showNecrion, setShowNecrion] = useState(true)
  const [showGuardian, setShowGuardian] = useState(true)
  const [isUnpackOpen, setIsUnpackOpen] = useState(false)
  const [isExitingRight, setIsExitingRight] = useState(false)

  // Hide companion overlay when unpacking modal is active
  useEffect(() => {
    const handleUnpackState = (e: Event) => {
      const detail = (e as CustomEvent)?.detail
      setIsUnpackOpen(!!detail?.isOpen)
    }
    window.addEventListener('unpack-modal-state', handleUnpackState)
    return () => window.removeEventListener('unpack-modal-state', handleUnpackState)
  }, [])

  // Dynamic Randomized Layout State (Spacing, Facing Flips, Depth Offsets, Single/Dual Visibility)
  const [layoutState, setLayoutState] = useState({
    gapClass: 'gap-4',
    necrionScaleX: 1,
    guardianScaleX: 1,
    necrionY: 0,
    guardianY: 0,
    visibleNecrion: true,
    visibleGuardian: true,
  })

  const randomizeLayout = React.useCallback(() => {
    const gaps = ['gap-2 sm:gap-3', 'gap-4 sm:gap-6', 'gap-6 sm:gap-8', 'gap-3 sm:gap-5']
    const randomGap = gaps[Math.floor(Math.random() * gaps.length)]
    
    // 50% chance Necrion faces right towards Guardian, 50% faces left
    const necrionFlipped = Math.random() > 0.5
    
    // 50% chance Guardian faces left towards Necrion, 50% faces right
    const guardianFlipped = Math.random() > 0.5

    // Subtle depth offset (-2px to +3px vertical shift)
    const nY = Math.floor(Math.random() * 6) - 3
    const gY = Math.floor(Math.random() * 6) - 3

    // Dynamic single vs dual companion visibility (40% Necrion only, 40% Guardian only, 20% Both)
    const visRoll = Math.random();
    let visNecrion = true;
    let visGuardian = true;
    if (visRoll < 0.40) {
      visNecrion = true;
      visGuardian = false;
    } else if (visRoll < 0.80) {
      visNecrion = false;
      visGuardian = true;
    } else {
      visNecrion = true;
      visGuardian = true;
    }

    setLayoutState({
      gapClass: randomGap || 'gap-4 sm:gap-6',
      necrionScaleX: necrionFlipped ? -1 : 1,
      guardianScaleX: guardianFlipped ? -1 : 1,
      necrionY: nY,
      guardianY: gY,
      visibleNecrion: visNecrion,
      visibleGuardian: visGuardian,
    })
  }, [])

  // Randomize layout on route changes
  useEffect(() => {
    randomizeLayout()
  }, [pathname, randomizeLayout])

  const [showHintsSetting, setShowHintsSetting] = useState(true)

  // Load Settings and Guardian State
  const loadVisibilitySettings = async () => {
    try {
      const savedCompanion = localStorage.getItem("show-companion-necrion")
      if (savedCompanion !== null) {
        setShowNecrion(savedCompanion === "true")
      }
      const savedGuardian = localStorage.getItem("show-guardian-partner")
      if (savedGuardian !== null) {
        setShowGuardian(savedGuardian === "true")
      }
      const savedHints = localStorage.getItem("show-companion-hints")
      if (savedHints !== null) {
        setShowHintsSetting(savedHints === "true")
      }

      // Check user preferences & local storage for active guardian
      const gPref = await getUserPreference('habit_guardian_state') as any
      if (gPref && gPref.selectedId) {
        setGuardianId(gPref.selectedId)
        return
      }

      const savedGuardianState = localStorage.getItem('pref:habit_guardian_state') || localStorage.getItem('thrivehaven_guardian_state')
      if (savedGuardianState) {
        const parsed = JSON.parse(savedGuardianState)
        if (parsed.selectedId) {
          setGuardianId(parsed.selectedId)
          return
        }
      }
    } catch {
      // ignore error
    }
  }

  useEffect(() => {
    loadVisibilitySettings()
    
    const handleGuardianChange = (e: any) => {
      if (e?.detail?.selectedId) {
        setGuardianId(e.detail.selectedId)
      } else {
        loadVisibilitySettings()
      }
    }

    window.addEventListener('settings:companionVisibilityChanged', loadVisibilitySettings)
    window.addEventListener('guardianChanged', handleGuardianChange)
    return () => {
      window.removeEventListener('settings:companionVisibilityChanged', loadVisibilitySettings)
      window.removeEventListener('guardianChanged', handleGuardianChange)
    }
  }, [])

  // Fetch unlocked achievements so we only show hints for locked ones
  useEffect(() => {
    const fetchUnlocked = async () => {
      try {
        const res = await fetch('/api/achievements')
        if (res.ok) {
          const data = await res.json()
          const ids = new Set<string>(
            (Array.isArray(data) ? data : data.achievements || [])
              .filter((a: any) => a.unlocked)
              .map((a: any) => String(a.achievement_id || a.id))
          )
          setUnlockedAchievementIds(ids)
        }
      } catch {
        // Silently ignore — hints will just skip achievements
      }
    }
    fetchUnlocked()
  }, [])

  // Listen to quest completions to trigger companion speech
  useEffect(() => {
    const handleQuestCompleted = () => {
      setShowSpeech(true)
      const timer = setTimeout(() => setShowSpeech(false), 5000)
      return () => clearTimeout(timer)
    }

    window.addEventListener('questCompleted', handleQuestCompleted as EventListener)
    window.addEventListener('challengeCompleted', handleQuestCompleted as EventListener)
    return () => {
      window.removeEventListener('questCompleted', handleQuestCompleted as EventListener)
      window.removeEventListener('challengeCompleted', handleQuestCompleted as EventListener)
    }
  }, [])

  // Resolve active Guardian or partner creature PNG
  const activeGuardian = useMemo(() => {
    // 1. Check partner citizen from game store (e.g. Leaf, Dolphio, Flamio) if active and NOT Necrion ('000')
    if (activePartnerId && activePartnerId !== '000') {
      const citizen = citizens.find(c => c.id === activePartnerId && c.id !== '000')
      if (citizen) {
        const img = citizen.isMythic 
          ? `/images/Mythics/${citizen.filename}?v=2`
          : `/images/creatures/${(citizen.filename || `${citizen.id}.webp`).replace(/\.png$/i, '.webp')}`
        return { name: citizen.name, image: img }
      }
    }

    // 2. Check selected Guardian (e.g. Ember Drake, Sage Owl, Spirit Sprite, Grove Fox)
    if (guardianId === 'ember-drake') return { name: 'Ember Drake', image: '/images/creatures/EmberDrake.webp' }
    if (guardianId === 'sage-owl') return { name: 'Sage Owl', image: '/images/creatures/SageOwl.webp' }
    if (guardianId === 'spirit-sprite') return { name: 'Spirit Sprite', image: '/images/creatures/SpiritSprite.webp' }
    if (guardianId === 'grove-fox') return { name: 'Grove Fox', image: '/images/creatures/GroveFox.webp?v=2' }

    // Fallback active Guardian (Ember Drake)
    return { name: 'Ember Drake', image: '/images/creatures/EmberDrake.webp' }
  }, [citizens, activePartnerId, guardianId])

  // Build locked-achievement cryptic hints
  const lockedAchievementHints = useMemo(() => {
    return Object.entries(CRYPTIC_ACHIEVEMENT_HINTS)
      .filter(([id]) => !unlockedAchievementIds.has(id))
      .map(([, hint]) => hint)
  }, [unlockedAchievementIds])

  // Build unified pool: daily creature-gossip nudges + route hints + locked achievement hints
  const hints = useMemo<CompanionHintItem[]>(() => {
    const routeKey = Object.keys(HINTS_BY_ROUTE).find(key => pathname?.startsWith(key))
    const routeHints = routeKey ? HINTS_BY_ROUTE[routeKey] : DEFAULT_HINTS
    const baseHints = routeHints ?? DEFAULT_HINTS

    const collectableTaxesCount =
      typeof window !== 'undefined'
        ? parseInt(localStorage.getItem('kingdom_collectable_taxes_count') || '0', 10) || 0
        : 0

    const dailyNudges: CompanionHintItem[] = getRelevantPetNudges({
      speakerName: activeGuardian.name,
      collectableTaxesCount,
    }).map((n) => ({
      text: n.text,
      href: n.href,
      ctaLabel: n.ctaLabel,
    }))

    // Weight daily nudges strongly (50%+) alongside route hints and a few locked achievement hints
    const sampledAchievements = lockedAchievementHints.slice(0, 6)
    return [...dailyNudges, ...baseHints, ...sampledAchievements]
  }, [pathname, lockedAchievementHints, activeGuardian.name])

  const pickRandomIndex = useCallback((len: number, exclude?: number) => {
    if (len <= 1) return 0
    let next = Math.floor(Math.random() * len)
    if (exclude !== undefined && next === exclude) {
      next = (next + 1 + Math.floor(Math.random() * (len - 1))) % len
    }
    return next
  }, [])

  // Start on a random hint every page visit / route change
  useEffect(() => {
    setHintIndex(pickRandomIndex(hints.length))
  }, [pathname, hints.length, pickRandomIndex])

  const activeHints = hints.length > 0 ? hints : DEFAULT_HINTS
  const currentHint = activeHints[hintIndex % activeHints.length] || DEFAULT_HINTS[0]!

  const handleTapCharacter = (speaker: 'necrion' | 'guardian') => {
    setIsAnimating(true)
    setSpeakerName(speaker)
    setHintIndex(prev => pickRandomIndex(activeHints.length, prev % activeHints.length))
    
    // Immediately hide speech bulb during transition so it never floats
    setShowSpeech(false)

    // Trigger smooth slide out right animation on click
    setIsExitingRight(true)

    // After 450ms slide out exit, randomize layout and slowly slide back in from right
    setTimeout(() => {
      randomizeLayout()
      setIsExitingRight(false)
      setIsAnimating(false)

      // ONLY show speech bulb after the slide-in transition finishes (750ms later)
      setTimeout(() => {
        setShowSpeech(true)
      }, 750)
    }, 450)
  }

  const [partnerAffection, setPartnerAffection] = useState<number>(50);

  useEffect(() => {
    const loadAffection = async () => {
      try {
        const gPref = (await getUserPreference('habit_guardian_state')) as any;
        if (gPref && typeof gPref.affection === 'number') {
          setPartnerAffection(gPref.affection);
        }
      } catch {}
    };
    loadAffection();
    window.addEventListener('pet-affection-update', loadAffection);
    return () => window.removeEventListener('pet-affection-update', loadAffection);
  }, []);

  const handleOverlayFeedTreat = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const gPref = (await getUserPreference('habit_guardian_state')) as any;
      const current = typeof gPref?.affection === 'number' ? gPref.affection : partnerAffection;
      if (current >= 100) {
        toast({ title: "❤️ Max affection reached", description: "Companion is already at 100% affection and completely full!" });
        return;
      }
      const updatedAffection = Math.min(100, current + 5);
      const updated = {
        ...(gPref || {}),
        selectedId: guardianId,
        affection: updatedAffection,
        experience: (gPref?.experience || 0) + 25,
      };
      await setUserPreference('habit_guardian_state', updated);
      setPartnerAffection(updatedAffection);
      playSFX('petFeed');
      const treatToasts = [
        `Increased affection to ${updatedAffection}% (+5% boost)! Passive yields boosted.`,
        `Yummy treat! Affection reached ${updatedAffection}%. Your companion sparkles with energy.`,
        `Crisp orchard snack enjoyed! Affection is now ${updatedAffection}%.`,
        `Companion happily ate the treat! Affection is now ${updatedAffection}%.`,
        `Delightful botanical treat! Affection rose to ${updatedAffection}%.`
      ];
      toast({
        title: "🍎 Fed companion",
        description: treatToasts[Math.floor(Math.random() * treatToasts.length)]!,
      });
      window.dispatchEvent(new CustomEvent('pet-affection-update', { detail: { petId: guardianId, affection: updatedAffection } }));
      window.dispatchEvent(new Event('character-stats-update'));
    } catch {
      window.location.href = '/kingdom';
    }
  };

  if (isUnpackOpen) return null

  // Hide completely if both toggled off or on auth pages
  if ((!showNecrion && !showGuardian) || pathname?.startsWith('/sign-in') || pathname?.startsWith('/sign-up') || pathname === '/login') {
    return null
  }

  return (
    <div className="fixed bottom-[calc(76px+env(safe-area-inset-bottom,0px))] right-3 md:bottom-0 md:right-6 z-50 flex flex-col items-end pointer-events-none transition-all duration-300">
      {/* Speech Bulb Popup (Only appears AFTER slide-in animation completes) */}
      <AnimatePresence>
        {showSpeech && !isExitingRight && currentHint && showHintsSetting && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={() => handleTapCharacter(speakerName)}
            className="mb-2 bg-white text-zinc-950 border-2 border-zinc-200 p-3 rounded-2xl pointer-events-auto cursor-pointer max-w-[200px] sm:max-w-[240px] relative group"
          >
            <div className="flex items-start justify-between gap-1.5">
              <div className="min-w-0 space-y-1.5">
                <p className="text-[11px] font-medium text-zinc-900 leading-snug">
                  {currentHint.text}
                </p>
                {currentHint.href && currentHint.ctaLabel && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowSpeech(false)
                      if (currentHint.href) router.push(currentHint.href)
                    }}
                    style={{ backgroundColor: '#1c1917', color: '#fef3c7', borderColor: '#b45309' }}
                    className="inline-flex items-center gap-1.5 text-[10px] font-sans font-bold px-2.5 py-1 rounded-full border shadow-sm hover:opacity-90 transition-opacity [text-shadow:none] !drop-shadow-none"
                  >
                    <span style={{ color: '#fef3c7' }}>{currentHint.ctaLabel}</span>
                    <ArrowRight className="w-3 h-3" style={{ color: '#fbbf24' }} />
                  </button>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowSpeech(false)
                }}
                className="text-zinc-500 hover:text-zinc-800 p-0.5 rounded shrink-0"
                aria-label="Dismiss speech bulb"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Treat Feeding & Affection Quick Action */}
            <div className="mt-2 pt-1.5 border-t border-zinc-200 flex items-center justify-between gap-2">
              <div
                style={{ color: '#78350f' }}
                className="text-[10px] font-bold flex items-center gap-1 font-serif [text-shadow:none] !drop-shadow-none [filter:none]"
              >
                <Heart className="w-3 h-3 text-rose-600 fill-rose-600 shrink-0" />
                <span style={{ color: '#78350f' }}>
                  {partnerAffection >= 100 ? "100% Max affection" : `Affection (${partnerAffection}%)`}
                </span>
              </div>
              <button
                type="button"
                onClick={handleOverlayFeedTreat}
                disabled={partnerAffection >= 100}
                style={
                  partnerAffection >= 100
                    ? { backgroundColor: '#e4e4e7', color: '#3f3f46' }
                    : undefined
                }
                className={cn(
                  "text-[9px] font-bold font-mono px-2.5 py-0.5 rounded-full shadow-sm [text-shadow:none] !drop-shadow-none transition-colors",
                  partnerAffection >= 100
                    ? "cursor-not-allowed"
                    : "btn-rpg-emerald text-[#fef9c3] hover:text-white border-0"
                )}
              >
                {partnerAffection >= 100 ? "Fully fed" : "Feed treat (+5%)"}
              </button>
            </div>

            {/* Classic White Speech Tail */}
            <div className="absolute -bottom-2 right-6 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-white"></div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Characters Standing Side-by-Side with Slow Entry from Right & Exit Right on Click */}
      <motion.div
        initial={{ x: 120, opacity: 0 }}
        animate={{ 
          x: isExitingRight ? 180 : 0, 
          opacity: isExitingRight ? 0 : 1 
        }}
        transition={{ 
          duration: isExitingRight ? 0.45 : 0.75, 
          ease: isExitingRight ? [0.4, 0, 1, 1] : [0.16, 1, 0.3, 1] 
        }}
        className={`flex items-end ${layoutState.gapClass} pointer-events-auto`}
      >
        {/* 1. Necrion (Realm Mentor Companion) */}
        {showNecrion && (layoutState.visibleNecrion || (!layoutState.visibleGuardian && !showGuardian)) && (
          <div
            onClick={() => handleTapCharacter('necrion')}
            style={{
              transform: `translateY(${layoutState.necrionY}px) scaleX(${layoutState.necrionScaleX})`
            }}
            className={`relative group cursor-pointer transition-all duration-300 ${
              isAnimating && speakerName === 'necrion' ? 'scale-115 -translate-y-1' : 'hover:scale-105 active:scale-95'
            }`}
            title="Necrion (Realm Companion)"
          >
            <div className="relative w-12 h-16 sm:w-16 sm:h-22 drop-shadow-[0_6px_10px_rgba(0,0,0,0.8)]">
              <Image
                src="/images/creatures/Necrion.webp"
                alt="Necrion Companion"
                fill
                className="object-contain animate-float"
                unoptimized
              />
            </div>
          </div>
        )}

        {/* 2. Guardian / Companion Pet */}
        {showGuardian && activeGuardian && (layoutState.visibleGuardian || (!layoutState.visibleNecrion && !showNecrion)) && (
          <div
            onClick={() => handleTapCharacter('guardian')}
            style={{
              transform: `translateY(${layoutState.guardianY}px) scaleX(${layoutState.guardianScaleX})`
            }}
            className={`relative group cursor-pointer transition-all duration-300 ${
              isAnimating && speakerName === 'guardian' ? 'scale-115 -translate-y-1' : 'hover:scale-105 active:scale-95'
            }`}
            title={`${activeGuardian.name} (Active Guardian)`}
          >
            <div className="relative w-11 h-14 sm:w-14 sm:h-18 drop-shadow-[0_6px_10px_rgba(0,0,0,0.8)]">
              <Image
                src={activeGuardian.image}
                alt={activeGuardian.name}
                fill
                className="object-contain animate-pulse"
                unoptimized
              />
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
