import { useTranslation } from '@/contexts/LanguageContext';

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl text-center">
      <h1 className="text-gold-3d font-display text-4xl font-bold mb-6">Larisa A.</h1>
      <div className="yarn-border max-w-xs mx-auto mb-8" />
      <p className="text-muted-foreground leading-relaxed">{t('about.text')}</p>
    </div>
  );
};

export default About;
