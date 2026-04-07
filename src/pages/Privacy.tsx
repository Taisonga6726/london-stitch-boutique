import { useTranslation } from '@/contexts/LanguageContext';

const Privacy = () => {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-center mb-8">{t('privacy.title')}</h1>
      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{t('privacy.text')}</p>
    </div>
  );
};

export default Privacy;
