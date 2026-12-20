import { withBase } from '@/lib/base-path';
import { Heart, InstagramLogo, LinkedinLogo, TiktokLogo, XLogo } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { GiantWordmark } from '@/components/brand/GiantWordmark';
import { AppleMark, GooglePlayMark } from '@/components/brand/StoreMarks';
import { Gate } from '@/components/Gate';
import { FOOTER_ITEMS, SECTION_LABEL_KEY } from '@/components/nav/items';
import { FooterLanguages } from '@/components/nav/LanguageSwitch';
import { JoinLink } from '@/components/waitlist/JoinLink';
import { claims, type ClaimFlags } from '@/content/claims';
import { site } from '@/content/site';
import type { Locale } from '@/i18n/routing';

/**
 * Light tones of the green scale on green-950. Every pair is at least 4.5:1 as painted (the e2e
 * suite measures it): white 17.6:1, green-50 at 72% about 8.6:1, green-50 at 60% about 6.4:1.
 */
const tone = {
  heading: 'text-white',
  link: 'text-green-50/72 hover:text-white aria-[current=true]:text-white',
  small: 'text-green-50/60',
};

/**
 * 44px rows; the negative margin keeps the text on the column edge while the ring gets room.
 * Only the text colour eases: `transition-colors` would fade the focus ring in from currentColor.
 */
const linkClass = `focus-ring -mx-1.5 inline-flex min-h-11 min-w-11 items-center gap-2.5 rounded-md px-1.5 text-[0.9375rem] leading-5 font-medium transition-[color] duration-250 ease-in-out ${tone.link}`;

const SOCIAL = [
  { name: 'Instagram', href: site.social.instagram, Icon: InstagramLogo },
  { name: 'X', href: site.social.x, Icon: XLogo },
  { name: 'LinkedIn', href: site.social.linkedin, Icon: LinkedinLogo },
  { name: 'TikTok', href: site.social.tiktok, Icon: TiktokLogo },
] as const;

function Column({
  id,
  title,
  className = '',
  children,
}: {
  id: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <h2 id={id} className={`text-card font-medium ${tone.heading}`}>
        {title}
      </h2>
      <div className="mt-3 lg:mt-4">{children}</div>
    </div>
  );
}

/**
 * The site footer, after Daniel's reference (useaccrue.com, spec §19.12): its structure only,
 * in Lynk's own words and colours. Two rows of link columns, the disclaimer and credits, the
 * copyright row, then the logo set huge into the background. No waitlist form here (R52): "Join
 * the waitlist" is a link to the hero form.
 */
