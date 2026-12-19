import { ChatsCircle, Plus } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

/** One question. `known: false` marks a business fact with no answer yet (kept out of FAQPage data). */
export type FaqItem = { q: string; a: string; known: boolean };

/**
 * Seven native <details>, in the plan's order. No JavaScript: each opens and closes again (unlike
 * the reference's). The answer's height animates where the browser can (globals.css) and is
 * instant elsewhere and under reduced motion. Questions without a business answer yet say so.
 */
export function Faq() {
  const t = useTranslations('faq');
  const items = t.raw('items') as FaqItem[];
  return (
    <Section id="faq" labelledBy="faq-title">
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        {/*
          R77 (Daniel: "can they both have images?"): two people talking it through, under the
          heading. Before the questions on a phone; beside them from 1024px, square so both faces
          stay in frame.
        */}
        <div className="lg:col-span-4">
          <TwoToneHeading
            id="faq-title"
            lead={t('heading')}
            reveal
            className="section-head lg:mb-10"
          />
          <figure
            data-motion=""
            data-m="photo"
            className="relative mb-10 aspect-[16/10] overflow-hidden rounded-2xl bg-green-950 sm:mb-12 lg:mb-0 lg:aspect-square"
          >
            <Picture
              name="faq-talk"
              alt={t('photo.alt')}
              sizes="(min-width: 1024px) 600px, 92vw"
              className="absolute inset-0 h-full w-full object-cover object-[45%_50%]"
            />
            {/* The hero's fall into green, so the caption reads. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--green-950)/0.75),hsl(var(--green-950)/0)_45%)]"
            />
            <figcaption className="absolute inset-x-4 bottom-3.5 flex items-center gap-2 text-[14px] leading-tight font-medium text-white lg:inset-x-5 lg:bottom-4 lg:text-[15px]">
              <ChatsCircle size={16} weight="bold" aria-hidden="true" className="shrink-0" />
              {t('photo.caption')}
            </figcaption>
          </figure>
        </div>
        {/* Soft mint rows, no dividers (R62): each question reads as its own target. */}
        <div className="flex flex-col gap-2 lg:col-span-7 lg:col-start-6">
          {items.map((item) => (
            <details key={item.q} className="faq-item group rounded-2xl bg-green-50 px-5 lg:px-6">
              <summary className="focus-ring flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 rounded-md py-4 text-lead font-medium text-ink">
                <span>{item.q}</span>
                <Plus
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-muted transition-transform duration-250 ease-in-out group-open:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <div data-faq-answer="" className="max-w-[60ch] pb-6 pr-10">
                <p className="text-body-fluid text-body">{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
