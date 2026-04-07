import { useTranslation } from '@/contexts/LanguageContext';

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="text-gold-3d font-display text-4xl font-bold mb-2 text-center tracking-[0.15em]">LKB</h1>
      <p className="text-[10px] font-body tracking-[0.25em] uppercase text-muted-foreground text-center mb-2">Larisa Knit Boutique</p>
      <div className="yarn-border max-w-xs mx-auto mb-10" />
      
      <div className="space-y-6 text-muted-foreground leading-relaxed">
        <p>{t('about.story1')}</p>
        <p>{t('about.story2')}</p>
        <p>{t('about.story3')}</p>
      </div>

      <div className="yarn-border max-w-xs mx-auto mt-10 mb-6" />
      <p className="text-center text-sm text-muted-foreground italic">{t('about.signature')}</p>
    </div>
  );
};

export default About;