export function Footer({ locale, flags = claims }: { locale: Locale; flags?: ClaimFlags }) {
  const t = useTranslations();
  const home = withBase(`/${locale}/`);
  return (
    <footer
      id="site-footer"
      className="bg-green-950 text-green-50 [--focus-ring:hsl(var(--green-300))] [--rule:hsl(var(--green-50)/0.1)]"
    >
      <div className="rail pt-[clamp(64px,calc(64px+48*((100vw-360px)/920)),112px)] pb-[clamp(20px,3vw,40px)]">
        <nav aria-label={t('footer.label')}>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-y-14">
            <Column id="footer-product" title={t('footer.product')}>
              <ul aria-labelledby="footer-product" className="flex flex-col">
                {FOOTER_ITEMS.map((id) => (
                  <li key={id}>
                    <a href={`${home}#${id}`} className={linkClass}>
                      {t(`nav.${SECTION_LABEL_KEY[id]}`)}
                    </a>
                  </li>
                ))}
              </ul>
            </Column>
            <Column id="footer-company" title={t('footer.company')}>
              <ul aria-labelledby="footer-company" className="flex flex-col">
                <li>
                  <JoinLink locale={locale} className={linkClass}>
                    {t('nav.join')}
                  </JoinLink>
                </li>
                <li>
                  <a href={`mailto:${site.careersEmail}`} className={linkClass}>
                    {t('footer.careers')}
                  </a>
                </li>
                {/* R96: the blog, the press page and the press kit. */}
                {(
                  [
                    ['blog/', 'footer.blog'],
                    ['press/', 'footer.press'],
                    ['press-kit/', 'footer.pressKit'],
                  ] as const
                ).map(([path, key]) => (
                  <li key={path}>
                    <a href={`${home}${path}`} className={linkClass}>
                      {t(key)}
                    </a>
                  </li>
                ))}
              </ul>
            </Column>
            <Column id="footer-legal" title={t('footer.legal')}>
              <ul aria-labelledby="footer-legal" className="flex flex-col">
                <li>
                  <a href={`${home}privacy/`} className={linkClass}>
                    {t('footer.privacy')}
                  </a>
                </li>
                <li>
                  <a href={`${home}terms/`} className={linkClass}>
                    {t('footer.terms')}
                  </a>
                </li>
              </ul>
            </Column>
            {/* Below 360px a half column can't hold four 44px icons: the row takes the width. */}
            <Column
              id="footer-follow"
              title={t('footer.follow')}
              className="max-[359px]:col-span-2"
            >
              {/* Icons side by side (R63): each a 44px target, named for its network. The row
                  starts 12px early so the first glyph sits on the column edge. */}
              <ul aria-labelledby="footer-follow" className="-mx-3 flex flex-row flex-wrap">
                {SOCIAL.map(({ name, href, Icon }) => (
                  <li key={name}>
                    <a
                      href={href}
                      aria-label={name}
                      className={`focus-ring inline-flex size-11 items-center justify-center rounded-full transition-[color,background-color] duration-250 ease-in-out hover:bg-green-50/8 ${tone.link}`}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Column>
            {/*
              Contact (R78): the details written out, not behind a "Contact" link. Two columns'
              width until desktop, so the address keeps Daniel's two lines on a phone; on desktop
              it opens the second row. translate="no": place names and numbers stay as written.
            */}
            <Column
              id="footer-contact"
              title={t('footer.contact')}
              className="col-span-2 lg:col-span-1"
            >
              <address translate="no" className="not-italic">
                <ul aria-labelledby="footer-contact" className="flex flex-col">
                  <li>
                    <a href={`mailto:${site.contactEmail}`} className={linkClass}>
                      {site.contactEmail}
                    </a>
                  </li>
                  <li>
                    <a href={`tel:${site.contactPhone.replace(/\s/g, '')}`} className={linkClass}>
                      {site.contactPhone}
                    </a>
                  </li>
                  {/* 12px above, as each link row has: the text keeps the column's 24px beat. */}
                  <li className="pt-3 text-[0.9375rem] leading-6 font-medium text-green-50/72">
                    {site.address[0]}
                    <br />
                    {site.address[1]}
                  </li>
                </ul>
              </address>
            </Column>
            {/* Three flags and names side by side (R63) take two columns' width. */}
            <Column id="footer-language" title={t('nav.language')} className="col-span-2">
              <FooterLanguages
                locale={locale}
                labelledBy="footer-language"
                linkClassName={`${linkClass} aria-[current=true]:underline aria-[current=true]:decoration-green-400 aria-[current=true]:decoration-2 aria-[current=true]:underline-offset-[6px]`}
              />
            </Column>
            <Gate claim="appStores" flags={flags}>
              <Column id="footer-app" title={t('footer.app')} className="lg:col-start-4">
                {/*
                  One white pill for both stores, after the reference. White surface, so the dark
                  section's light ring is reset to green-700 (5.2:1 on white) and drawn inside.
                */}
                <ul
                  aria-labelledby="footer-app"
                  className="inline-flex items-center rounded-full bg-white p-1 [--focus-ring:hsl(var(--green-700))]"
                >
                  <li>
                    <a
                      href={site.appStoreUrl}
                      aria-label={t('footer.appStore')}
                      className="focus-ring inline-flex h-11 w-13 items-center justify-center rounded-full text-green-950 transition-[background-color] duration-250 ease-in-out hover:bg-green-50 focus-visible:outline-offset-[-4px]"
                    >
                      <AppleMark size={22} />
                    </a>
                  </li>
                  <li aria-hidden="true" className="h-5 w-px bg-green-950/15" />
                  <li>
                    <a
                      href={site.playStoreUrl}
                      aria-label={t('footer.playStore')}
                      className="focus-ring inline-flex h-11 w-13 items-center justify-center rounded-full text-green-950 transition-[background-color] duration-250 ease-in-out hover:bg-green-50 focus-visible:outline-offset-[-4px]"
                    >
                      <GooglePlayMark size={20} />
                    </a>
                  </li>
                </ul>
              </Column>
            </Gate>
          </div>
        </nav>

        <div
          data-footer-rule=""
          className={`text-small mt-16 border-t border-[color:var(--rule)] pt-8 lg:mt-24 ${tone.small}`}
        >
          <p className="max-w-[72ch]">{t('footer.disclaimer')}</p>
        </div>
        <div
          className={`text-small mt-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 ${tone.small}`}
        >
          <p>
            {t('footer.copyright', {
              year: String(new Date().getFullYear()),
              legalName: site.legalName,
              tin: site.tin,
            })}
          </p>
          <p data-made-in="">
            {t.rich('footer.madeIn', {
              heart: (chunks) => (
                <>
                  <Heart
                    weight="fill"
                    aria-hidden="true"
                    className="inline-block size-[1.05em] align-[-0.14em] text-green-400"
                  />
                  <span className="sr-only">{chunks}</span>
                </>
              ),
            })}
          </p>
        </div>

        <GiantWordmark className="mt-[clamp(32px,5vw,72px)]" />
      </div>
    </footer>
  );
}
