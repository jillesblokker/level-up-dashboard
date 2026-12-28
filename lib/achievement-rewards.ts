import { logger } from "@/lib/logger";
import { gainGold } from "@/lib/gold-manager"
import { gainExperience } from "@/lib/experience-manager"
import { notificationService } from "@/lib/notification-service"
import { toast } from "@/components/ui/use-toast"
import { triggerFestivalBurst } from "@/lib/festival-celebration"

// Achievement reward tiers based on creature ID
// Tier 1 (000, 001, 004, 007, 010, etc.): 20 gold, 25 exp
// Tier 2 (002, 005, 008, 011, etc.): 40 gold, 50 exp  
// Tier 3 (003, 006, 009, 012, etc.): 60 gold, 100 exp

export function calculateAchievementRewards(creatureId: string): { gold: number; experience: number } {
  const id = parseInt(creatureId);
  
  // Determine tier based on the last digit pattern
  const lastDigit = id % 10;
  
  if (lastDigit === 0 || lastDigit === 1 || lastDigit === 4 || lastDigit === 7) {
    // Tier 1: Basic achievements
    return { gold: 20, experience: 25 };
  } else if (lastDigit === 2 || lastDigit === 5 || lastDigit === 8) {
    // Tier 2: Intermediate achievements
    return { gold: 40, experience: 50 };
  } else if (lastDigit === 3 || lastDigit === 6 || lastDigit === 9) {
    // Tier 3: Advanced achievements
    return { gold: 60, experience: 100 };
  }
  
  // Default fallback
  return { gold: 20, experience: 25 };
}

export function grantAchievementRewards(creatureId: string, creatureName: string) {
  const rewards = calculateAchievementRewards(creatureId);
  const displayName = creatureName && !/^\d+$/.test(creatureName.trim()) ? creatureName : `Creature #${creatureId}`;
  
  // Grant gold silently so we show one rich celebration instead of a dry "for reward 019" toast
  gainGold(rewards.gold, `achievement-${creatureId}`, { silent: true });
  gainExperience(rewards.experience, `achievement-${creatureId}`, 'achievement');

  if (typeof window !== 'undefined') {
    triggerFestivalBurst('small');
    toast({
      title: `Discovered ${displayName}!`,
      description: `Claimed +${rewards.gold} gold and +${rewards.experience} exp for your collection.`,
    });
  }
  
  // Create a single combined notification for achievement, gold, and experience
  notificationService.addNotification(
    "New achievement",
    `You've discovered ${displayName}! You earned ${rewards.gold} gold and ${rewards.experience} experience!`,
    "achievement",
    "high",
    {
      label: "View achievements",
      href: "/achievements",
    }
  );
  
  logger.debug(`Achievement reward granted for ${displayName}: ${rewards.gold} gold, ${rewards.experience} exp`);
} 