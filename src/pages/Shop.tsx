import { useState, useMemo } from 'react';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

type Category = 'all' | 'tote' | 'clutch' | 'crossbody' | 'mini' | 'accessories';

const ACCESSORY_SUBCATEGORIES = [
  { key: 'chains', image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop&q=80' },
  { key: 'handles', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&h=400&fit=crop&q=80' },
  { key: 'straps', image: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=400&h=400&fit=crop&q=80' },
  { key: 'closures', image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop&q=80' },
  { key: 'lining', image: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=400&h=400&fit=crop&q=80' },
  { key: 'charms', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop&q=80' },
  { key: 'details', image: 'https://images.unsplash.com/photo-1606522754091-a3bbf9ad4cb3?w=400&h=400&fit=crop&q=80' },
] as const;

const Shop = () => {
  const { t } = useTranslation();
  const [category, setCategory] = useState<Category>('all');
  const [subcategory, setSubcategory] = useState<string | null>(null);
  const products = getProducts();

  const subcategories = useMemo(() => {
    if (category === 'all') return [];
    if (category === 'accessories') return [];
    const subs = new Set<string>();
    products.forEach(p => {
      if (p.category === category && p.subcategory) subs.add(p.subcategory);
    });
    return Array.from(subs);
  }, [products, category]);

  const filtered = useMemo(() => {
    let result = category === 'all' ? products : products.filter(p => p.category === category);
    if (subcategory) {
      result = result.filter(p => p.subcategory === subcategory);
    }
    return result;
  }, [products, category, subcategory]);

  const categories: { value: Category; label: string }[] = [
    { value: 'all', label: t('catalog.all') },
    { value: 'tote', label: t('catalog.tote') },
    { value: 'clutch', label: t('catalog.clutch') },
    { value: 'crossbody', label: t('catalog.crossbody') },
    { value: 'mini', label: t('catalog.mini') },
    { value: 'accessories', label: t('catalog.accessories') },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-center mb-10">{t('catalog.title')}</h1>

      {/* Filters */}
      <div className="flex justify-center gap-4 mb-4 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat.value}
            onClick={() => { setCategory(cat.value); setSubcategory(null); }}
            className={`text-sm font-body tracking-widest uppercase px-4 py-2 rounded-sm transition-colors ${
              category === cat.value
                ? 'bg-lavender text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Accessory subcategory visual grid */}
      {category === 'accessories' && !subcategory && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-10 max-w-3xl mx-auto">
          <button
            onClick={() => setSubcategory(null)}
            className="hidden"
          />
          {ACCESSORY_SUBCATEGORIES.map(sub => (
            <button
              key={sub.key}
              onClick={() => setSubcategory(sub.key)}
              className="group bg-lavender/30 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.03]"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={sub.image}
                  alt={t(`subcategory.${sub.key}` as any)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <p className="py-3 text-sm font-body tracking-widest uppercase text-foreground text-center">
                {t(`subcategory.${sub.key}` as any)}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Accessory subcategory active filter */}
      {category === 'accessories' && subcategory && (
        <div className="flex justify-center gap-3 mb-6 flex-wrap">
          <button
            onClick={() => setSubcategory(null)}
            className="text-xs tracking-widest uppercase px-3 py-1.5 rounded-full transition-colors bg-muted text-muted-foreground hover:text-foreground"
          >
            ← {t('catalog.allAccessories')}
          </button>
          <span className="text-xs tracking-widest uppercase px-3 py-1.5 rounded-full bg-accent text-accent-foreground">
            {t(`subcategory.${subcategory}` as any)}
          </span>
        </div>
      )}

      {/* Non-accessory subcategory filters */}
      {category !== 'all' && category !== 'accessories' && subcategories.length > 0 && (
        <div className="flex justify-center gap-3 mb-6 flex-wrap">
          <button
            onClick={() => setSubcategory(null)}
            className={`text-xs tracking-widest uppercase px-3 py-1.5 rounded-full transition-colors ${
              !subcategory ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {t('catalog.allSubcategories')}
          </button>
          {subcategories.map(sub => (
            <button
              key={sub}
              onClick={() => setSubcategory(sub)}
              className={`text-xs tracking-widest uppercase px-3 py-1.5 rounded-full transition-colors ${
                subcategory === sub ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filtered.map(p => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
};

export default Shop;
