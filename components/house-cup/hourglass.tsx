'use client';

import React, { useState, useEffect, useRef } from 'react';
import { calculateFillCurve, HOUSE_CUP_VIRTUES } from '@/lib/house-cup-utils';
import { cn } from '@/lib/utils';
import {
  Swords,
  BookOpen,
  Crown,
  Castle,
  Hammer,
  Heart,
  Leaf,
  Compass,
  Shield,
} from 'lucide-react';

export interface HourglassProps {
  categoryId: string;
  categoryName: string;
  emoji?: string;
  color: string;
  points: number;
  seenPoints?: number;
  staggerDelayMs?: number;
  variant?: 'large' | 'compact';
  isCircleLeader?: boolean;
  isWeeklySpotlight?: boolean;
  onClick?: () => void;
  className?: string;
}

function VirtueCrestIcon({ categoryId, className }: { categoryId: string; className?: string }) {
  switch (categoryId) {
    case 'might':
      return <Swords className={className} />;
    case 'knowledge':
      return <BookOpen className={className} />;
    case 'honor':
      return <Crown className={className} />;
    case 'castle':
      return <Castle className={className} />;
    case 'craft':
      return <Hammer className={className} />;
    case 'vitality':
      return <Heart className={className} />;
    case 'wellness':
      return <Leaf className={className} />;
    case 'exploration':
      return <Compass className={className} />;
    case 'conquest':
      return <Shield className={className} />;
    default:
      return <Crown className={className} />;
  }
}

