"use client";

import React from "react";
import NextImage from "next/image";
import { DRAGON_BREEDS, DragonBreedId, HatcheryStage } from "@/lib/dragon-hatchery";
import { cn } from "@/lib/utils";

interface EggStageSpriteProps {
  breedId: DragonBreedId;
  stage: HatcheryStage;
  className?: string;
}

export function EggStageSprite({ breedId, stage, className }: EggStageSpriteProps) {
  const breed = DRAGON_BREEDS[breedId] || DRAGON_BREEDS.sapphire;

  const shellPath =
    stage >= 3
      ? "/images/items/artifacts/egg-stage3-shell.webp"
      : stage === 2
      ? "/images/items/artifacts/egg-stage2-shell.webp"
      : "/images/items/artifacts/egg-stage1-shell.webp";

  const maskStyles: React.CSSProperties = {
    backgroundColor: breed.tintHex,
    mixBlendMode: "multiply",
    WebkitMaskImage: `url(${shellPath})`,
    maskImage: `url(${shellPath})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };

  return (
    <div className={cn("relative w-full h-full select-none", className)}>
      {/* Layer 1: Shared straw nest (untinted) */}
      <NextImage
        src="/images/items/artifacts/nest-base.webp"
        alt="Sanctuary nest"
        fill
        className="object-contain"
        unoptimized
      />

      {/* Layer 2: Grayscale shell + shell-masked species palette */}
      <NextImage
        src={shellPath}
        alt={breed.eggName}
        fill
        className="object-contain"
        style={{ filter: "brightness(1.16) contrast(1.04)" }}
        unoptimized
      />
      <div className="absolute inset-0 pointer-events-none" style={maskStyles} />

      {/* Layer 3: Native-color emissive overlays (runes or cracks + eyes + light) */}
      {stage === 2 && (
        <NextImage
          src="/images/items/artifacts/egg-stage2-runes.webp"
          alt="Awakening runes"
          fill
          className="object-contain animate-pulse pointer-events-none"
          unoptimized
        />
      )}
      {stage >= 3 && (
        <NextImage
          src="/images/items/artifacts/egg-stage3-effects.webp"
          alt="Hatching light"
          fill
          className="object-contain pointer-events-none"
          unoptimized
        />
      )}
    </div>
  );
}

interface WhelpSpriteProps {
  breedId: DragonBreedId;
  className?: string;
}

export function WhelpSprite({ breedId, className }: WhelpSpriteProps) {
  const breed = DRAGON_BREEDS[breedId] || DRAGON_BREEDS.sapphire;

  const maskStyles: React.CSSProperties = {
    backgroundColor: breed.tintHex,
    mixBlendMode: "multiply",
    WebkitMaskImage: "url(/images/creatures/whelp-scale-mask.webp)",
    maskImage: "url(/images/creatures/whelp-scale-mask.webp)",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };

  const glowTintStyles: React.CSSProperties = {
    backgroundColor: breed.tintHex,
    mixBlendMode: "soft-light",
    opacity: 0.45,
    WebkitMaskImage: "url(/images/creatures/whelp-scale-mask.webp)",
    maskImage: "url(/images/creatures/whelp-scale-mask.webp)",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };

  return (
    <div className={cn("relative w-full h-full select-none", className)}>
      <NextImage
        src="/images/creatures/whelp-base.webp"
        alt={breed.whelpName}
        fill
        className="object-contain"
        unoptimized
      />
      {/* Scale-masked tint layers preserve cream belly, golden horns, and amber eyes */}
      <div className="absolute inset-0 pointer-events-none" style={maskStyles} />
      <div className="absolute inset-0 pointer-events-none" style={glowTintStyles} />
    </div>
  );
}
