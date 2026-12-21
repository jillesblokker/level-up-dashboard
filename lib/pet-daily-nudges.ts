/**
 * Short, actionable daily pet nudges that mention fellow Thrivehaven beings
 * and link straight to the relevant page/tab.
 *
 * Copy rules: short, dry British charm, sentence case, zero em dashes, zero emojis.
 */

export interface PetDailyNudge {
  id: string;
  text: string;
  href: string;
  ctaLabel: string;
  mentionedBeing: string;
}

export interface PetNudgeContext {
  speakerName?: string | undefined;
  collectableTaxesCount?: number | undefined;
  hasHarvestReadyCitizens?: boolean | undefined;
  now?: Date | undefined;
}

function isDailyChestClaimedToday(now: Date): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem('claimed_packs_timestamps');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const ts = parsed?.free_daily;
    if (!ts) return false;
    return new Date(ts).toDateString() === now.toDateString();
  } catch {
    return false;
  }
}

function hasActiveAirshipVoyage(now: Date): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem('active_expeditions');
    if (!raw) return false;
    const exp = JSON.parse(raw);
    return Boolean(exp?.active && exp?.endTime && exp.endTime > now.getTime());
  } catch {
    return false;
  }
}

function hasActivePotionBuff(now: Date): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem('active-potion-perks');
    if (!raw) return false;
    const perks = JSON.parse(raw);
    return Object.values(perks || {}).some((p: any) => p?.expiresAt && new Date(p.expiresAt).getTime() > now.getTime());
  } catch {
    return false;
  }
}

export function getRelevantPetNudges(ctx: PetNudgeContext = {}): PetDailyNudge[] {
  const now = ctx.now ?? new Date();
  const speaker = (ctx.speakerName || '').trim().toLowerCase();
  const hour = now.getHours();
  const voyageActive = hasActiveAirshipVoyage(now);
  const chestClaimed = isDailyChestClaimedToday(now);
  const potionActive = hasActivePotionBuff(now);

  const candidates: PetDailyNudge[] = [
    {
      id: 'tavern-dice',
      text: 'Blizzey told me she feels lucky today. Up for a game of dice?',
      href: '/social?tab=tavern-dice',
      ctaLabel: 'Play dice',
      mentionedBeing: 'blizzey',
    },
    {
      id: 'voyages',
      text: voyageActive
        ? 'Divero says your voyage is making great progress.'
        : 'Divero says the airship is moored and waiting for a voyage.',
      href: '/kingdom?tab=airship',
      ctaLabel: 'Open harbor',
      mentionedBeing: 'divero',
    },
    {
      id: 'citizens',
      text: ctx.hasHarvestReadyCitizens
        ? 'Buldour says your citizens have supplies ready and could use a meal.'
        : "Buldour gets grumpy on an empty stomach. Don't forget to feed your citizens.",
      href: '/kingdom?tab=citizens',
      ctaLabel: 'Visit citizens',
      mentionedBeing: 'buldour',
    },
    {
      id: 'dungeon',
      text: 'Flamio is itching for a fight. Battles await in the dungeon.',
      href: '/dungeon',
      ctaLabel: 'Enter dungeon',
      mentionedBeing: 'flamio',
    },
    {
      id: 'hatchery',
      text: 'Drakon swears he heard a dragon egg hatching. Best check the hatchery.',
      href: '/daily-hub?tab=sanctuary',
      ctaLabel: 'Check hatchery',
      mentionedBeing: 'drakon',
    },
    {
      id: 'pets',
      text: 'Wooly Sheep hinted that a Golden apple would be lovely today.',
      href: '/character?tab=pets',
      ctaLabel: 'Visit pets',
      mentionedBeing: 'wooly',
    },
    {
      id: 'challenges',
      text: "Sparky reckons you're close on a weekly challenge.",
      href: '/quests?tab=challenges',
      ctaLabel: 'View challenges',
      mentionedBeing: 'sparky',
    },
    {
      id: 'alliance-raid',
      text: 'Rockie says your allies are chipping away at the Titan Wyrm.',
      href: '/social',
      ctaLabel: 'Join allies',
      mentionedBeing: 'rockie',
    },
  ];

  if (!chestClaimed) {
    candidates.push({
      id: 'daily-chest',
      text: 'Turtoisy is guarding your free daily chest. Refuses to peek.',
      href: '/market?tab=mystic-shop',
      ctaLabel: 'Claim chest',
      mentionedBeing: 'turtoisy',
    });
  }

  if ((ctx.collectableTaxesCount ?? 0) > 0) {
    candidates.push({
      id: 'kingdom-taxes',
      text: 'Valerion says the tax coffers are rattling in the courtyard.',
      href: '/kingdom',
      ctaLabel: 'Collect taxes',
      mentionedBeing: 'valerion',
    });
  }

  if (!potionActive) {
    candidates.push({
      id: 'alchemy',
      text: 'Oaky lit the Apotheca stove. Fancy brewing a potion?',
      href: '/kingdom?tab=alchemy',
      ctaLabel: 'Open Apotheca',
      mentionedBeing: 'oaky',
    });
  }

  if (hour >= 18) {
    candidates.push({
      id: 'chronicle',
      text: 'Happy Penguin left a clean page open in your Chronicle.',
      href: '/chronicle',
      ctaLabel: 'Open Chronicle',
      mentionedBeing: 'penguin',
    });
  }

  // Never let a creature gossip about itself in the third person
  const filtered = speaker
    ? candidates.filter((n) => !speaker.includes(n.mentionedBeing))
    : candidates;

  return filtered.length > 0 ? filtered : candidates;
}

export function pickPetDailyNudge(
  ctx: PetNudgeContext = {},
  seed?: number
): PetDailyNudge {
  const pool = getRelevantPetNudges(ctx);
  const idx =
    typeof seed === 'number'
      ? Math.abs(seed) % pool.length
      : Math.floor(Math.random() * pool.length);
  return pool[idx] ?? pool[0]!;
}
