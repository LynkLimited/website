import { withBase } from '@/lib/base-path';
import type { ReactNode } from 'react';
import { DownloadSimple } from '@phosphor-icons/react/ssr';
import { LogoMark, wordTone, type LogoVariant } from '@/components/brand/Logo';
import { COLOURS, FILES, pressKit } from '@/content/pages/press-kit';
import type { Locale } from '@/i18n/routing';
import { fill } from '@/lib/fill';
import { contactLinks, inlineLink, PageFrame } from './PageFrame';

/** The logo at display size: the Logo lockup's proportions (Logo.tsx), set in ems. */
function BigLogo({ variant }: { variant: LogoVariant }) {
  return (
    <span
      role="img"
      aria-label="Lynk"
      className="inline-flex items-center gap-[0.38em] text-[clamp(2.25rem,5vw,3.25rem)]"
    >
      <LogoMark variant={variant} className="h-[1em] w-auto -translate-y-[0.06em]" />
      <span
        aria-hidden="true"
        className={`leading-none font-bold tracking-[-0.02em] ${wordTone(variant)}`}
      >
        lynk
      </span>
    </span>
  );
}

/** One part of the kit: its heading in a narrow column from 1024px, the content beside it. */
function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="grid gap-6 border-t border-line pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-16"
    >
      <h2 id={`${id}-title`} className="text-card font-bold [font-stretch:82%] text-ink">
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}

/**
 * The press kit (R96). Daniel: "our assets... our logo and all of that, explaining that it's a
 * smile". Who Lynk is, the logo and its story (shown on light, on dark, and tilted into the smile),
 * the files, the colours with their codes, how to use the logo, and who to ask.
 */
export function PressKit({ locale }: { locale: Locale }) {
  const c = pressKit[locale];
  return (
    <PageFrame title={c.title} lead={c.lead}>
      <div className="flex flex-col gap-16">
        <Part id="about" title={c.about.title}>
          <div
            data-boilerplate=""
            className="text-body-fluid flex max-w-[62ch] flex-col gap-4 text-body"
          >
            {c.about.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Part>

        <Part id="logo" title={c.logo.title}>
          <h3 className="text-body-fluid font-semibold text-ink">{c.logo.storyTitle}</h3>
          <div className="text-body-fluid mt-2 flex max-w-[62ch] flex-col gap-3 text-body">
            {c.logo.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {(
              [
                [
                  'light',
                  c.logo.onLight,
                  'border border-line bg-white',
                  <BigLogo key="l" variant="onLight" />,
                ],
                ['dark', c.logo.onDark, 'bg-green-950', <BigLogo key="d" variant="onDark" />],
                [
                  'smile',
                  c.logo.smile,
                  'bg-green-50',
                  <LogoMark key="s" variant="onLight" className="h-16 w-auto -rotate-45 sm:h-20" />,
                ],
              ] as const
            ).map(([tone, caption, surface, art]) => (
              <figure key={tone} data-logo-tile={tone}>
                <div
                  className={`grid aspect-[16/9] place-items-center rounded-2xl sm:aspect-[4/3] ${surface}`}
                >
                  {art}
                </div>
                <figcaption className="text-small mt-2.5 text-muted">{caption}</figcaption>
              </figure>
            ))}
          </div>
        </Part>

        <Part id="downloads" title={c.downloads.title}>
          <ul className="border-t border-line">
            {FILES.map((f) => (
              <li key={f.id} className="border-b border-line">
                <a
                  href={withBase(f.href)}
                  download=""
                  className="group focus-ring flex items-center gap-4 rounded-sm py-4"
                >
                  <span
                    className={`grid h-14 w-24 shrink-0 place-items-center rounded-lg ${f.dark ? 'bg-green-950' : 'border border-line bg-white'}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export, the file itself */}
                    <img
                      src={withBase(f.href)}
                      alt=""
                      width={f.width}
                      height={f.height}
                      loading="lazy"
                      decoding="async"
                      className="max-h-8 w-auto max-w-20"
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-body-fluid font-medium text-ink decoration-green-500 decoration-2 underline-offset-4 group-hover:underline">
                      {c.downloads.files[f.id]}
                    </span>
                    <span className="text-small text-muted">
                      {f.format} · {f.width} × {f.height}
                    </span>
                  </span>
                  <DownloadSimple size={20} aria-hidden="true" className="shrink-0 text-ink" />
                </a>
              </li>
            ))}
          </ul>
        </Part>

        <Part id="colours" title={c.colours.title}>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {COLOURS.map((col) => (
              <li key={col.id} data-swatch="">
                <div
                  data-chip=""
                  className={`aspect-[4/3] rounded-xl ${col.chip} ${col.id === 'mint' ? 'border border-line' : ''}`}
                />
                <p className="text-body-fluid mt-3 font-medium text-ink">
                  {c.colours.names[col.id]}
                </p>
                <p data-hex="" translate="no" className="text-small text-body">
                  {col.hex}
                </p>
                <p translate="no" className="text-small text-muted">
                  {col.hsl}
                </p>
              </li>
            ))}
          </ul>
        </Part>

        <Part id="usage" title={c.usage.title}>
          <ul className="text-body-fluid flex max-w-[62ch] list-disc flex-col gap-2.5 pl-5 text-body marker:text-muted">
            {c.usage.items.map((item) => (
              <li key={item} className="pl-1">
                {item}
              </li>
            ))}
          </ul>
        </Part>

        <Part id="contact" title={c.contact.title}>
          <p data-press-contact="" className="text-body-fluid max-w-[62ch] text-body">
            {fill(c.contact.body, {
              ...contactLinks,
              press: (
                <a href={withBase(`/${locale}/press/`)} className={inlineLink}>
                  {c.contact.press}
                </a>
              ),
            })}
          </p>
        </Part>
      </div>
    </PageFrame>
  );
}
