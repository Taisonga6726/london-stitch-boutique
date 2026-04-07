import { useTranslation } from '@/contexts/LanguageContext';
import { Truck, MapPin, Globe } from 'lucide-react';

const Delivery = () => {
  const { t } = useTranslation();

  const sections = [
    { icon: MapPin, title: t('delivery.london'), text: t('delivery.londonText') },
    { icon: Truck, title: t('delivery.uk'), text: t('delivery.ukText') },
    { icon: Globe, title: t('delivery.international'), text: t('delivery.internationalText') },
  ];

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-center mb-12">{t('delivery.title')}</h1>
      <div className="space-y-10">
        {sections.map(s => (
          <div key={s.title} className="flex gap-4">
            <s.icon className="text-accent shrink-0 mt-1" size={22} />
            <div>
              <h2 className="font-display text-lg font-medium mb-2">{s.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Delivery;
