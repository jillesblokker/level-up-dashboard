import { logger } from "@/lib/logger";
import { toast } from "@/components/ui/use-toast";
import { dedupedToast } from "@/lib/toast-utils";
import { emitGoldGained } from "@/lib/kingdom-events";
import { getCharacterStats, addToCharacterStat } from "@/lib/character-stats-service";
import { createGoldGainedNotification } from "@/lib/notifications";
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { getAchievementMessage, getAchievementIdFromSource } from "@/lib/achievement-messages";
import { getActivePerks } from '@/lib/active-perks-manager';
import { getActiveHatchedDragon } from '@/lib/dragon-hatchery';

import { formatCleanName } from "@/lib/utils";

// Aggregate rapid-fire gold gains (e.g. harvesting multiple tiles/citizens) into ONE brief toast
let pendingGoldToastAmount = 0;
let pendingGoldToastTimer: ReturnType<typeof setTimeout> | null = null;
let pendingGoldToastSource = '';

function queueAggregatedGoldToast(amount: number, source: string) {
  pendingGoldToastAmount += amount;
  pendingGoldToastSource = source;
  if (pendingGoldToastTimer) {
    clearTimeout(pendingGoldToastTimer);
  }
  pendingGoldToastTimer = setTimeout(() => {
    const total = pendingGoldToastAmount;
    const src = pendingGoldToastSource;
    pendingGoldToastAmount = 0;
    pendingGoldToastTimer = null;

    if (total <= 0) return;

    let title = "Gold collected";
    let description = `+${total.toLocaleString()} gold added to your treasury.`;

    if (src.startsWith('autopilot-')) {
      title = "Citizens harvested";
      description = `Your citizens gathered +${total.toLocaleString()} gold while working.`;
    } else if (src.startsWith('tile-collect:') || src === 'kingdom-tile-reward') {
      title = "Kingdom taxes";
      description = `Collected +${total.toLocaleString()} gold from your buildings.`;
    } else if (src.startsWith('citizen-collect:')) {
      title = "Citizen harvest";
      description = `Your citizens brought in +${total.toLocaleString()} gold.`;
    } else if (src === 'sheep-shave') {
      title = "Wool gathered";
      description = `Earned +${total.toLocaleString()} gold from shearing.`;
    } else if (src === 'penguin-play') {
      title = "Frosty find";
      description = `Found +${total.toLocaleString()} gold playing with Penguino.`;
    }

    dedupedToast('gold-batch', { title, description, duration: 2400, windowMs: 2500 });
  }, 450);
}

