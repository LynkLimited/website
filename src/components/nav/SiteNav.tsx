import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { NavBar } from './NavBar';
import { NAV_ITEMS } from './items';

export { NAV_ITEMS, SECTION_IDS } from './items';

const labelKey = {
  save: 'save',
  invest: 'invest',
  'go-out': 'goOut',
  circles: 'circles',
  security: 'security',
} as const;

export async function SiteNav({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  return (
    <NavBar
      locale={locale}
      items={NAV_ITEMS.map((id) => ({ id, label: t(labelKey[id]) }))}
      labels={{
        join: t('join'),
        joinShort: t('joinShort'),
        menu: t('menu'),
        close: t('close'),
        language: t('language'),
        navigation: t('navigation'),
        home: t('home'),
      }}
    />
  );
}
