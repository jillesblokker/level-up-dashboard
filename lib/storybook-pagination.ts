export interface TaleBookPage {
  kind: 'opening' | 'story' | 'outcome';
  paragraphs: string[];
  choiceVerb?: string | undefined;
  lessonMoral?: string | undefined;
}

/**
 * Splits a discovered Tale into physical book pages (~2 paragraphs per leaf)
 * so every page fits comfortably on mobile and desktop without scrolling,
 * and places the Outcome cleanly onto its own dedicated final page.
 */
export function buildTaleBookPages(
  narrativeText: string,
  resolutionText: string,
  choiceVerb?: string,
  lessonMoral?: string
): TaleBookPage[] {
  const openingParagraphs = narrativeText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const resolutionParagraphs = resolutionText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const pages: TaleBookPage[] = [];

  if (openingParagraphs.length > 0) {
    // Page 1 holds title + portraits + first 2 short paragraphs (or 1 if very long)
    const firstWordCount = openingParagraphs[0]!.split(/\s+/).length;
    const secondWordCount = openingParagraphs[1]?.split(/\s+/).length ?? 0;
    const page1Count =
      openingParagraphs.length > 1 && firstWordCount + secondWordCount <= 95 ? 2 : 1;

    pages.push({
      kind: 'opening',
      paragraphs: openingParagraphs.slice(0, page1Count),
    });

    // Spread remaining opening paragraphs across subsequent story leaves (~2 paragraphs / ~120 words per leaf)
    let cursor = page1Count;
    while (cursor < openingParagraphs.length) {
      const p1 = openingParagraphs[cursor]!;
      const p2 = openingParagraphs[cursor + 1];
      const w1 = p1.split(/\s+/).length;
      const w2 = p2 ? p2.split(/\s+/).length : 0;

      if (p2 && w1 + w2 <= 130) {
        pages.push({
          kind: 'story',
          paragraphs: [p1, p2],
        });
        cursor += 2;
      } else {
        pages.push({
          kind: 'story',
          paragraphs: [p1],
        });
        cursor += 1;
      }
    }
  }

  // Dedicated Outcome page (never merged onto a story opening page)
  if (resolutionParagraphs.length > 0 || choiceVerb || lessonMoral) {
    pages.push({
      kind: 'outcome',
      paragraphs: resolutionParagraphs,
      choiceVerb,
      lessonMoral,
    });
  }

  return pages;
}
