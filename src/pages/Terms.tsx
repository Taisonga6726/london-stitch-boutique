import { useTranslation } from '@/contexts/LanguageContext';

const Terms = () => {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-center mb-8">{t('terms.title')}</h1>
      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{t('terms.text')}</p>
    </div>
  );
};

export default Terms;
