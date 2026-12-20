import { describe, expect, it } from 'vitest';
import { privacy } from '@/content/legal/privacy';
import { terms } from '@/content/legal/terms';
import { LEGAL_UPDATED, type LegalBlock, type LegalDoc } from '@/content/legal/types';
import { formatDate } from '@/lib/format';

/**
 * The privacy notice and the terms (R84). Daniel: "draft out a proper page... Don't say, oh, this
 * is a demo or anything like that. Treat this as a proper product."
 */

const LOCALES = ['en', 'fr', 'rw'] as const;
const DOCS = { privacy, terms } as const;
const tokens = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
const blockText = (b: LegalBlock) => (typeof b === 'string' ? [b] : b.list);
const allText = (d: LegalDoc) => [
  d.title,
  d.summary,
  ...d.sections.flatMap((s) => [s.heading, ...s.body.flatMap(blockText)]),
];

describe('legal documents', () => {
  for (const [name, doc] of Object.entries(DOCS)) {
    it(`${name}: every language has the same sections, blocks and links, none empty`, () => {
      const shape = (d: LegalDoc) =>
        d.sections.map((s) => ({
          id: s.id,
          body: s.body.map((b) => (typeof b === 'string' ? tokens(b) : b.list.map(tokens))),
        }));
      for (const l of LOCALES) {
        expect(shape(doc[l]), l).toEqual(shape(doc.en));
        expect(tokens(doc[l].summary), l).toEqual(tokens(doc.en.summary));
        for (const t of allText(doc[l])) expect(t.trim(), l).not.toBe('');
      }
      expect(doc.en.sections.length).toBeGreaterThanOrEqual(8);
    });

    it(`${name}: reads as the real thing, with no draft or demo wording`, () => {
      for (const l of LOCALES) {
        for (const t of allText(doc[l])) {
          expect(t, l).not.toMatch(
            /draft|demo|placeholder|lorem|TODO|finalised before launch|brouillon|ébauche|igitabo cy'ibanze|example\.com/i,
          );
          // Only the known links: mail, phone, address and the other document.
          for (const k of tokens(t))
            expect(['email', 'phone', 'address', 'privacy', 'terms']).toContain(k);
        }
      }
    });
  }

  it('privacy: names the controller, the law, the regulator, and how to use your rights', () => {
    for (const l of LOCALES) {
      const d = privacy[l];
      const section = (id: string) => d.sections.find((s) => s.id === id)!;
      const text = (id: string) => section(id).body.flatMap(blockText).join(' ');
      expect(tokens(text('who-we-are'))).toEqual(['email', 'phone', 'address']);
      expect(text('rights')).toContain('058/2021');
      expect(text('rights')).toContain('NCSA');
      expect(tokens(text('rights'))).toContain('email');
      // R104: the list lives in a Google Sheet, so the notice no longer says where it is kept.
      // Daniel: "remove the where its stored then. since it is a marketing waitlist".
      expect(d.sections.map((s) => s.id)).not.toContain('where');
      expect(allText(d).join(' ')).not.toMatch(
        /stored in Rwanda|conservées au Rwanda|abikwa mu Rwanda/i,
      );
      expect(section('kept').body.length).toBeGreaterThanOrEqual(1);
      expect(tokens(text('contact'))).toContain('terms');
    }
  });

  it('terms: Rwandan law, not a bank, no advice, examples are examples', () => {
    for (const l of LOCALES) {
      const d = terms[l];
      const text = (id: string) =>
        d.sections
          .find((s) => s.id === id)!
          .body.flatMap(blockText)
          .join(' ');
      expect(text('law')).toMatch(/Rwanda/);
      expect(text('lynk')).toMatch(/bank|banque|banki/i);
      expect(text('not-advice').length).toBeGreaterThan(80);
      expect(tokens(d.summary)).toEqual(['privacy']);
    }
  });

  it('carries one date, written the way each language writes it', () => {
    expect(LEGAL_UPDATED).toBe('2026-12-20');
    expect(formatDate(LEGAL_UPDATED, 'en')).toBe('20 December 2026');
    expect(formatDate(LEGAL_UPDATED, 'fr')).toBe('20 décembre 2026');
    expect(formatDate(LEGAL_UPDATED, 'rw')).toBe('20 Ukuboza 2026');
  });
});