// Enhanced gold manager with database transaction logging
export async function gainGold(amount: number, source: string, metadata?: any) {
  try {
    // Get current stats using the unified service
    const currentStats = getCharacterStats();

    // Apply active Gold surge potion buff (+20% habit gold)
    let bonusAmount = 0;
    try {
      const activePerks = getActivePerks();
      const now = new Date();
      for (const perk of activePerks) {
        if (new Date(perk.expires_at) <= now) continue;
        if (perk.perk_name === 'Gold surge' || perk.effect?.includes('+20% habit gold')) {
          bonusAmount += Math.floor(amount * 0.20);
          break;
        }
      }
    } catch (e) {
      logger.warn('[Gold Manager] Error reading active buffs:', e);
    }

    // Apply character perk bonus (+10% gold per perk level for matching category)
    const category = metadata?.category || (typeof metadata === 'string' ? metadata : undefined);
    if (category) {
      try {
        const savedPerks = localStorage.getItem("character-perks");
        if (savedPerks) {
          const parsed = JSON.parse(savedPerks);
          const equippedPerks = parsed.filter((p: any) => p.active || p.unlocked);
          const cat = category.toLowerCase();
          for (const perk of equippedPerks) {
            let pct = 0;
            const lvl = perk.level || 1;
            if (perk.id === 'perk-might' && cat === 'might') pct = lvl * 10;
            if (perk.id === 'perk-knowledge' && cat === 'knowledge') pct = lvl * 10;
            if (perk.id === 'perk-honor' && cat === 'honor') pct = lvl * 10;
            if (perk.id === 'perk-castle' && cat === 'castle') pct = lvl * 10;
            if (perk.id === 'perk-craft' && cat === 'craft') pct = lvl * 10;
            if (perk.id === 'perk-vitality' && (cat === 'vitality' || cat === 'wellness')) pct = lvl * 10;
            if (pct > 0) {
              bonusAmount += Math.floor(amount * (pct / 100));
            }
          }
        }
      } catch (e) {
        logger.warn('[Gold Manager] Error reading character perks for gold bonus:', e);
      }
    }

    // Apply kingdom gold bonus (from markets, castles, mansions)
    try {
      const { calculateKingdomBonuses } = await import('@/lib/kingdom-utils');
      const { loadKingdomGrid } = await import('@/lib/supabase-persistence-client');
      const clerk = (typeof window !== 'undefined') ? ((window as any).__clerk || (window as any).Clerk || (window as any).clerk) : undefined;
      const uid = clerk?.user?.id;
      if (uid) {
        const gridData = await loadKingdomGrid(uid);
        if (gridData && Array.isArray(gridData) && gridData.length > 0) {
          const bonuses = calculateKingdomBonuses(gridData);
          if (bonuses.goldBonusPercent > 0) {
            bonusAmount += Math.floor(amount * (bonuses.goldBonusPercent / 100));
          }
        }
      }
    } catch (e) {
      logger.warn('[Gold Manager] Error calculating kingdom gold bonus:', e);
    }

    // Apply active hatched dragon passive (+10% gold for matching domain)
    try {
      const activeDragon = getActiveHatchedDragon();
      const srcLower = source.toLowerCase();
      if (
        (activeDragon?.id === 'emerald' && (srcLower.includes('tile-collect') || srcLower.includes('kingdom') || srcLower.includes('realm-taxes'))) ||
        (activeDragon?.id === 'ember' && (srcLower.includes('dungeon') || srcLower.includes('battle') || srcLower.includes('boss'))) ||
        (activeDragon?.id === 'astral' && (srcLower.includes('airship') || srcLower.includes('voyage')))
      ) {
        bonusAmount += Math.max(1, Math.floor(amount * 0.10));
      }
    } catch {}

    const totalAmount = amount + bonusAmount;

    // Add gold using the unified service (handles validation and syncing)
    addToCharacterStat('gold', totalAmount, source);

    // Log transaction to database for audit trail
    const newBalance = currentStats.gold + amount;
    await logGoldTransaction(amount, newBalance, 'gain', source, metadata);

    // Emit kingdom event for tracking weekly progress
    emitGoldGained(amount, source);

    // Only create notification for non-achievement sources
    if (!source.startsWith('achievement-')) {
      createGoldGainedNotification(amount, source);
    }

    // Dispatch gold gain event for perk bonuses
    const goldGainEvent = new CustomEvent("gold-gain", {
      detail: { amount, source }
    });
    window.dispatchEvent(goldGainEvent);

    // Show improved toast notification for achievements
    const achievementId = getAchievementIdFromSource(source);
    const achievementMessage = achievementId ? getAchievementMessage(achievementId) : null;

    // Suppress duplicate, background, autopilot, or startup toasts so opening the app never pops a gold toaster
    const isStartupWindow =
      typeof performance !== 'undefined' && performance.now() < 4500;
    const isSilent =
      metadata?.silent === true ||
      isStartupWindow ||
      source === 'realm-taxes' ||
      source === 'autopilot-harvest' ||
      source.startsWith('autopilot-') ||
      source.startsWith('citizen-collect:') ||
      source.startsWith('passive-') ||
      source.startsWith('offline-') ||
      source === 'pet-passive' ||
      source.startsWith('quest-');

    if (achievementMessage) {
      toast({
        title: achievementMessage.title,
        description: achievementMessage.description,
        duration: 3000,
      });
    } else if (!isSilent) {
      const isMuted = typeof window !== 'undefined' && localStorage.getItem("mute-gold-toasts") === "true";
      const isBatchable =
        source === 'kingdom-tile-reward' ||
        source.startsWith('tile-collect:') ||
        source.startsWith('citizen-collect:') ||
        source.startsWith('autopilot-collect:') ||
        source === 'sheep-shave' ||
        source === 'penguin-play';

      if (isBatchable) {
        if (!isMuted) {
          queueAggregatedGoldToast(totalAmount, source);
        }
      } else {
        const cleanName = formatCleanName(source.replace(/^[^:]+:/, '')).toLowerCase();
        const title = source.startsWith('achievement-') ? "Achievement reward" : "Gold received";
        const description = cleanName && !cleanName.includes('autopilot')
          ? `+${totalAmount.toLocaleString()} gold from ${cleanName}.`
          : `+${totalAmount.toLocaleString()} gold added to your treasury.`;
        dedupedToast(`gold-${source}`, { title, description, duration: 2400, windowMs: 2000 });
      }
    }

    return { ...currentStats, gold: currentStats.gold + amount };
  } catch (error) {
    logger.error("Error managing gold:", error);
    return null;
  }
}

