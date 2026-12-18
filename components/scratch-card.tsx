"use client";

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

import Image from 'next/image';

interface ScratchCardProps {
  cardData: {
    id: string;
    number: number;
    rarity: string;
    color: string;
    background: string;
    ink: string;
    price: number;
    variantLabel: string;
    variantIndex: number;
  };
  isRevealed?: boolean;
  onReveal?: (cardId: string) => void;
  isWinner?: boolean;
  isPairMatch?: boolean;
  fullscreen?: boolean;
}

// Exactly 90% threshold: user must scratch away 90% of the foil,
// leaving 10% tolerance for missed edge or corner pixels
const AUTO_CLEAR_THRESHOLD = 0.90;

const calculateScratchedPercentage = (ctx: CanvasRenderingContext2D, width: number, height: number): number => {
  try {
    const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
    const w = Math.floor(width * dpr);
    const h = Math.floor(height * dpr);
    if (w <= 0 || h <= 0) return 0;
    
    // Sample a uniform grid of 24x36 (864 points) across the canvas for instant execution (<0.2ms)
    const sampleStepX = Math.max(2, Math.floor(w / 24));
    const sampleStepY = Math.max(2, Math.floor(h / 36));
    
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    
    let totalSamples = 0;
    let clearedSamples = 0;
    
    for (let y = Math.floor(sampleStepY / 2); y < h; y += sampleStepY) {
      const rowOffset = y * w * 4;
      for (let x = Math.floor(sampleStepX / 2); x < w; x += sampleStepX) {
        const index = rowOffset + x * 4 + 3; // Alpha channel
        if (index < data.length) {
          totalSamples++;
          if (data[index]! < 64) { // Transparent / cleared pixel
            clearedSamples++;
          }
        }
      }
    }
    
    return totalSamples > 0 ? clearedSamples / totalSamples : 0;
  } catch (err) {
    return 0;
  }
};

