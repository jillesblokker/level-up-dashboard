"use client"

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { X, Sparkles, Check, Compass, KeyRound, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createPortal } from 'react-dom'
import {
  STARTER_HABIT_PACKS,
  ALL_STARTER_HABITS,
  createStarterHabits,
} from '@/lib/starter-habit-packs'
import { triggerFestivalBurst } from '@/lib/festival-celebration'

interface OnboardingModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
  onSkip?: () => void
}

export type OnboardingStep = {
  id: string
  title: string
  subtitle: string
}

const TOTAL_STEPS = 3

export function OnboardingModal({ isOpen, onClose, onComplete, onSkip }: OnboardingModalProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isMounted, setIsMounted] = useState(false)
  const [selectedHabitIds, setSelectedHabitIds] = useState<string[]>([
    'starter-water',
    'starter-bed',
    'starter-walk',
  ])
  const [isSavingHabits, setIsSavingHabits] = useState(false)
  const [createdCount, setCreatedCount] = useState(0)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isMounted || !isOpen) return null

  const toggleHabit = (id: string) => {
    setSelectedHabitIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleNextFromHabits = async () => {
    if (selectedHabitIds.length > 0 && createdCount === 0) {
      setIsSavingHabits(true)
      const chosen = ALL_STARTER_HABITS.filter((h) => selectedHabitIds.includes(h.id))
      const res = await createStarterHabits(chosen)
      setCreatedCount(res.created)
      setIsSavingHabits(false)
      if (res.created > 0) {
        triggerFestivalBurst('small')
      }
    }
    setCurrentStep(2)
  }

  const handleFinish = () => {
    triggerFestivalBurst('grand')
    onComplete()
  }

  const modalContent = (
    <div
      data-modal-container="onboarding-standalone"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4"
    >
      <div className="relative w-full max-w-xl flex flex-col max-h-[90dvh]">
        <Card className="relative w-full overflow-hidden flex flex-col bg-[#120e0b] border border-amber-500/45 shadow-2xl text-zinc-100 rounded-2xl max-h-[90dvh]">
          {/* Compact Header */}
          <div className="flex-none flex items-center justify-between gap-3 px-5 py-4 border-b border-amber-900/35 bg-zinc-950/70">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 bg-amber-500/15 border border-amber-500/40 rounded-lg flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4 text-amber-400" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-amber-200 font-serif truncate">
                  {currentStep === 0 && 'Welcome to Thrivehaven'}
                  {currentStep === 1 && 'Pick your starter habits'}
                  {currentStep === 2 && 'Your first key is forged'}
                </h2>
                <p className="text-zinc-400 text-xs truncate">
                  Step {currentStep + 1} of {TOTAL_STEPS}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onSkip || onClose}
              className="text-zinc-400 hover:text-white shrink-0 h-8 w-8 p-0"
              aria-label="Close onboarding"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
            {currentStep === 0 && (
              <div className="space-y-4 text-center py-2">
                <div className="relative w-44 h-44 mx-auto rounded-2xl overflow-hidden border-2 border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                  <Image
                    src="/images/chronicles/chronicle_image_1.webp"
                    alt="Castle Valoreth throne hall"
                    fill
                    sizes="176px"
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h3 className="text-xl font-serif font-bold text-amber-100">
                    Grow with persistency
                  </h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Thrivehaven was not conquered by armies. It simply lost its keys. Every small real-world habit you check off sparks golden Ether, restores Castle Valoreth, and levels up your hero.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800">
                    <span className="text-amber-300 font-bold block">5 habits / day</span>
                    <span className="text-zinc-400 text-[11px]">Lights the hearth</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800">
                    <span className="text-emerald-300 font-bold block">Real strengths</span>
                    <span className="text-zinc-400 text-[11px]">0-100 mastery tiers</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800">
                    <span className="text-cyan-300 font-bold block">Zero guilt</span>
                    <span className="text-zinc-400 text-[11px]">Honest rest days</span>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-zinc-300">
                  Tap 3 to 5 easy habits to start with (you can edit or add your own anytime).
                </p>

                <div className="space-y-3">
                  {STARTER_HABIT_PACKS.map((pack) => (
                    <div
                      key={pack.id}
                      className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-xs font-serif font-bold text-amber-200">
                        <span>{pack.emoji}</span>
                        <span>{pack.title}</span>
                        <span className="text-[11px] font-sans font-normal text-zinc-500">
                          {pack.subtitle}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {pack.habits.map((h) => {
                          const active = selectedHabitIds.includes(h.id)
                          return (
                            <button
                              key={h.id}
                              type="button"
                              onClick={() => toggleHabit(h.id)}
                              className={cn(
                                'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all',
                                active
                                  ? 'bg-amber-500/20 border-amber-400 text-amber-100 font-medium'
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                              )}
                            >
                              <span>{h.icon}</span>
                              <span>{h.name}</span>
                              {active && <Check className="w-3.5 h-3.5 text-amber-300" />}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4 text-center py-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-950/70 border-2 border-emerald-400/50 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.25)]">
                  <Sparkles className="w-8 h-8 text-emerald-300" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-xl font-serif font-bold text-amber-100">
                    {createdCount > 0
                      ? `${createdCount} starter habits added!`
                      : 'Castle Valoreth awaits'}
                  </h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Check off your first habit on the Daily hub to earn gold and Ether, then tap any lantern orb to explore your Kingdom, Hero strengths, and Tales.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-amber-500/25 text-xs text-amber-200/90 max-w-sm mx-auto flex items-center justify-center gap-2">
                  <Compass className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Daily sweet spot: 5 habits = Great momentum</span>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex-none flex items-center justify-between gap-3 px-5 py-3.5 border-t border-amber-900/35 bg-zinc-950/90">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: TOTAL_STEPS }).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    index === currentStep ? 'bg-amber-400 w-5' : 'bg-zinc-700 w-1.5'
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                  className="text-zinc-400 hover:text-white"
                >
                  Back
                </Button>
              )}

              {currentStep === 0 && (
                <Button
                  size="sm"
                  onClick={() => setCurrentStep(1)}
                  className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-serif font-bold px-4"
                >
                  Pick starter habits
                </Button>
              )}

              {currentStep === 1 && (
                <Button
                  size="sm"
                  disabled={isSavingHabits}
                  onClick={handleNextFromHabits}
                  className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-serif font-bold px-4"
                >
                  {isSavingHabits ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Adding habits...
                    </>
                  ) : selectedHabitIds.length > 0 ? (
                    `Add ${selectedHabitIds.length} habits`
                  ) : (
                    'Skip for now'
                  )}
                </Button>
              )}

              {currentStep === 2 && (
                <Button
                  size="sm"
                  onClick={handleFinish}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-bold px-5"
                >
                  Enter Thrivehaven
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )

  if (typeof window !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body)
  }

  return modalContent
}
