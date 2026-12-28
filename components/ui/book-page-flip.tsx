'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { hapticLight } from '@/lib/haptics';
import { playSFX } from '@/lib/sound-manager';

interface BookSpreadShellProps {
  /** Changes whenever the user turns to a new page/spread/chapter */
  flipKey: string;
  /** 1 = turning forward (right leaf folds to left), -1 = turning backward (left leaf folds to right) */
  direction: 1 | -1;
  /** Left page content on desktop >= md */
  leftPage: React.ReactNode;
  /** Right page content on desktop >= md */
  rightPage: React.ReactNode;
  /** Optional single-page content for mobile < md (defaults to leftPage) */
  mobilePage?: React.ReactNode;
  /** Optional footer rendered below the spread */
  footer?: React.ReactNode;
  /** Optional corner click handlers for tactile dog-ear page turning on desktop */
  onFlipPrev?: () => void;
  onFlipNext?: () => void;
  canFlipPrev?: boolean;
  canFlipNext?: boolean;
  /** Optional touch handlers for mobile swipe */
  onTouchStart?: (e: React.TouchEvent) => void;
  onTouchEnd?: (e: React.TouchEvent) => void;
  className?: string;
}

interface ActiveFlip {
  id: number;
  direction: 1 | -1;
  prevLeft: React.ReactNode;
  prevRight: React.ReactNode;
  prevMobile: React.ReactNode;
  nextLeft: React.ReactNode;
  nextRight: React.ReactNode;
  nextMobile: React.ReactNode;
}

const FLIP_DURATION_S = 1.05;
const FLIP_EASE: [number, number, number, number] = [0.42, 0.0, 0.28, 1.0];