export function Hourglass({
  categoryId,
  categoryName,
  color,
  points,
  seenPoints,
  staggerDelayMs = 0,
  variant = 'large',
  isCircleLeader = false,
  isWeeklySpotlight = false,
  onClick,
  className,
}: HourglassProps) {
  const [animatedPoints, setAnimatedPoints] = useState<number>(0);
  const [isPouring, setIsPouring] = useState<boolean>(false);
  const [showDeltaBadge, setShowDeltaBadge] = useState<boolean>(false);
  const rafRef = useRef<number | null>(null);

  const stained = HOUSE_CUP_VIRTUES[categoryId] || {
    id: categoryId,
    name: categoryName,
    stainedMain: color,
    stainedDark: '#1c1917',
    stainedGlint: '#f5d08a',
    shieldBg: '#1c1917',
    shieldBorder: '#78716c',
  };

  // Every-visit pour animation: starts at 0 on mount and pours smoothly up to `points`
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const deltaVal = seenPoints !== undefined ? points - seenPoints : 0;

    if (prefersReducedMotion || points <= 0) {
      setAnimatedPoints(points);
      setIsPouring(false);
      setShowDeltaBadge(deltaVal > 0);
      return undefined;
    }

    setAnimatedPoints(0);
    setShowDeltaBadge(false);

    const startTimer = setTimeout(() => {
      setIsPouring(true);
      const durationMs = 1150;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        // Smooth cubic ease-out pour curve
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedPoints(Math.round(points * eased));

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          setAnimatedPoints(points);
          setIsPouring(false);
          if (deltaVal > 0) {
            setShowDeltaBadge(true);
          }
        }
      };

      rafRef.current = requestAnimationFrame(step);
    }, staggerDelayMs);

    return () => {
      clearTimeout(startTimer);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [points, seenPoints, staggerDelayMs]);

  const fillRatio = calculateFillCurve(animatedPoints); // 0 to 1
  const isOverflow = animatedPoints >= 50000;
  const delta = seenPoints !== undefined ? points - seenPoints : 0;

  // Bottom chamber spans Y=52 (neck) to Y=88 (bottom base) -> 36px height
  const bottomChamberHeight = 36;
  const fillY = 88 - fillRatio * bottomChamberHeight;
  const moundPeakY = Math.max(54, fillY - (fillRatio > 0.04 ? 3.5 : 0));

  // Top chamber spans Y=12 (cap) to Y=48 (neck) -> drains inversely while pouring
  const topRemainingRatio = isPouring
    ? Math.max(0.08, 1 - fillRatio * 0.85)
    : Math.max(0.05, (1 - fillRatio) * 0.45);
  const topChamberHeight = 34;
  const topFillY = 48 - topRemainingRatio * topChamberHeight;

  // Milestone notch Y positions inside the bottom bulb (Bronze 1k, Silver 5k, Gold 15k)
  const notchYs = [
    88 - calculateFillCurve(1000) * bottomChamberHeight,
    88 - calculateFillCurve(5000) * bottomChamberHeight,
    88 - calculateFillCurve(15000) * bottomChamberHeight,
  ];

  const uniqueId = `${categoryId}-${variant}`;
  const formattedPoints =
    animatedPoints >= 1000
      ? `${(animatedPoints / 1000).toFixed(1)}k`
      : `${animatedPoints}`;

  const isCompact = variant === 'compact';

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${categoryName}: ${points.toLocaleString()} pts`}
      className={cn(
        'group relative flex flex-col items-center justify-between w-full text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 rounded-xl transition-all duration-200',
        isCompact
          ? 'px-1.5 pt-2 pb-2 bg-gradient-to-b from-[#171411] via-[#12100e] to-[#0d0b0a] border border-stone-700/60 hover:border-amber-500/60 shadow-inner'
          : 'px-2.5 pt-3 pb-3 bg-gradient-to-b from-[#1b1714] via-[#13110f] to-[#0e0c0b] border border-stone-700/70 hover:border-amber-500/60 shadow-[inset_0_2px_14px_rgba(0,0,0,0.75)] hover:-translate-y-0.5',
        isWeeklySpotlight && 'border-amber-500/60 shadow-[0_0_20px_rgba(217,119,6,0.16)]',
        className
      )}
    >
      {/* Subtle carved alcove inner arch shadow */}
      <div
        className="pointer-events-none absolute inset-x-1.5 top-1.5 h-10 rounded-t-full opacity-40"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${stained.stainedMain}55, transparent 72%)`,
        }}
      />

      {/* Circle leader crown */}
      {isCircleLeader && (
        <span
          aria-label="Leading in your circle"
          title="Leading in your circle"
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-5 h-5 rounded-full bg-amber-600 border border-stone-950 text-stone-950 shadow-md"
        >
          <Crown className="w-3 h-3 stroke-[2.5]" />
        </span>
      )}

      {/* Fixed +delta badge when new points arrived since last visit */}
      {showDeltaBadge && delta > 0 && (
        <span className="absolute -top-2 -right-1 z-20 bg-amber-600 text-stone-950 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full border border-amber-300/60 shadow-md animate-in fade-in zoom-in-75 duration-300">
          +{delta}
        </span>
      )}

      {/* Carved Hourglass Alcove SVG */}
      <div
        className={cn(
          'relative flex items-center justify-center z-10',
          isCompact ? 'w-12 h-20' : 'w-16 h-32'
        )}
      >
        {/* Warm stained-glass backlight behind bulb */}
        <div
          className="pointer-events-none absolute inset-2 rounded-full blur-md transition-opacity duration-700"
          style={{
            backgroundColor: stained.stainedMain,
            opacity: fillRatio > 0 ? 0.14 + fillRatio * 0.24 : 0.06,
          }}
        />

        <svg
          viewBox="0 0 60 100"
          className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.85)]"
        >
          <defs>
            {/* Antique Brass Metal Gradient */}
            <linearGradient id={`brass-${uniqueId}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4a3110" />
              <stop offset="28%" stopColor="#b5832b" />
              <stop offset="52%" stopColor="#e6c16c" />
              <stop offset="76%" stopColor="#8f621c" />
              <stop offset="100%" stopColor="#382208" />
            </linearGradient>

            {/* Dark Stained-Glass Sand/Gem Gradient */}
            <linearGradient id={`stained-${uniqueId}`} x1="0" y1="1" x2="0.2" y2="0">
              <stop offset="0%" stopColor={stained.stainedDark} />
              <stop offset="55%" stopColor={stained.stainedMain} />
              <stop offset="92%" stopColor={stained.stainedGlint} stopOpacity="0.9" />
              <stop offset="100%" stopColor="#f5e6c8" stopOpacity="0.45" />
            </linearGradient>

            {/* Stained Glass Ambient Tint inside empty glass */}
            <linearGradient id={`glass-${uniqueId}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={stained.stainedMain} stopOpacity="0.16" />
              <stop offset="50%" stopColor="#0c0a09" stopOpacity="0.25" />
              <stop offset="100%" stopColor={stained.stainedDark} stopOpacity="0.28" />
            </linearGradient>

            {/* Top Bulb Clip */}
            <clipPath id={`topClip-${uniqueId}`}>
              <path d="M 15 12 Q 15 37 30 48 Q 45 37 45 12 Z" />
            </clipPath>

            {/* Bottom Bulb Clip */}
            <clipPath id={`botClip-${uniqueId}`}>
              <path d="M 30 52 Q 15 63 15 84 C 15 89 45 89 45 84 Q 45 63 30 52 Z" />
            </clipPath>
          </defs>

          {/* Sculpted Brass Side Pillars */}
          <rect x="10" y="10" width="2.5" height="80" rx="1" fill={`url(#brass-${uniqueId})`} />
          <rect x="47.5" y="10" width="2.5" height="80" rx="1" fill={`url(#brass-${uniqueId})`} />

          {/* Ornate Top & Bottom Brass Caps */}
          <rect x="7" y="5" width="46" height="5.5" rx="2" fill={`url(#brass-${uniqueId})`} stroke="#2b1b07" strokeWidth="0.6" />
          <rect x="12" y="10.5" width="36" height="2" rx="0.8" fill={`url(#brass-${uniqueId})`} />
          <rect x="12" y="87.5" width="36" height="2" rx="0.8" fill={`url(#brass-${uniqueId})`} />
          <rect x="7" y="89.5" width="46" height="5.5" rx="2" fill={`url(#brass-${uniqueId})`} stroke="#2b1b07" strokeWidth="0.6" />

          {/* Top Stained Glass Chamber */}
          <path
            d="M 15 12 Q 15 37 30 48 Q 45 37 45 12 Z"
            fill={`url(#glass-${uniqueId})`}
            stroke="rgba(214, 180, 110, 0.32)"
            strokeWidth="1.2"
          />

          {/* Top Bulb Draining Sand/Gems */}
          {points > 0 && (
            <g clipPath={`url(#topClip-${uniqueId})`}>
              <rect
                x="12"
                y={topFillY}
                width="36"
                height={topChamberHeight + 4}
                fill={`url(#stained-${uniqueId})`}
                opacity={isPouring ? 0.85 : 0.45}
              />
            </g>
          )}

          {/* Bottom Stained Glass Chamber */}
          <path
            d="M 30 52 Q 15 63 15 84 C 15 89 45 89 45 84 Q 45 63 30 52 Z"
            fill={`url(#glass-${uniqueId})`}
            stroke="rgba(214, 180, 110, 0.35)"
            strokeWidth="1.2"
          />

          {/* Bottom Chamber Stained-Glass Gem Pile (Curved Mound) */}
          <g clipPath={`url(#botClip-${uniqueId})`}>
            {fillRatio > 0 && (
              <>
                <path
                  d={`M 12 ${fillY} Q 30 ${moundPeakY} 48 ${fillY} L 48 92 L 12 92 Z`}
                  fill={`url(#stained-${uniqueId})`}
                />
                {/* Faceted stained-glass gleam speckles inside the pile */}
                <circle cx="24" cy={Math.min(84, fillY + 7)} r="1.1" fill={stained.stainedGlint} opacity="0.65" />
                <circle cx="35" cy={Math.min(85, fillY + 10)} r="0.9" fill="#f5e6c8" opacity="0.45" />
                <circle cx="29" cy={Math.min(86, fillY + 14)} r="1.2" fill={stained.stainedGlint} opacity="0.5" />
                {isOverflow && (
                  <path
                    d={`M 14 ${fillY} Q 30 ${moundPeakY} 46 ${fillY}`}
                    stroke="#f5e6c8"
                    strokeWidth="1.5"
                    fill="none"
                    className="animate-pulse"
                  />
                )}
              </>
            )}
          </g>

          {/* Etched Brass Tier Notches on Bottom Glass (Bronze / Silver / Gold) */}
          {!isCompact &&
            notchYs.map((ny, i) => (
              <g key={i} opacity="0.45">
                <line x1="16" y1={ny} x2="19.5" y2={ny} stroke="#d6b46e" strokeWidth="0.8" />
                <line x1="40.5" y1={ny} x2="44" y2={ny} stroke="#d6b46e" strokeWidth="0.8" />
              </g>
            ))}

          {/* Active Pouring Stream of Stained-Glass Grains */}
          {isPouring && points > 0 && (
            <g>
              <line
                x1="30"
                y1="50"
                x2="30"
                y2={Math.min(86, moundPeakY + 2)}
                stroke={stained.stainedGlint}
                strokeWidth="1.8"
                strokeDasharray="2.5,2.5"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="10"
                  to="0"
                  dur="0.28s"
                  repeatCount="indefinite"
                />
              </line>
              <circle cx="30" cy={Math.max(53, moundPeakY)} r="1.6" fill={stained.stainedGlint} opacity="0.9" />
            </g>
          )}

          {/* Sculpted Ornate Brass Waist Collar & Finials (Screenshot 1 signature detail) */}
          <line x1="6" y1="50" x2="54" y2="50" stroke={`url(#brass-${uniqueId})`} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="10" cy="50" r="2.2" fill={`url(#brass-${uniqueId})`} stroke="#2b1b07" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="2.2" fill={`url(#brass-${uniqueId})`} stroke="#2b1b07" strokeWidth="0.5" />
          <rect x="24" y="47.5" width="12" height="5" rx="1.5" fill={`url(#brass-${uniqueId})`} stroke="#2b1b07" strokeWidth="0.6" />

          {/* Curved Glass Specular Highlights */}
          <path d="M 19 16 Q 18 28 23 39" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M 19 81 Q 18 69 23 58" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </svg>
      </div>

      {/* Carved Stone Plinth Ledge with Heraldic Shield Crest */}
      <div className="w-full pt-1.5 mt-1 border-t border-stone-700/60 flex flex-col items-center gap-1 z-10">
        <div className="flex items-center justify-center gap-1.5">
          {/* Miniature Medieval Heraldic Shield */}
          <span
            className={cn(
              'inline-flex items-center justify-center rounded-b-lg rounded-t-sm border shadow-inner shrink-0',
              isCompact ? 'w-5 h-5' : 'w-6 h-6'
            )}
            style={{
              backgroundColor: stained.shieldBg,
              borderColor: stained.shieldBorder,
              color: stained.stainedGlint,
            }}
          >
            <VirtueCrestIcon categoryId={categoryId} className={isCompact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          </span>
          <span
            className={cn(
              'font-serif font-semibold text-stone-200 group-hover:text-amber-300 transition-colors truncate',
              isCompact ? 'text-[11px] max-w-[60px]' : 'text-xs'
            )}
          >
            {categoryName}
          </span>
        </div>

        <span
          className={cn(
            'font-mono font-bold text-amber-300/95 bg-stone-950/90 border border-stone-700/70 rounded px-2 py-0.5 shadow-inner',
            isCompact ? 'text-[10px]' : 'text-xs'
          )}
        >
          {formattedPoints} pts
        </span>
      </div>
    </button>
  );
}