export function ScratchCard({ cardData, isRevealed, onReveal, isWinner, isPairMatch, fullscreen }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(isRevealed ?? false);
  const [sparkles, setSparkles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const sparkleIdRef = useRef(0);
  const isPointerDown = useRef(false);
  const lastPoint = useRef<{ x: number, y: number } | null>(null);

  const onRevealRef = useRef(onReveal);
  const isWinnerRef = useRef(isWinner);
  const cardDataRef = useRef(cardData);
  
  useEffect(() => {
    onRevealRef.current = onReveal;
    isWinnerRef.current = isWinner;
    cardDataRef.current = cardData;
  }, [onReveal, isWinner, cardData]);

  useEffect(() => {
    if (isRevealed && !revealed) {
      setRevealed(true);
    }
  }, [isRevealed, revealed]);

  // Vibrate helpers
  const hapticScratch = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(5);
    }
  };

  const hapticReveal = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([30, 50, 40]);
    }
  };

  const fillCoating = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.globalCompositeOperation = "source-over";

    // Antique gilded gold/bronze foil gradient
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#7c5316");
    gradient.addColorStop(0.22, "#d8a846");
    gradient.addColorStop(0.45, "#f5dc8e");
    gradient.addColorStop(0.68, "#b07d24");
    gradient.addColorStop(0.88, "#e3bc5b");
    gradient.addColorStop(1, "#6b4410");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal metallic sheen
    const sheen = ctx.createLinearGradient(width * 0.1, 0, width * 0.9, height);
    sheen.addColorStop(0, "rgba(255, 250, 220, 0)");
    sheen.addColorStop(0.48, "rgba(255, 250, 220, 0.22)");
    sheen.addColorStop(0.54, "rgba(255, 250, 220, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    // Fine brushed foil grain
    ctx.fillStyle = "rgba(45, 25, 5, 0.08)";
    for (let i = 0; i < 140; i++) {
      ctx.fillRect(Math.random() * width, Math.random() * height, 2, 1.5);
    }

    // Ornate double-line inner frame
    const inset = Math.max(6, Math.floor(Math.min(width, height) * 0.055));
    ctx.strokeStyle = "rgba(255, 245, 200, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

    ctx.strokeStyle = "rgba(75, 42, 8, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(inset + 4, inset + 4, width - (inset + 4) * 2, height - (inset + 4) * 2);

    // Embossed center diamond crest (no text clutter)
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.max(14, Math.min(width, height) * 0.16);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(75, 42, 8, 0.45)";
    ctx.fillStyle = "rgba(255, 245, 200, 0.22)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.72, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner four-point star glint
    const ir = r * 0.45;
    ctx.fillStyle = "rgba(255, 248, 220, 0.6)";
    ctx.beginPath();
    ctx.moveTo(0, -ir);
    ctx.quadraticCurveTo(0, 0, ir, 0);
    ctx.quadraticCurveTo(0, 0, 0, ir);
    ctx.quadraticCurveTo(0, 0, -ir, 0);
    ctx.quadraticCurveTo(0, 0, 0, -ir);
    ctx.fill();
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let { width, height } = container.getBoundingClientRect();
    if (width <= 0 || height <= 0) {
      width = fullscreen ? 320 : 180;
      height = fullscreen ? 440 : 270;
    }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    if (revealed || isRevealed) {
      ctx.clearRect(0, 0, width, height);
      return;
    }

    fillCoating(ctx, width, height);

    // Sizing brush for satisfying scratching (keeping 90% threshold intact)
    const brushRadius = Math.max(16, Math.min(width, height) * (fullscreen ? 0.105 : 0.14));

    const getPointerPos = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? (e.touches[0]?.clientX ?? 0) : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? (e.touches[0]?.clientY ?? 0) : (e as MouseEvent).clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    };

    let moveCounter = 0;

    const checkRevealProgress = () => {
      const ratio = calculateScratchedPercentage(ctx, width, height);
      if (ratio >= AUTO_CLEAR_THRESHOLD) {
        setRevealed(true);
      }
    };

    const scratch = (e: MouseEvent | TouchEvent) => {
      const currentPoint = getPointerPos(e);
      if (!lastPoint.current) lastPoint.current = currentPoint;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(currentPoint.x, currentPoint.y, brushRadius, 0, Math.PI * 2);
      ctx.fill();

      // Smooth line between consecutive pointer points
      ctx.beginPath();
      ctx.lineWidth = brushRadius * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.stroke();
      ctx.restore();

      lastPoint.current = currentPoint;

      // Haptic feedback & subtle gold foil dust during active scratching
      if (Math.random() > 0.75) hapticScratch();
      if (moveCounter % 3 === 0) {
        const sid = ++sparkleIdRef.current;
        const sx = currentPoint.x + (Math.random() - 0.5) * 18;
        const sy = currentPoint.y + (Math.random() - 0.5) * 18;
        setSparkles(prev => [...prev.slice(-7), { id: sid, x: sx, y: sy }]);
      }
      
      moveCounter++;
      // Check true scratched percentage every 4 strokes
      if (moveCounter % 4 === 0) {
        checkRevealProgress();
      }
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (revealed || isRevealed) return;
      isPointerDown.current = true;
      lastPoint.current = getPointerPos(e);
      scratch(e);
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isPointerDown.current || revealed || isRevealed) return;
      if (e.cancelable) e.preventDefault();
      scratch(e);
    };

    const handlePointerUp = () => {
      if (!isPointerDown.current) return;
      isPointerDown.current = false;
      lastPoint.current = null;
      checkRevealProgress();
    };

    // Handle container resize
    const handleResize = () => {
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        width = rect.width;
        height = rect.height;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        const newCtx = canvas.getContext('2d', { willReadFrequently: true });
        if (newCtx) {
          newCtx.scale(dpr, dpr);
          if (!revealed && !isRevealed) {
            fillCoating(newCtx, width, height);
          } else {
            newCtx.clearRect(0, 0, width, height);
          }
        }
      }
    };

    window.addEventListener('resize', handleResize);

    // Mouse Events
    canvas.addEventListener('mousedown', handlePointerDown);
    canvas.addEventListener('mousemove', handlePointerMove, { passive: false });
    window.addEventListener('mouseup', handlePointerUp);

    // Touch Events
    canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
    canvas.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousedown', handlePointerDown);
      canvas.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);

      canvas.removeEventListener('touchstart', handlePointerDown);
      canvas.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [revealed, isRevealed, fullscreen]);

  useEffect(() => {
    if (revealed) {
      hapticReveal();
      
      if (isWinnerRef.current) {
        import('canvas-confetti').then(m => m.default({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#fbbf24', '#fcd34d']
        })).catch(() => {});
      }

      if (onRevealRef.current) {
        onRevealRef.current(cardDataRef.current.id);
      }
    }
  }, [revealed]);

  // All 10 categories have 5 variants: Red (0), Green (1), Blue (2), White (3), Black (4)
  const colors = ['red', 'green', 'blue', 'white', 'black'];
  const colorName = colors[cardData.variantIndex] || 'red';
  const hasImage = cardData.number >= 1 && cardData.number <= 10;
  const imagePath = hasImage ? `/images/Mythics/Mythic${cardData.number}${colorName}.webp?v=2` : null;

  const getRarityGlowClass = () => {
    if (!revealed) return "ring-1 ring-amber-500/30 hover:ring-amber-400/60";
    if (isWinner) {
      return "ring-2 sm:ring-4 ring-yellow-400 ring-offset-1 sm:ring-offset-2 ring-offset-black shadow-[0_0_24px_rgba(251,191,36,0.9)]";
    }
    if (isPairMatch) {
      return "ring-2 ring-amber-400/90 shadow-[0_0_18px_rgba(245,158,11,0.55)]";
    }
    
    const rarity = cardData.rarity.toLowerCase();
    if (rarity.includes('mythic')) {
      return "ring-2 ring-amber-500 border border-yellow-300 shadow-[0_0_20px_rgba(245,158,11,0.8)]";
    }
    if (rarity.includes('epic')) {
      return "ring-2 ring-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.6)]";
    }
    if (rarity.includes('rare')) {
      return "ring-2 ring-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.5)]";
    }
    return "ring-1 ring-zinc-700/60 shadow-[0_0_8px_rgba(113,113,122,0.35)]";
  };

  return (
    <article 
      ref={containerRef}
      role="region"
      aria-label={`Scratch card #${cardData.number}: ${cardData.variantLabel} (${cardData.rarity}). ${revealed ? 'Revealed reward' : 'Scratch to reveal'}`}
      className={cn(
        "relative rounded-2xl overflow-hidden shadow-2xl select-none touch-none transition-all duration-300 border-2 border-amber-700/50 bg-zinc-950",
        fullscreen
          ? "w-full h-full min-h-[340px] sm:min-h-[420px] max-w-none"
          : "h-full aspect-[2/3] max-w-full hover:scale-[1.015]",
        getRarityGlowClass()
      )}
    >
      {/* Victory Unveil Particle Radial Flare */}
      {isWinner && (
        <div className="absolute inset-0 bg-radial from-amber-400/25 via-transparent to-transparent blur-xl pointer-events-none z-20" />
      )}

      {/* Subtle 2/3 Pair Match Pip (zero prose) */}
      {revealed && isPairMatch && !isWinner && (
        <div className="absolute top-1.5 right-1.5 z-40 bg-amber-500/90 text-zinc-950 text-[9px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded-full shadow-md pointer-events-none">
          2/3
        </div>
      )}

      {/* Background Reward Face */}
      {hasImage && imagePath ? (
        <div className="absolute inset-0 w-full h-full overflow-hidden bg-gradient-to-b from-zinc-900 via-zinc-950 to-amber-950/40">
          {/* Ornate Card Frame Texture behind Mythic cutout */}
          <div className="absolute inset-0 z-0 opacity-40 mix-blend-luminosity pointer-events-none">
            <Image
              src="/images/headers/undiscovered.webp"
              alt="Card frame texture"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="absolute inset-x-0 top-0 bottom-10 sm:bottom-12 z-10">
            <Image
              src={imagePath}
              alt={`Mythic card #${cardData.number}`}
              fill
              className="object-contain p-1.5 sm:p-2 drop-shadow-md"
            />
          </div>
          {/* Bottom scrim & label (z-20 so creature art never overlaps text) */}
          <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent pt-5 pb-1.5 px-2 sm:pt-7 sm:pb-2 sm:px-2.5 flex flex-col justify-end">
            <span className="text-[9px] sm:text-[11px] font-serif font-bold text-amber-200 leading-tight truncate drop-shadow">{cardData.variantLabel}</span>
            <div className="flex justify-between items-center mt-0.5 pt-0.5 border-t border-amber-900/30 text-[8px] sm:text-[10px]">
              <span className="font-medium text-purple-300 capitalize truncate">{cardData.rarity}</span>
              <span className="font-bold font-mono tabular-nums text-amber-300 shrink-0 ml-1">#{cardData.number}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-2.5 sm:p-4 bg-gradient-to-b from-amber-950/50 via-zinc-950 to-zinc-950 text-white">
          <span className="text-xl sm:text-3xl md:text-4xl font-serif font-bold text-amber-300 drop-shadow">{cardData.number}</span>
          <span className="text-[9px] sm:text-sm font-bold text-amber-100 mt-1 sm:mt-2 truncate w-full text-center">{cardData.variantLabel}</span>
          <span className="text-[8px] sm:text-xs font-bold mt-0.5 text-purple-300 capitalize truncate">{cardData.rarity}</span>
          <span className="mt-auto text-[11px] sm:text-lg font-bold font-mono tabular-nums text-amber-300">{cardData.price}g</span>
        </div>
      )}

      {/* Gold Foil Dust Sparkles */}
      {!revealed && sparkles.length > 0 && (
        <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
          {sparkles.map(s => (
            <span
              key={s.id}
              className="absolute w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.95)] animate-ping"
              style={{ left: s.x, top: s.y, animationDuration: '450ms', animationIterationCount: 1 }}
            />
          ))}
        </div>
      )}

      {/* Canvas Layer (z-30 so foil cleanly covers label scrim until scratched) */}
      <canvas 
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "absolute inset-0 w-full h-full z-30 transition-opacity duration-500 touch-none",
          revealed ? "opacity-0 pointer-events-none" : "opacity-100 cursor-pointer"
        )}
        style={{ touchAction: 'none' }}
      />
    </article>
  );
}
