import { useTranslations } from 'next-intl';

export function ExampleTag() {
  const t = useTranslations('mockups');
  return (
    <span className="text-small inline-block rounded-full bg-green-50 px-2.5 py-0.5 font-medium text-green-900">
      {t('example')}
    </span>
  );
}
