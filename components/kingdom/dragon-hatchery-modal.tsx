"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DragonHatcheryCard } from "@/components/dragon-hatchery-card";
import { Sparkles } from "lucide-react";

interface DragonHatcheryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isTileHarvestReady?: boolean | undefined;
  onCollectTile?: (() => void) | undefined;
}

export function DragonHatcheryModal({
  open,
  onOpenChange,
  isTileHarvestReady = false,
  onCollectTile,
}: DragonHatcheryModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-4xl max-h-[90dvh] overflow-y-auto p-0 bg-zinc-950 border border-amber-900/50 text-white rounded-2xl shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Dragon hatchery</DialogTitle>
          <DialogDescription>
            Incubate elemental dragon eggs across active habit days and view hatched guardian whelps.
          </DialogDescription>
        </DialogHeader>

        {isTileHarvestReady && onCollectTile && (
          <div className="px-4 py-3 bg-emerald-950/60 border-b border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Sanctuary tithe is ready to harvest from this hatchery tile.</span>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={onCollectTile}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shrink-0"
            >
              🪙 Collect tile rewards
            </Button>
          </div>
        )}

        <div className="p-2 sm:p-4">
          <DragonHatcheryCard />
        </div>
      </DialogContent>
    </Dialog>
  );
}
