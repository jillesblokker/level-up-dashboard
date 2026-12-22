import { evaluateStoryChoiceOutcome } from '@/lib/storybook-manager';
import { generateRealmTaleSpawns } from '@/lib/realm-tale-encounters';
import { STORY_ADVENTURES } from '@/components/storybook/stories-data';

describe('Living World Tales & risk outcomes', () => {
  it('evaluates riskRoll choices into Great on success and Disaster with penalty on failure', () => {
    const flamioTale = STORY_ADVENTURES.find((s) => s.id === 'story-flamio-sleep')!;
    const riskyChoice = flamioTale.choices.find((c) => c.id === 'choice-midnight-forge')!;
    expect(riskyChoice.riskRoll).toBeDefined();

    const win = evaluateStoryChoiceOutcome(riskyChoice, 0.1);
    expect(win.outcomeTier).toBe('great');
    expect(win.goldDelta).toBeGreaterThan(0);
    expect(win.virtuePoints).toBeGreaterThan(0);

    const lose = evaluateStoryChoiceOutcome(riskyChoice, 0.9);
    expect(lose.outcomeTier).toBe('disaster');
    expect(lose.goldDelta).toBeLessThan(0);
    expect(lose.virtuePoints).toBe(0);
  });

  it('evaluates bad choices with zero gold and disaster choices with negative gold', () => {
    const leafTale = STORY_ADVENTURES.find((s) => s.id === 'story-leaf-tidy')!;
    const badChoice = leafTale.choices.find((c) => c.id === 'choice-hide-bed')!;
    const badResult = evaluateStoryChoiceOutcome(badChoice);
    expect(badResult.outcomeTier).toBe('bad');
    expect(badResult.goldDelta).toBe(0);

    const sparkyTale = STORY_ADVENTURES.find((s) => s.id === 'story-sparky-pace')!;
    const disasterChoice = sparkyTale.choices.find((c) => c.id === 'choice-sprint-fast')!;
    const disasterResult = evaluateStoryChoiceOutcome(disasterChoice);
    expect(disasterResult.outcomeTier).toBe('disaster');
    expect(disasterResult.goldDelta).toBe(-15);
  });

  it('spawns up to 2 undiscovered Tale creatures on distinct walkable Realm tiles', () => {
    const grid = [
      [{ type: 'mountain' }, { type: 'grass' }, { type: 'forest' }],
      [{ type: 'city' }, { type: 'road' }, { type: 'grass' }],
    ];

    const spawns = generateRealmTaleSpawns(grid, 'user-42', ['story-sparky-pace'], '2026-12-22', [{ x: 1, y: 0 }]);
    expect(spawns).toHaveLength(2);
    expect(spawns.map((s) => s.story.id)).not.toContain('story-sparky-pace');
    expect(spawns.every((s) => !(s.x === 1 && s.y === 0))).toBe(true);
    expect(new Set(spawns.map((s) => `${s.x},${s.y}`)).size).toBe(2);
  });

  it('contains zero em dashes across all Tale narratives, choices, and resolutions', () => {
    for (const story of STORY_ADVENTURES) {
      expect(story.narrativeText).not.toContain('—');
      expect(story.rumorHint || '').not.toContain('—');
      for (const c of story.choices) {
        expect(c.label).not.toContain('—');
        expect(c.resolutionText).not.toContain('—');
        expect(c.lessonMoral).not.toContain('—');
      }
    }
  });
});