export function BookSpreadShell({
  flipKey,
  direction,
  leftPage,
  rightPage,
  mobilePage,
  footer,
  onFlipPrev,
  onFlipNext,
  canFlipPrev = false,
  canFlipNext = false,
  onTouchStart,
  onTouchEnd,
  className,
}: BookSpreadShellProps) {
  const resolvedMobilePage = mobilePage ?? leftPage;
  const prevStateRef = useRef<{
    flipKey: string;
    leftPage: React.ReactNode;
    rightPage: React.ReactNode;
    mobilePage: React.ReactNode;
  }>({ flipKey, leftPage, rightPage, mobilePage: resolvedMobilePage });

  const latestPropsRef = useRef({
    direction,
    leftPage,
    rightPage,
    mobilePage: resolvedMobilePage,
  });
  latestPropsRef.current = {
    direction,
    leftPage,
    rightPage,
    mobilePage: resolvedMobilePage,
  };

  const flipCounterRef = useRef(0);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeFlip, setActiveFlip] = useState<ActiveFlip | null>(null);

  useEffect(() => {
    const prev = prevStateRef.current;
    const latest = latestPropsRef.current;

    if (prev.flipKey !== flipKey) {
      hapticLight();
      playSFX('hover');
      if (flipTimerRef.current) {
        clearTimeout(flipTimerRef.current);
      }
      flipCounterRef.current += 1;
      const flipId = flipCounterRef.current;
      setActiveFlip({
        id: flipId,
        direction: latest.direction,
        prevLeft: prev.leftPage,
        prevRight: prev.rightPage,
        prevMobile: prev.mobilePage,
        nextLeft: latest.leftPage,
        nextRight: latest.rightPage,
        nextMobile: latest.mobilePage,
      });

      flipTimerRef.current = setTimeout(() => {
        setActiveFlip((curr) => (curr && curr.id === flipId ? null : curr));
        flipTimerRef.current = null;
      }, Math.round(FLIP_DURATION_S * 1000) + 60);
    }

    prevStateRef.current = {
      flipKey,
      leftPage: latest.leftPage,
      rightPage: latest.rightPage,
      mobilePage: latest.mobilePage,
    };
  }, [flipKey]);

  // Keep prevStateRef synced on non-flip renders (e.g. clicking Thrivehaven Records arrows)
  useEffect(() => {
    if (!activeFlip) {
      prevStateRef.current = {
        flipKey,
        leftPage,
        rightPage,
        mobilePage: resolvedMobilePage,
      };
    }
  });

  // Clean up timer only on unmount
  useEffect(() => {
    return () => {
      if (flipTimerRef.current) {
        clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  // Desktop stationary pages:
  // Forward (1): old left stays put; new right is already revealed underneath on the right.
  // Backward (-1): old right stays put; new left is already revealed underneath on the left.
  const desktopBaseLeft = activeFlip
    ? activeFlip.direction === 1
      ? activeFlip.prevLeft
      : activeFlip.nextLeft
    : leftPage;

  const desktopBaseRight = activeFlip
    ? activeFlip.direction === 1
      ? activeFlip.nextRight
      : activeFlip.prevRight
    : rightPage;

  // Mobile stationary page underneath the peeling leaf:
  // Forward (1): new page is revealed underneath as old page peels away leftwards.
  // Backward (-1): old page sits underneath as new page folds back in from the left.
  const mobileBasePage = activeFlip
    ? activeFlip.direction === 1
      ? activeFlip.nextMobile
      : activeFlip.prevMobile
    : resolvedMobilePage;

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className={cn(
        'relative bg-gradient-to-br from-[#fdfbf7] via-[#f7f0e3] to-[#ebdcb9] text-[#1c140d] rounded-2xl shadow-[inset_0_0_24px_rgba(92,59,20,0.22),0_10px_28px_rgba(0,0,0,0.35)] border-2 border-[#b58b4c]/45 w-full flex-1 flex flex-col justify-between parchment-container overflow-hidden touch-pan-y',
        className
      )}
    >
      {/* Subtle aged inner page border */}
      <div className="absolute inset-2.5 pointer-events-none border border-[#b58b4c]/25 rounded-xl z-10" />

      {/* Realistic Center Book Spine Crease (Desktop >= md only) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-14 z-20"
        style={{
          background:
            'linear-gradient(90deg, rgba(92,59,20,0) 0%, rgba(92,59,20,0.12) 38%, rgba(56,33,10,0.32) 50%, rgba(92,59,20,0.12) 62%, rgba(92,59,20,0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-y-3 left-1/2 -translate-x-1/2 w-px bg-[#6b4423]/40 z-20"
      />

      {/* Interactive Dog-Ear Corner Triggers on Desktop (just like react-pageflip) */}
      {canFlipPrev && onFlipPrev && (
        <button
          type="button"
          onClick={onFlipPrev}
          aria-label="Turn to previous page"
          className="hidden md:block group/corner absolute bottom-0 left-0 w-12 h-12 z-30 cursor-pointer focus:outline-none"
        >
          <span
            className="block w-full h-full transition-all duration-200 opacity-0 group-hover/corner:opacity-100"
            style={{
              background:
                'linear-gradient(45deg, rgba(181,139,76,0.45) 0%, rgba(247,240,227,0.92) 48%, rgba(92,59,20,0.18) 52%, transparent 56%)',
            }}
          />
        </button>
      )}
      {canFlipNext && onFlipNext && (
        <button
          type="button"
          onClick={onFlipNext}
          aria-label="Turn to next page"
          className="hidden md:block group/corner absolute bottom-0 right-0 w-12 h-12 z-30 cursor-pointer focus:outline-none"
        >
          <span
            className="block w-full h-full transition-all duration-200 opacity-0 group-hover/corner:opacity-100"
            style={{
              background:
                'linear-gradient(315deg, rgba(181,139,76,0.45) 0%, rgba(247,240,227,0.92) 48%, rgba(92,59,20,0.18) 52%, transparent 56%)',
            }}
          />
        </button>
      )}

      {/* Main Open Book Spread Area (only apply 3D perspective while flipping so inner buttons keep clean hit-testing) */}
      <div
        className="relative flex-1 grid grid-cols-1 md:grid-cols-2"
        style={activeFlip ? { perspective: '2200px' } : undefined}
      >
        {/* Mobile Single Page (< md) */}
        <div className="relative z-10 flex md:hidden flex-col justify-between min-w-0">
          {mobileBasePage}
        </div>

        {/* Desktop Stationary Left Page (>= md) */}
        <div className="relative z-10 hidden md:flex flex-col justify-between min-w-0">
          {desktopBaseLeft}
        </div>

        {/* Desktop Stationary Right Page (>= md) */}
        <div className="relative z-10 hidden md:flex flex-col justify-between min-w-0">
          {desktopBaseRight}
        </div>

        {/* DESKTOP 3D DOUBLE-SIDED TURNING LEAF AROUND THE CENTER SPINE */}
        {activeFlip && (
          <div
            key={`desktop-leaf-${activeFlip.id}`}
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute inset-0 z-30"
            style={{ perspective: '2200px', transformStyle: 'preserve-3d' }}
          >
            {/* Dynamic cast shadow sweeping underneath the turning leaf */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.42, 0] }}
              transition={{ duration: FLIP_DURATION_S, times: [0, 0.5, 1], ease: 'easeInOut' }}
              className={cn(
                'absolute inset-y-0 w-1/2',
                activeFlip.direction === 1 ? 'right-0' : 'left-0'
              )}
              style={{
                background:
                  activeFlip.direction === 1
                    ? 'linear-gradient(90deg, rgba(46,27,9,0.45) 0%, rgba(46,27,9,0.10) 48%, transparent 100%)'
                    : 'linear-gradient(270deg, rgba(46,27,9,0.45) 0%, rgba(46,27,9,0.10) 48%, transparent 100%)',
              }}
            />

            {/* The physical paper leaf folding 0deg -> -180deg (next) or 0deg -> +180deg (prev) */}
            <motion.div
              initial={{ rotateY: 0 }}
              animate={{ rotateY: activeFlip.direction === 1 ? -180 : 180 }}
              transition={{ duration: FLIP_DURATION_S, ease: FLIP_EASE }}
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: activeFlip.direction === 1 ? '0% 50%' : '100% 50%',
                willChange: 'transform',
              }}
              className={cn(
                'absolute inset-y-0 w-1/2',
                activeFlip.direction === 1 ? 'left-1/2' : 'left-0'
              )}
            >
              {/* Front Face of turning leaf (departing page) */}
              <div
                style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                className="absolute inset-0 bg-gradient-to-br from-[#fdfbf7] via-[#f7f0e3] to-[#ebdcb9] overflow-hidden shadow-[0_12px_32px_rgba(45,26,8,0.32)]"
              >
                {activeFlip.direction === 1 ? activeFlip.prevRight : activeFlip.prevLeft}
                {/* Moving paper-curl specular sheen */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.48, 0.12] }}
                  transition={{ duration: FLIP_DURATION_S * 0.55, ease: 'easeInOut' }}
                  className="absolute inset-0"
                  style={{
                    background:
                      activeFlip.direction === 1
                        ? 'linear-gradient(90deg, rgba(92,59,20,0.24) 0%, rgba(255,252,244,0.38) 38%, rgba(92,59,20,0.14) 100%)'
                        : 'linear-gradient(270deg, rgba(92,59,20,0.24) 0%, rgba(255,252,244,0.38) 38%, rgba(92,59,20,0.14) 100%)',
                  }}
                />
              </div>

              {/* Back Face of turning leaf (arriving opposite page, rotated 180deg so it lands right-side-up) */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
                className="absolute inset-0 bg-gradient-to-br from-[#fdfbf7] via-[#f7f0e3] to-[#ebdcb9] overflow-hidden shadow-[0_12px_32px_rgba(45,26,8,0.32)]"
              >
                {activeFlip.direction === 1 ? activeFlip.nextLeft : activeFlip.nextRight}
                <motion.div
                  initial={{ opacity: 0.42 }}
                  animate={{ opacity: [0.42, 0.2, 0] }}
                  transition={{ duration: FLIP_DURATION_S, ease: 'easeOut' }}
                  className="absolute inset-0"
                  style={{
                    background:
                      activeFlip.direction === 1
                        ? 'linear-gradient(270deg, rgba(92,59,20,0.25) 0%, rgba(255,252,244,0.22) 40%, transparent 100%)'
                        : 'linear-gradient(90deg, rgba(92,59,20,0.25) 0%, rgba(255,252,244,0.22) 40%, transparent 100%)',
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}

        {/* MOBILE SINGLE-PAGE LEFT-HINGED LEAF PEEL (< md) */}
        {activeFlip && (
          <div
            key={`mobile-leaf-${activeFlip.id}`}
            aria-hidden="true"
            className="md:hidden pointer-events-none absolute inset-0 z-30 overflow-hidden"
            style={{ perspective: '1600px' }}
          >
            <motion.div
              initial={{
                rotateY: activeFlip.direction === 1 ? 0 : -110,
                opacity: activeFlip.direction === 1 ? 1 : 0.65,
              }}
              animate={{
                rotateY: activeFlip.direction === 1 ? -115 : 0,
                opacity: activeFlip.direction === 1 ? 0.12 : 1,
              }}
              transition={{ duration: FLIP_DURATION_S * 0.9, ease: FLIP_EASE }}
              style={{
                transformOrigin: '0% 50%',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                willChange: 'transform',
              }}
              className="absolute inset-0 bg-gradient-to-br from-[#fdfbf7] via-[#f7f0e3] to-[#ebdcb9] shadow-[12px_0_28px_rgba(45,26,8,0.35)] overflow-hidden"
            >
              {activeFlip.direction === 1 ? activeFlip.prevMobile : activeFlip.nextMobile}
            </motion.div>
          </div>
        )}
      </div>

      {/* Footer rendered cleanly beneath the spread */}
      {footer}
    </div>
  );
}
