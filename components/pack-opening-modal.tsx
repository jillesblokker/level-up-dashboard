"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { ScratchCard } from './scratch-card';
import { PackRipStage } from './pack-rip-stage';
import { playSFX } from '@/lib/sound-manager';
import { X, ChevronLeft, ChevronRight, Grid, Sparkles, Trophy, CheckCircle, Eye, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { hapticSuccess, hapticMedium, hapticLight } from '@/lib/haptics';
import { removeOwnedPack } from '@/lib/owned-packs-service';
import { getMythicName } from '@/lib/pack-generator';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface PackOpeningModalProps {
  packData: any; // Result from generatePack
  ownedPackId?: string;
  onClose: () => void;
  onClaimed: (isNew: boolean) => void;
}

function resolvePackArtwork(packData: any): { title: string; image: string } {
  const key = `${packData?.packTypeId || ''} ${packData?.id || ''} ${packData?.packTitle || ''}`.toLowerCase();
  if (key.includes('daily')) return { title: 'Daily mystery pack', image: '/images/packs/daily-pack.jpg' };
  if (key.includes('weekly')) return { title: 'Weekly mystery pack', image: '/images/packs/weekly-pack.jpg' };
  if (key.includes('monthly')) return { title: 'Monthly mystery pack', image: '/images/packs/monthly-pack.jpg' };
  if (key.includes('crown')) return { title: 'Crown mystery pack', image: '/images/packs/crown-pack.jpg' };
  if (key.includes('vault')) return { title: 'Vault mystery pack', image: '/images/packs/vault-pack.jpg' };
  if (key.includes('drift')) return { title: 'Drift mystery pack', image: '/images/packs/drift-pack.jpg' };
  return { title: packData?.packTitle || 'Mystery card pack', image: '/images/packs/mystery-pack.jpg' };
}

export function PackOpeningModal({ packData, ownedPackId, onClose, onClaimed }: PackOpeningModalProps) {
  const { getToken } = useAuth();
  const router = useRouter();
  const [isPackRipped, setIsPackRipped] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [claimed, setClaimed] = useState(false);
  const [isNewCard, setIsNewCard] = useState<boolean | null>(null);
  const [duplicateGold, setDuplicateGold] = useState<number>(0);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('grid');
  const [showBoardOnEndScreen, setShowBoardOnEndScreen] = useState(false);
  const [victoryTilt, setVictoryTilt] = useState({ rx: 0, ry: 0, sheenX: 50 });
  const chimedPairsRef = useRef<Set<string>>(new Set());

  const cards = packData.cards || [];
  const totalCards = cards.length;
  const currentCard = cards[activeCardIndex] || cards[0];

  const winnerCard = cards.find((c: any) => c.isWinnerCard) || cards[0];
  const winnerCount = cards.filter((c: any) => revealedIds.has(c.id) && c.isWinnerCard).length;
  const allScratched = totalCards > 0 && revealedIds.size >= totalCards;

  // Track revealed counts so 2/3 matching cards glow and any 3-of-a-kind reliably wins
  const revealedCountsByKey: Record<string, number> = {};
  for (const card of cards) {
    if (revealedIds.has(card.id)) {
      const key = `${card.number}-${card.variantIndex}`;
      revealedCountsByKey[key] = (revealedCountsByKey[key] || 0) + 1;
    }
  }
  const hasThreeMatching = Object.values(revealedCountsByKey).some(count => count >= 3);
  const isWon = winnerCount >= 3 || hasThreeMatching || allScratched;

  // Play a gentle rising chime once when a 2-of-3 match first forms
  useEffect(() => {
    for (const [key, count] of Object.entries(revealedCountsByKey)) {
      if (count === 2 && !chimedPairsRef.current.has(key)) {
        chimedPairsRef.current.add(key);
        playSFX('matchChime');
      }
    }
  }, [revealedIds.size]);

  // Responsively default to 3x3 grid on desktop and single card carousel on mobile
  useEffect(() => {
    const handleCheckMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setViewMode(mobile ? 'single' : 'grid');
    };
    handleCheckMobile();
    window.addEventListener('resize', handleCheckMobile);
    return () => window.removeEventListener('resize', handleCheckMobile);
  }, []);

  // Hide floating HUD and companion overlay while unpacking modal is mounted
  useEffect(() => {
    document.body.setAttribute('data-unpack-open', 'true');
    window.dispatchEvent(new CustomEvent('unpack-modal-state', { detail: { isOpen: true } }));
    return () => {
      document.body.removeAttribute('data-unpack-open');
      window.dispatchEvent(new CustomEvent('unpack-modal-state', { detail: { isOpen: false } }));
    };
  }, []);

  useEffect(() => {
    if (isWon && !claimed) {
      setClaimed(true);
      const idToRemove = ownedPackId || packData?.ownedPackId;
      if (idToRemove) {
        removeOwnedPack(idToRemove);
      }
      
      const claim = async () => {
        const token = await getToken();
        if (!token) return;
        
        const res = await fetch('/api/packs/claim-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
                cardId: String(packData.winnerNumber),
                variantId: String(packData.winnerVariantIndex),
                packId: packData.id
            })
        });
        
        let isNew = false;
        if (res.ok) {
          try {
            const data = await res.json();
            isNew = !!data.isNew;
            setIsNewCard(isNew);
            if (typeof data.duplicateGold === 'number' && data.duplicateGold > 0) {
              setDuplicateGold(data.duplicateGold);
              window.dispatchEvent(new CustomEvent('character-stats-update'));
            }
            
            if (typeof window !== 'undefined') {
              import('canvas-confetti').then(confetti => {
                confetti.default({
                  particleCount: isNew ? 180 : 120,
                  spread: 100,
                  origin: { y: 0.4 },
                  colors: ['#f59e0b', '#fbbf24', '#fcd34d', '#10b981', '#3b82f6', '#ec4899']
                });
              }).catch(() => {});
            }
          } catch (e) {
            console.error('Failed to parse claim response:', e);
          }
        }
        
        onClaimed(isNew);
      };
      claim();
    }
  }, [isWon, claimed, packData, ownedPackId, getToken, onClaimed]);

  const handleReveal = useCallback((cardId: string) => {
    setRevealedIds(prev => {
      const next = new Set(prev).add(cardId);

      // In single view on mobile, advance to the next unscratched card (wrapping if earlier ones were skipped)
      if (viewMode === 'single' && next.size < totalCards) {
        setTimeout(() => {
          setActiveCardIndex(curr => {
            for (let offset = 1; offset <= totalCards; offset++) {
              const candidateIdx = (curr + offset) % totalCards;
              const candidate = cards[candidateIdx];
              if (candidate && !next.has(candidate.id)) {
                return candidateIdx;
              }
            }
            return curr;
          });
        }, 700);
      }

      return next;
    });

    hapticLight();
  }, [cards, totalCards, viewMode]);

  const handleScratchAll = () => {
    hapticMedium();
    const allIds = new Set<string>(cards.map((c: any) => c.id));
    setRevealedIds(allIds);
  };

  // Color & Image for winner card
  const colors = ['red', 'green', 'blue', 'white', 'black'];
  const winnerColorName = colors[winnerCard?.variantIndex ?? 0] || 'red';
  const winnerImagePath = winnerCard ? `/images/Mythics/Mythic${winnerCard.number}${winnerColorName}.webp?v=7` : null;
  const winnerCreatureName = winnerCard ? getMythicName(winnerCard.number, winnerCard.variantIndex) : 'Mythic card';
  const packArtwork = resolvePackArtwork(packData);

  if (!isPackRipped) {
    return (
      <PackRipStage
        packTitle={packArtwork.title}
        packImage={packArtwork.image}
        cardCount={totalCards || 9}
        onRipComplete={() => setIsPackRipped(true)}
        onClose={onClose}
      />
    );
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-[999999] flex flex-col justify-between bg-zinc-950 px-3 sm:px-5 select-none min-h-dvh h-dvh max-h-dvh pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] animate-in fade-in duration-300",
        isWon && !showBoardOnEndScreen ? "overflow-y-auto" : "overflow-hidden"
      )}
    >
      {/* Background Radial Glow */}
      <div className="absolute inset-0 bg-radial from-amber-500/15 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* Minimal Top Utility Bar — clear of iOS Dynamic Island & notch */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between gap-2 z-20 shrink-0 min-h-[42px]">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/50 border border-amber-500/30 text-[11px] font-mono tabular-nums font-bold text-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{revealedIds.size} / {totalCards}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!allScratched && !isWon && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleScratchAll}
              className="text-amber-300/90 hover:text-white bg-zinc-900/70 hover:bg-amber-950/60 border border-amber-500/25 text-[11px] font-medium px-2.5 h-8 rounded-full shrink-0"
            >
              Reveal all
            </Button>
          )}

          {/* View toggle (Grid vs Single) */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setViewMode(viewMode === 'single' ? 'grid' : 'single')}
            className="text-amber-300 hover:text-white bg-amber-950/60 hover:bg-amber-900 border border-amber-500/35 text-[11px] font-medium px-2.5 h-8 rounded-full shrink-0"
            title={viewMode === 'single' ? 'Grid view' : 'Single view'}
          >
            <Grid className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">{viewMode === 'single' ? 'Grid' : 'Single'}</span>
          </Button>

          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors cursor-pointer shrink-0 w-8 h-8 flex items-center justify-center"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div
        className={cn(
          "relative w-full mx-auto flex-1 flex flex-col items-center z-10 min-h-0 py-1",
          viewMode === 'grid' && (!isWon || showBoardOnEndScreen) ? "max-w-[1320px]" : "max-w-4xl",
          isWon && !showBoardOnEndScreen ? "justify-start sm:justify-center overflow-y-auto pb-6" : "justify-center overflow-hidden"
        )}
      >
        {/* =========================================================================
            END SCREEN / VICTORY SHOWCASE (When 3 matching cards found or pack won)
           ========================================================================= */}
        {isWon && !showBoardOnEndScreen ? (
          <div className="flex flex-col items-center justify-center w-full my-auto space-y-3 sm:space-y-4 max-w-lg mx-auto animate-in zoom-in-95 duration-500">
            {/* Victory Header Banner */}
            <div className="text-center space-y-1.5 shrink-0">
              <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-zinc-950 px-4 py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wide shadow-lg border border-amber-200">
                <Trophy className="w-3.5 h-3.5" />
                <span>3 matching cards found</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif font-bold text-amber-300 drop-shadow-md">
                {isNewCard ? "New creature unlocked" : "Mystery card claimed"}
              </h2>
              <p className="text-xs sm:text-sm text-amber-200/90 font-medium">
                {isNewCard
                  ? "Added to your mystery cards vault!"
                  : duplicateGold > 0
                    ? `Duplicate converted to +${duplicateGold} gold in your treasury.`
                    : "Duplicate converted to gold in your treasury."}
              </p>
            </div>

            {/* Prominent Claimed Creature Card Showcase (interactive 3D inspection tilt + foil sheen) */}
            <div
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width;
                const ny = (e.clientY - rect.top) / rect.height;
                setVictoryTilt({
                  rx: (0.5 - ny) * 14,
                  ry: (nx - 0.5) * 16,
                  sheenX: Math.round(nx * 100),
                });
              }}
              onPointerLeave={() => setVictoryTilt({ rx: 0, ry: 0, sheenX: 50 })}
              style={{
                transform: `perspective(900px) rotateX(${victoryTilt.rx}deg) rotateY(${victoryTilt.ry}deg)`,
                transition: victoryTilt.rx === 0 && victoryTilt.ry === 0 ? 'transform 320ms ease-out' : 'transform 60ms linear',
              }}
              className="relative w-full max-w-[210px] sm:max-w-[260px] aspect-[2/3] rounded-2xl overflow-hidden border-2 border-amber-400 shadow-[0_0_32px_rgba(245,158,11,0.35)] bg-zinc-950 flex flex-col justify-end p-3 ring-2 ring-amber-500/35 shrink-0 cursor-grab"
            >
              {/* Subtle metallic sheen following pointer */}
              <div
                style={{
                  background: `linear-gradient(125deg, transparent ${Math.max(0, victoryTilt.sheenX - 28)}%, rgba(254,243,199,0.22) ${victoryTilt.sheenX}%, transparent ${Math.min(100, victoryTilt.sheenX + 28)}%)`,
                }}
                className="absolute inset-0 z-30 pointer-events-none"
              />
              {/* Background Ornate Texture */}
              <div className="absolute inset-0 z-0 opacity-40 mix-blend-luminosity pointer-events-none">
                <Image
                  src="/images/headers/undiscovered.webp"
                  alt="Card frame texture"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>

              {/* Creature Artwork */}
              {winnerImagePath && (
                <Image
                  src={winnerImagePath}
                  alt={winnerCreatureName}
                  fill
                  className="object-contain p-2 relative z-10 drop-shadow-2xl"
                  priority
                />
              )}

              {/* Bottom Card Label Info Overlay */}
              <div className="relative z-20 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent pt-6 pb-1 px-2 rounded-xl text-center flex flex-col items-center">
                <span className="text-xs sm:text-sm font-serif font-bold text-amber-200 tracking-wider capitalize drop-shadow">
                  {winnerCreatureName}
                </span>
                <span className="text-[10px] sm:text-xs font-medium text-purple-300 capitalize">
                  {winnerCard?.rarity || "Mythic"}
                </span>
                <div className="flex items-center justify-between w-full mt-1 pt-1 border-t border-amber-900/40 text-[10px] sm:text-xs">
                  <span className="font-mono text-zinc-400">#{winnerCard?.number}</span>
                  <span className="font-mono text-amber-300 font-bold">{winnerCard?.price} 🪙</span>
                </div>
              </div>
            </div>

            {/* Winning 3-Matching Set Summary Strip */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 bg-amber-950/40 border border-amber-500/30 px-3 py-1.5 rounded-full text-[11px] text-amber-300 font-medium">
                <CheckCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Found 3 matching {winnerCreatureName} cards</span>
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowBoardOnEndScreen(true)}
                className="text-xs text-amber-400 hover:text-amber-200 underline font-medium cursor-pointer h-7"
              >
                <Eye className="w-3.5 h-3.5 mr-1" /> View all 9 scratched cards
              </Button>
            </div>
          </div>
        ) : null}

        {/* =========================================================================
            ACTIVE SCRATCHING PHASE (OR BOARD REVIEW ON VICTORY)
           ========================================================================= */}
        {(!isWon || showBoardOnEndScreen) && (
          <>
            {/* DESKTOP / GRID VIEW: 2 centered rows (5 on top, 4 on bottom) on md+ so cards are ~50% bigger; 3x3 on narrow screens */}
            {viewMode === 'grid' && (() => {
              const renderGridCard = (card: any, slotClass: string) => {
                const isWinnerMatching = isWon && card.isWinnerCard;
                const isCardRevealed = revealedIds.has(card.id);
                const matchKey = `${card.number}-${card.variantIndex}`;
                const isPairMatch = !isWon && isCardRevealed && (revealedCountsByKey[matchKey] || 0) === 2;
                return (
                  <div
                    key={card.id}
                    className={cn(
                      "relative rounded-2xl transition-all duration-300 flex items-center justify-center min-h-0",
                      slotClass,
                      isWinnerMatching && "scale-[1.03]"
                    )}
                  >
                    <ScratchCard
                      cardData={card}
                      isRevealed={isCardRevealed}
                      onReveal={handleReveal}
                      isWinner={isWinnerMatching}
                      isPairMatch={isPairMatch}
                    />
                    {isWinnerMatching && (
                      <div className="absolute -top-1.5 -right-1.5 z-50 bg-amber-400 text-black p-1 rounded-full shadow-lg">
                        <CheckCircle className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                );
              };

              const topRowCards = cards.slice(0, 5);
              const bottomRowCards = cards.slice(5);
              // Bound card width simultaneously by 5-across viewport width AND 2-row viewport height so nothing ever clips
              const desktopCardStyle: React.CSSProperties = {
                width: 'min(220px, calc((100vw - 128px) / 5), calc((100dvh - 140px) / 3))',
              };

              return (
                <div className="flex flex-col items-center justify-center w-full h-full min-h-0 gap-3">
                  {/* Desktop 2-row layout: 5 cards top row, 4 cards bottom row centered */}
                  <div className="hidden md:flex flex-col items-center justify-center gap-3.5 lg:gap-4 w-full flex-1 min-h-0 py-1">
                    <div className="flex items-center justify-center gap-3.5 lg:gap-4 w-full">
                      {topRowCards.map((card: any) => (
                        <div key={card.id} style={desktopCardStyle} className="aspect-[2/3] shrink-0">
                          {renderGridCard(card, "h-full w-full")}
                        </div>
                      ))}
                    </div>
                    {bottomRowCards.length > 0 && (
                      <div className="flex items-center justify-center gap-3.5 lg:gap-4 w-full">
                        {bottomRowCards.map((card: any) => (
                          <div key={card.id} style={desktopCardStyle} className="aspect-[2/3] shrink-0">
                            {renderGridCard(card, "h-full w-full")}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Mobile / narrow grid fallback: 3x3 */}
                  <div className="grid md:hidden grid-cols-3 grid-rows-3 gap-2 place-items-center h-full max-h-[720px] w-auto max-w-full aspect-[2/3] mx-auto py-1">
                    {cards.map((card: any) => renderGridCard(card, "h-full w-full"))}
                  </div>

                  {isWon && showBoardOnEndScreen && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowBoardOnEndScreen(false)}
                      className="bg-amber-950/60 border-amber-500/40 text-amber-300 hover:bg-amber-900 text-xs font-medium px-4 h-8 shrink-0"
                    >
                      Back to claimed creature
                    </Button>
                  )}
                </div>
              );
            })()}

            {/* MOBILE / SINGLE CARD CAROUSEL VIEW (Default on Mobile) */}
            {viewMode === 'single' && (
              <div className="flex flex-col items-center justify-center gap-3 w-full max-w-md h-full min-h-0">
                {/* Single Scratch Card Container */}
                <div className="relative w-full max-w-[280px] sm:max-w-[340px] aspect-[2/3] max-h-[calc(100dvh-150px)] rounded-2xl overflow-hidden border-2 border-amber-500/60 shadow-[0_0_40px_rgba(245,158,11,0.4)] bg-zinc-950 flex items-center justify-center p-1">
                  <ScratchCard 
                    key={currentCard.id} 
                    cardData={currentCard} 
                    isRevealed={revealedIds.has(currentCard.id)}
                    onReveal={handleReveal} 
                    isWinner={isWon && currentCard.isWinnerCard}
                    isPairMatch={!isWon && revealedIds.has(currentCard.id) && (revealedCountsByKey[`${currentCard.number}-${currentCard.variantIndex}`] || 0) === 2}
                    fullscreen={true}
                  />
                </div>

                {/* Carousel Controls & Step Dots */}
                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={activeCardIndex === 0}
                    onClick={() => {
                      hapticLight();
                      setActiveCardIndex(prev => Math.max(0, prev - 1));
                    }}
                    className="bg-amber-950/60 border-amber-500/40 text-amber-300 disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 h-9 px-2.5 text-xs font-medium"
                  >
                    <ChevronLeft className="w-4 h-4 mr-0.5" /> Prev
                  </Button>

                  <div className="flex items-center gap-1.5 bg-zinc-900/80 px-3 py-1.5 rounded-full border border-amber-900/40">
                    {cards.map((c: any, idx: number) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          hapticLight();
                          setActiveCardIndex(idx);
                        }}
                        className={cn(
                          "w-2.5 h-2.5 rounded-full transition-all cursor-pointer",
                          activeCardIndex === idx
                            ? "bg-amber-400 w-5"
                            : revealedIds.has(c.id)
                            ? "bg-emerald-500"
                            : "bg-zinc-600 hover:bg-zinc-400"
                        )}
                        aria-label={`Go to card ${idx + 1}`}
                      />
                    ))}
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={activeCardIndex === totalCards - 1}
                    onClick={() => {
                      hapticLight();
                      setActiveCardIndex(prev => Math.min(totalCards - 1, prev + 1));
                    }}
                    className="bg-amber-950/60 border-amber-500/40 text-amber-300 disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 h-9 px-2.5 text-xs font-medium"
                  >
                    Next <ChevronRight className="w-4 h-4 ml-0.5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer Claim Actions — Sticky Bottom Bar with safe area bounds */}
      {isWon && (
        <div className="sticky bottom-0 z-50 w-full max-w-md mx-auto flex flex-col sm:flex-row gap-2.5 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] border-t border-amber-900/50 bg-zinc-950/95 backdrop-blur-md shrink-0 shadow-2xl rounded-2xl px-3">
          <Button 
            size="lg" 
            variant="outline"
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-zinc-700 font-medium text-xs sm:text-sm rounded-xl h-11"
            onClick={() => {
              onClose();
              router.push('/achievements?tab=mystery-cards');
            }}
          >
            🏆 Mystery cards vault
          </Button>
          <Button 
            size="lg" 
            className="w-full font-serif font-bold text-sm rounded-xl shadow-lg h-11"
            onClick={onClose}
          >
            Collect
          </Button>
        </div>
      )}
    </div>
  );
}
