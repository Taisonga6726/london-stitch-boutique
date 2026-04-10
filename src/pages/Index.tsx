import { Link } from 'react-router-dom';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import StarBorder from '@/components/StarBorder';
import { Hand, MapPin, Sparkles } from 'lucide-react';
import heroBanner from '@/assets/loras-banner.png';
import stAlbansImg from '@/assets/st-albans.jpg';

const Index = () => {
  const { t } = useTranslation();
  const products = getProducts().slice(0, 4);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative w-full">
        <img
          src={heroBanner}
          alt="Larisa Ward — handcrafted knitted bags"
          className="w-full h-auto object-cover"
        />
      </section>

      {/* About */}
      <section className="container mx-auto px-4 py-12 max-w-2xl text-center">
        <h2 className="font-display text-2xl md:text-3xl font-semibold mb-4">Авторские вязаные сумки от Lora's</h2>
        <p className="text-muted-foreground leading-relaxed text-base md:text-lg">
          Lora's — уникальные вязаные сумки ручной работы, изготовленные из высококачественной европейской пряжи.
        </p>
        <div className="mt-8">
          <StarBorder as={Link} to="/shop" color="#d0a8d7" speed="5s">
            <span className="inline-block px-8 py-3 text-sm tracking-widest uppercase font-medium rounded-3xl shadow-xl bg-[#ab92d3] text-[#f5eef6] font-sans">
              {t('hero.cta')}
            </span>
          </StarBorder>
        </div>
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
        <div className="mt-12 max-w-2xl mx-auto rounded-lg overflow-hidden shadow-lg">
          <img src={stAlbansImg} alt="St Albans, England" loading="lazy" width={800} height={536} className="w-full h-auto" />
        </div>
      </section>
    </div>
  );
};

export default Index;
