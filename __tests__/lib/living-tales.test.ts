import fs from 'fs';
import path from 'path';
import { STORY_ADVENTURES } from '@/components/storybook/stories-data';
import {
  generateRealmTaleSpawns,
  getActiveMonthlyWindow,
  getUndiscoveredAnimalTale,
} from '@/lib/realm-tale-encounters';
import { buildTaleBookPages } from '@/lib/storybook-pagination';

describe('Living Tales 50-Tale Collection, Cadence & Pagination', () => {
  it('contains 50 unique tales with valid portrait images, blind choices, and zero em dashes', () => {
    expect(STORY_ADVENTURES.length).toBe(50);

    const seenIds = new Set<string>();
    const publicDir = path.join(process.cwd(), 'public');

    for (const story of STORY_ADVENTURES) {
      expect(seenIds.has(story.id)).toBe(false);
      seenIds.add(story.id);

      // Zero em dashes anywhere in narrative, title, rumor, or choices
      expect(story.title).not.toContain('—');
      expect(story.narrativeText).not.toContain('—');
      expect(story.rumorHint || '').not.toContain('—');

      // Avatar & character images must exist on disk
      const avatarPath = path.join(publicDir, story.avatarImage.replace(/^\//, ''));
      expect(fs.existsSync(avatarPath)).toBe(true);
      for (const ch of story.characters) {
        const chPath = path.join(publicDir, ch.image.replace(/^\//, ''));
        expect(fs.existsSync(chPath)).toBe(true);
      }

      expect(story.choices.length).toBeGreaterThanOrEqual(2);
      for (const choice of story.choices) {
        expect(choice.verb).not.toContain('—');
        expect(choice.label).not.toContain('—');
        expect(choice.resolutionText).not.toContain('—');
        expect(choice.lessonMoral).not.toContain('—');
        // Choices must stay blind (no gold/virtue spoilers)
        expect(choice.verb).not.toMatch(/\+\d+\s*(g|gold|xp|virtue)/i);
        expect(choice.label).not.toMatch(/\+\d+\s*(g|gold|xp|virtue)/i);
      }
    }
  });

  it('triggers Penguin vs. summer grass directly from Penguino and excludes animal tales from random spawns', () => {
    const firstPenguinTale = getUndiscoveredAnimalTale('penguin', []);
    expect(firstPenguinTale?.id).toBe('story-penguin-walk');

    const secondPenguinTale = getUndiscoveredAnimalTale('penguin', ['story-penguin-walk']);
    expect(secondPenguinTale?.id).toBe('story-penguino-fish-tax');

    const noMorePenguinTales = getUndiscoveredAnimalTale('penguin', [
      'story-penguin-walk',
      'story-penguino-fish-tax',
    ]);
    expect(noMorePenguinTales).toBeNull();

    const grid = [
      [{ type: 'grass' }, { type: 'forest' }, { type: 'road' }],
      [{ type: 'ice' }, { type: 'grass' }, { type: 'sand' }],
    ];
    const spawns = generateRealmTaleSpawns(grid, 'user-1', [], '2026-12-22');
    for (const s of spawns) {
      expect(s.story.spawnCadence).not.toBe('animal');
    }
  });

  it('spawns monthly rare tales only inside their 3-day monthly windows and caps total spawns at 2', () => {
    expect(getActiveMonthlyWindow(1)).toBe(1);
    expect(getActiveMonthlyWindow(5)).toBeNull();
    expect(getActiveMonthlyWindow(9)).toBe(2);
    expect(getActiveMonthlyWindow(16)).toBe(3);
    expect(getActiveMonthlyWindow(23)).toBe(4);
    expect(getActiveMonthlyWindow(28)).toBeNull();

    const grid = [
      [{ type: 'grass' }, { type: 'forest' }, { type: 'road' }, { type: 'sand' }],
      [{ type: 'ice' }, { type: 'grass' }, { type: 'road' }, { type: 'forest' }],
    ];

    // Inside Window 1 (day 2): should include a monthly tale and cap at 2 total
    const inWindowSpawns = generateRealmTaleSpawns(grid, 'user-42', [], '2026-12-02');
    expect(inWindowSpawns.length).toBeLessThanOrEqual(2);
    expect(inWindowSpawns.some((s) => s.cadence === 'monthly')).toBe(true);

    // Outside any monthly window (day 5): zero monthly tales should spawn
    const offWindowSpawns = generateRealmTaleSpawns(grid, 'user-42', [], '2026-12-05');
    expect(offWindowSpawns.length).toBeLessThanOrEqual(2);
    expect(offWindowSpawns.some((s) => s.cadence === 'monthly')).toBe(false);
  });

  it('splits multi-paragraph tales into balanced book leaves with a dedicated Outcome page', () => {
    const sample = STORY_ADVENTURES[0]!;
    const choice = sample.choices[0]!;
    const pages = buildTaleBookPages(
      sample.narrativeText,
      choice.resolutionText,
      choice.verb,
      choice.lessonMoral
    );

    expect(pages.length).toBeGreaterThanOrEqual(3);
    expect(pages[0]?.kind).toBe('opening');
    expect(pages[pages.length - 1]?.kind).toBe('outcome');
    expect(pages[pages.length - 1]?.choiceVerb).toBe(choice.verb);
    expect(pages[pages.length - 1]?.lessonMoral).toBe(choice.lessonMoral);
  });
});