export async function spendGold(amount: number, source: string, metadata?: any) {
  try {
    // Get current stats using the character stats manager
    const currentStats = getCharacterStats();
    const cleanReason = formatCleanName(source).toLowerCase() || 'purchase';

    // Check if player has enough gold
    if (currentStats.gold < amount) {
      toast({
        title: "Insufficient gold",
        description: `You need ${amount} gold for ${cleanReason}. You currently have ${currentStats.gold} gold.`,
        variant: "destructive",
      });
      return false;
    }

    // Subtract gold from stats using synchronous update for immediate effect
    addToCharacterStat('gold', -amount, source);

    // Log transaction to database for audit trail
    const newBalance = currentStats.gold - amount;

    try {
      await logGoldTransaction(-amount, newBalance, 'spend', source, metadata);
    } catch (error) {
      logger.warn('[Gold Manager] Failed to log transaction, but continuing:', error);
    }

    // Emit kingdom event for tracking weekly progress (negative amount)
    emitGoldGained(-amount, source);

    // Dispatch gold spend event for perk bonuses
    const goldSpendEvent = new CustomEvent("gold-spend", {
      detail: { amount, source }
    });
    window.dispatchEvent(goldSpendEvent);

    // Show toast notification unless caller explicitly suppresses it to avoid stacked duplicate toasts
    if (!metadata?.silent) {
      toast({
        title: "Gold spent",
        description: `-${amount} gold for ${cleanReason}`,
      });
    }

    return true;
  } catch (error) {
    logger.error("[Gold Manager] Error spending gold:", error);
    return false;
  }
}

export function hasEnoughGold(amount: number): boolean {
  try {
    const stats = getCharacterStats();
    return stats.gold >= amount;
  } catch (error) {
    logger.error("Error checking gold balance:", error);
    return false;
  }
}

const GOLD_LEDGER_LOCAL_KEY = 'thrivehaven_gold_ledger_v1';
const GOLD_LEDGER_PREF_KEY = 'gold_transactions_ledger';

export interface GoldLedgerEntry {
  id: string;
  transaction_type: 'gain' | 'spend';
  amount: number;
  balance_after: number;
  source: string;
  description: string;
  created_at: string;
}

export function getLocalGoldLedger(): GoldLedgerEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(GOLD_LEDGER_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Log gold transactions to local + cloud ledger so Treasury flow ledger stays populated
async function logGoldTransaction(
  amount: number,
  balanceAfter: number,
  transactionType: 'gain' | 'spend',
  source: string,
  metadata?: any
) {
  try {
    const absAmount = Math.abs(Math.round(amount));
    if (absAmount > 0 && typeof window !== 'undefined') {
      const cleanSource = formatCleanName(source.replace(/^[^:]+:/, '')) || source;
      const entry: GoldLedgerEntry = {
        id: `gl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        transaction_type: transactionType,
        amount: absAmount,
        balance_after: Math.round(balanceAfter),
        source: cleanSource,
        description:
          metadata?.description ||
          (transactionType === 'gain'
            ? `Earned from ${cleanSource.toLowerCase()}`
            : `Spent on ${cleanSource.toLowerCase()}`),
        created_at: new Date().toISOString(),
      };
      const next = [entry, ...getLocalGoldLedger()].slice(0, 100);
      try {
        localStorage.setItem(GOLD_LEDGER_LOCAL_KEY, JSON.stringify(next));
      } catch {}
      window.dispatchEvent(new CustomEvent('gold-ledger-update'));
      import('@/lib/user-preferences-manager')
        .then(({ setUserPreference }) => setUserPreference(GOLD_LEDGER_PREF_KEY, next))
        .catch(() => {});
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    fetchWithAuth('/api/gold-transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        amount,
        balanceAfter,
        transactionType,
        source,
        metadata
      }),
    }).then(() => {
      clearTimeout(timeoutId);
    }).catch(() => {
      clearTimeout(timeoutId);
    });
  } catch {}
} 