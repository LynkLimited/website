import { useTranslations } from 'next-intl';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { claims, type ClaimFlags } from '@/content/claims';
import { PARTNERS } from '@/content/partners';

/**
 * Partners (R99). Daniel: "Add a section that says partners and then list our partners as MO
 * Capital, RNIT, and the ticketing platforms". Each by name, with what it does in Lynk and a line
 * on who it is, all public facts about the partner, and its logo while claims.partnerLogos is on.
 * After Security, whose third card says each service will be delivered with licensed partners
 * (R94). Gated on claims.partnerNames (page.tsx). Future partners are added to PARTNERS only
 * once they have agreed: naming a firm as a partner before then would mislead.
 */
export function PartnerList({ flags = claims }: { flags?: ClaimFlags } = {}) {
  const t = useTranslations('partnerList');
  const roles = useTranslations('hub.roles');
  return (
    <Section id="our-partners" labelledBy="our-partners-title" tone="mist">
      <TwoToneHeading
        id="our-partners-title"
        lead={t('heading')}
        rest={t('rest')}
        className="section-head"
      />
      <ul aria-label={t('list')} className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {PARTNERS.map((p) => {
          const logo = p.logoSquare ?? p.logo;
          return (
            <li
              key={p.key}
              data-partner={p.key}
              className="flex items-start gap-4 border-b border-line py-6 sm:gap-5"
            >
              {flags.partnerLogos && (
                <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-white p-2.5 ring-1 ring-line">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size logo */}
                  <img
                    src={logo.src}
                    alt=""
                    width={logo.width}
                    height={logo.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </span>
              )}
              <div className="min-w-0">
                <h3 translate="no" className="text-body-fluid leading-snug font-semibold text-ink">
                  {p.name}
                </h3>
                <p data-partner-role="" className="text-small mt-0.5 font-medium text-green-700">
                  {roles(p.role)}
                </p>
                <p data-partner-about="" className="text-small mt-2 text-body">
                  {t(`about.${p.key}`)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
