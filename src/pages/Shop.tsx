import { useState, useMemo } from 'react';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

type Category = 'all' | 'tote' | 'clutch' | 'crossbody' | 'mini';

const Shop = () => {
  const { t } = useTranslation();
  const [category, setCategory] = useState<Category>('all');
  const products = getProducts();

  const filtered = useMemo(
    () => category === 'all' ? products : products.filter(p => p.category === category),
    [products, category]
  );

  const categories: { value: Category; label: string }[] = [
    { value: 'all', label: t('catalog.all') },
    { value: 'tote', label: t('catalog.tote') },
    { value: 'clutch', label: t('catalog.clutch') },
    { value: 'crossbody', label: t('catalog.crossbody') },
    { value: 'mini', label: t('catalog.mini') },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-center mb-10">{t('catalog.title')}</h1>

      {/* Filters */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`text-sm font-body tracking-widest uppercase px-4 py-2 rounded-sm transition-colors ${
              category === cat.value
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filtered.map(p => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
};

export default Shop;
