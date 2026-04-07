import { Link } from 'react-router-dom';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import { Hand, MapPin, Sparkles } from 'lucide-react';

const Index = () => {
  const { t } = useTranslation();
  const products = getProducts().slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center justify-center text-center px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-lavender/10 via-transparent to-gold/5" />
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-gold-3d font-display text-6xl md:text-8xl font-bold mb-2 tracking-[0.15em]">
            LKB
          </h1>
          <p className="text-xs md:text-sm font-body tracking-[0.25em] uppercase text-muted-foreground mb-6">
            Larisa Knit Boutique
          </p>
          <p className="text-lg md:text-xl text-muted-foreground font-body tracking-wide mb-8">
            {t('hero.subtitle')}
          </p>
          <div className="yarn-border max-w-xs mx-auto mb-8" />
          <Link
            to="/shop"
            className="inline-block bg-accent text-accent-foreground px-8 py-3 rounded-sm font-body text-sm tracking-widest uppercase hover:opacity-90 transition-opacity"
          >
            {t('hero.cta')}
          </Link>
        </div>
      </section>

      {/* About */}
      <section className="container mx-auto px-4 py-20 max-w-2xl text-center">
        <h2 className="font-display text-2xl md:text-3xl font-semibold mb-6">{t('about.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">{t('about.text')}</p>
      </section>

      {/* Featured */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-2xl font-semibold">{t('featured.title')}</h2>
          <Link to="/shop" className="text-sm text-accent hover:underline tracking-wide">
            {t('featured.viewAll')} →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Why us */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="font-display text-2xl font-semibold text-center mb-12">{t('why.title')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-4xl mx-auto">
          {[
            { icon: Hand, title: t('why.handmade'), desc: t('why.handmadeDesc') },
            { icon: MapPin, title: t('why.london'), desc: t('why.londonDesc') },
            { icon: Sparkles, title: t('why.unique'), desc: t('why.uniqueDesc') },
          ].map(item => (
            <div key={item.title} className="text-center">
              <item.icon className="mx-auto mb-4 text-accent" size={28} />
              <h3 className="font-display text-lg font-medium mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Index;
