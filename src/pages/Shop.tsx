import { useState, useMemo } from 'react';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

type Category = 'all' | 'tote' | 'clutch' | 'crossbody' | 'mini' | 'accessories';

const Shop = () => {
  const { t } = useTranslation();
  const [category, setCategory] = useState<Category>('all');
  const [subcategory, setSubcategory] = useState<string | null>(null);
  const products = getProducts();

  const subcategories = useMemo(() => {
    if (category === 'all') return [];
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

      {/* Subcategory filters */}
      {category !== 'all' && subcategories.length > 0 && (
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
