"use client"

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Eye, Trophy } from "lucide-react";
import { playSFX } from "@/lib/sound-manager";
import { hapticMedium } from "@/lib/haptics";

interface AchievementUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  creatureId: string;
  creatureName: string;
}

export function AchievementUnlockModal({
  isOpen,
  onClose,
  creatureId,
  creatureName,
}: AchievementUnlockModalProps) {
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      playSFX("matchChime");
      hapticMedium();
    }
  }, [isOpen]);

  const handleViewAchievement = () => {
    onClose();
    router.push("/achievements");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="bg-gradient-to-b from-amber-950/95 via-zinc-950 to-zinc-950 border border-amber-500/45 shadow-2xl overflow-hidden max-h-[88dvh] p-0 flex flex-col rounded-2xl"
        role="dialog"
        aria-label="achievement-unlock-modal"
      >
        <div className="relative z-10 flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="flex flex-col items-center">
            {/* Calm ambient warm backdrop (no flickering pulse) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
            </div>

            <DialogDescription id="achievement-unlock-modal-desc" className="sr-only">
              Achievement unlocked details
            </DialogDescription>

            <DialogHeader className="relative z-10 text-center items-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Trophy className="w-5 h-5 text-amber-400" />
                <DialogTitle className="text-2xl sm:text-3xl font-serif text-amber-300 tracking-wide">
                  Discovery
                </DialogTitle>
              </div>
              <DialogDescription className="text-amber-200/75 italic font-light text-xs sm:text-sm">
                A new creature joins your Valoreth collection
              </DialogDescription>
            </DialogHeader>

            {/* Dignified Crest Display with single-pass light sweep */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="relative z-10 flex flex-col items-center py-6"
            >
              <div className="relative w-48 h-48 sm:w-52 sm:h-52 rounded-full bg-zinc-900 border-2 border-amber-400/60 p-1.5 shadow-[0_0_28px_rgba(245,158,11,0.22)] overflow-hidden">
                <div className="relative w-full h-full rounded-full overflow-hidden bg-gradient-to-b from-amber-900/20 to-zinc-950">
                  <Image
                    src={`/images/creatures/${creatureId}_front.webp`}
                    alt={creatureName}
                    fill
                    className="object-contain p-5 drop-shadow-[0_10px_18px_rgba(0,0,0,0.7)]"
                  />
                  {/* Single-pass golden light sweep */}
                  <motion.div
                    initial={{ x: "-130%" }}
                    animate={{ x: "230%" }}
                    transition={{ duration: 0.95, delay: 0.15, ease: "easeInOut" }}
                    className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent -skew-x-12 pointer-events-none"
                  />
                </div>
              </div>

              {/* Creature Info */}
              <div className="mt-6 text-center relative z-10 space-y-1">
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100">
                  {creatureName}
                </h3>
                <p className="text-amber-400/70 font-mono text-xs tracking-wide">
                  Registry entry #{creatureId}
                </p>
              </div>
            </motion.div>

            <DialogFooter className="relative z-10 flex flex-col sm:flex-row gap-2.5 w-full mt-2">
              <Button
                variant="ghost"
                onClick={onClose}
                className="flex-1 h-11 text-amber-200/70 hover:text-amber-100 hover:bg-amber-900/20 rounded-xl"
              >
                Close
              </Button>
              <Button
                onClick={handleViewAchievement}
                className="btn-primary-cta flex-1 h-11 gap-2 rounded-xl text-xs font-serif font-bold"
              >
                <Eye className="w-4 h-4" />
                <span>View in collection</span>
              </Button>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
