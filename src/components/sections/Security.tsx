import { useTranslations } from 'next-intl';
import { SecurityCards, type SecurityItem } from '@/components/sections/SecurityCards';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { claims } from '@/content/claims';

/**
 * Security and trust (R76, Task 12), on green-900: the heading beside the cards from 1024px. Only
 * what is true today shows: "Licensed partners" waits for signed contracts and "Data stays in
 * Rwanda" for live hosting there (claims.ts). The two that show are worded as design.
 */
export function Security() {
  const t = useTranslations('security');
  const item = (key: SecurityItem['key'], claim?: SecurityItem['claim']): SecurityItem => ({
    key,
    title: t(`items.${key}.title`),
    body: t(`items.${key}.body`),
    claim,
  });
  return (
    <Section id="security" labelledBy="security-title" tone="dark">
      <div className="grid gap-y-0 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-x-16">
        <TwoToneHeading
          id="security-title"
          lead={t('heading')}
          tone="dark"
          className="section-head lg:mb-0"
        />
        <SecurityCards
          flags={claims}
          items={[
            item('yourName'),
            item('licensed', 'licensedPartners'),
            item('dataInRwanda', 'dataInRwanda'),
            item('locked'),
          ]}
        />
      </div>
    </Section>
  );
}
