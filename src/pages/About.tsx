import { useTranslation } from '@/contexts/LanguageContext';
import logo from '@/assets/logo.png';

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <img src={logo} alt="Lora's Craft" className="h-32 w-auto mx-auto mb-2 logo-glow" />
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
