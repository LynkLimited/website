import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

type Item = { q: string; a: string; known: boolean };
const catalogues = { en, rw, fr } as Record<string, { faq: { items?: Item[] } }>;
const UNKNOWN = "We'll share this before launch.";

describe('faq.items', () => {
  it('asks the plan’s seven questions, in the plan’s order', () => {
    expect((en.faq.items as Item[]).map((i) => i.q)).toEqual([
      'Is Lynk a bank?',
      'Who holds my money?',
      'How much do I need to start?',
      'What is a circle?',
      'What does it cost?',
      'When do you launch?',
      'Which languages?',
    ]);
  });

  it('uses the fixed answers, and marks the three business facts as not known yet', () => {
    const items = en.faq.items as Item[];
    expect(items[1].a).toBe(
      "At launch, licensed partners will hold your money, never Lynk. We'll name them here once agreements are signed.",
    );
    expect(items.filter((i) => i.a === UNKNOWN).map((i) => i.q)).toEqual([
      'How much do I need to start?',
      'What does it cost?',
      'When do you launch?',
    ]);
    expect(items.map((i) => i.known)).toEqual([true, true, false, true, false, false, true]);
  });

  it.each(['rw', 'fr'])('%s has the same seven items with the same known flags', (locale) => {
    const items = catalogues[locale].faq.items!;
    expect(items).toHaveLength(7);
    expect(items.map((i) => i.known)).toEqual((en.faq.items as Item[]).map((i) => i.known));
    const unknown = items.filter((i) => !i.known).map((i) => i.a);
    // The three "not yet" answers are one sentence, said the same way each time.
    expect(new Set(unknown).size).toBe(1);
    for (const i of items) {
      expect(i.q.trim()).not.toBe('');
      expect(i.a.trim()).not.toBe('');
    }
  });

  it('never calls Lynk a bank, licensed, regulated or certified, and promises no returns', () => {
    for (const items of Object.values(catalogues).map((c) => c.faq.items!)) {
      for (const { a } of items) {
        expect(a).not.toMatch(/\b(regulated|certified|guaranteed|risk[- ]free)\b/i);
      }
    }
    const answers = (en.faq.items as Item[]).map((i) => i.a);
    expect(answers[0]).toMatch(/^No\. Lynk is a technology company, not a bank\./);
    // "licensed" appears only in the fixed "Who holds my money?" answer, about partners.
    expect(answers.filter((a) => /licen[cs]ed/i.test(a))).toEqual([answers[1]]);
  });
});
