import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { NavBar } from './NavBar';
import { NAV_ITEMS, SECTION_LABEL_KEY } from './items';

export { NAV_ITEMS, SECTION_IDS } from './items';

export async function SiteNav({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  return (
    <NavBar
      locale={locale}
      items={NAV_ITEMS.map((id) => ({ id, label: t(SECTION_LABEL_KEY[id]) }))}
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
