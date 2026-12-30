import { logger } from "@/lib/logger";
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuestCompletion } from '@/hooks/useQuestCompletion';
import { useParticles } from '@/components/ui/particles';
import { useQuestAudio } from '@/components/audio-provider';
import { useHaptics, HapticPatterns } from '@/lib/haptics';

interface QuestToggleButtonProps {
  questId: string;
  questName: string;
  completed: boolean;
  xp?: number;
  gold?: number;
  category?: string;
  onToggle: (questId: string, newCompleted: boolean) => void;
  disabled?: boolean;
  variant?: 'checkbox' | 'button';
  useCustomToggle?: boolean; // New prop to use custom toggle instead of quest completion
}

export function QuestToggleButton({
  questId,
  questName,
  completed,
  xp = 50,
  gold = 25,
  category,
  onToggle,
  disabled = false,
  variant = 'checkbox',
  useCustomToggle = false,
}: QuestToggleButtonProps) {
  const { toggleQuestCompletion, isQuestPending } = useQuestCompletion();
  const { spawnParticles, spawnFloatingText } = useParticles();
  const { onQuestComplete, onButtonClick } = useQuestAudio();
  const { trigger } = useHaptics();
  const lastClickRef = useRef<{ x: number, y: number } | null>(null);

  const isPending = isQuestPending(questId);
  const isDisabled = disabled || isPending;

  const handleClick = (e: React.MouseEvent) => {
    lastClickRef.current = { x: e.clientX, y: e.clientY };
  };

  const triggerEffects = () => {
    // Audio & Haptics ONLY (No floating particle or text effects over card)
    onQuestComplete();
    trigger(HapticPatterns.questComplete);
  };

  const handleToggle = async () => {
    if (isDisabled) return;

    onButtonClick();

    // Trigger effects if we are completing the quest
    if (!completed) {
      triggerEffects();
    } else {
      trigger(HapticPatterns.soft);
    }

    logger.debug('[QuestToggleButton] Debug:', {
      questId,
      questName,
      useCustomToggle,
      context: 'direct-onToggle'
    });

    // Delegate to parent onToggle callback to prevent duplicate API requests
    onToggle(questId, !completed);
  };

  if (variant === 'checkbox') {
    return (
      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={(e) => {
            if (isDisabled) return;
            handleClick(e);
            handleToggle();
          }}
          disabled={isDisabled}
          className={cn(
            "min-w-[44px] min-h-[44px] -m-2.5 flex items-center justify-center rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 touch-manipulation active:scale-95",
            isDisabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
          aria-label={`Toggle quest completion: ${questName}`}
        >
          <span
            className={cn(
              "w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors duration-150",
              isDisabled
                ? "bg-zinc-900/90 border-zinc-700/80 text-zinc-400"
                : completed
                  ? "bg-amber-600 border-amber-500 text-zinc-950"
                  : "bg-transparent border-zinc-500 text-transparent hover:border-amber-400"
            )}
          >
            {completed ? (
              <CheckCircle className="h-3.5 w-3.5 stroke-[3]" />
            ) : (
              <span className="w-2.5 h-2.5 rounded-sm border border-zinc-600 transition-colors" />
            )}
          </span>
        </button>
        {isPending && (
          <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
        )}
      </div>
    );
  }

  return (
    <Button
      onClick={(e) => {
        handleClick(e);
        handleToggle();
      }}
      disabled={isDisabled}
      variant={completed ? "default" : "outline"}
      size="sm"
      className="min-w-[80px]"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : completed ? (
        "Completed"
      ) : (
        "Complete"
      )}
    </Button>
  );
}
