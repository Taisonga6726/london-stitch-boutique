import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { getProducts, getProductImage } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import { ShoppingBag, Play } from 'lucide-react';
import { toast } from 'sonner';
import StarBorder from '@/components/StarBorder';
import { formatMainPrice, formatOtherPrices } from '@/lib/utils';

const ProductDetail = () => {
  const { id } = useParams();
  const { lang, t } = useTranslation();
  const { addItem } = useCart();
  const products = getProducts();
  const product = products.find(p => p.id === id);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">Product not found</p>
        <Link to="/shop" className="text-accent hover:underline mt-4 inline-block">{t('cart.continueShopping')}</Link>
      </div>
    );
  }

  const allImages = (product.images && product.images.length > 0) ? product.images : [product.image];
  const related = products.filter(p => p.id !== product.id && p.category === product.category).slice(0, 3);

  const handleAdd = () => {
    addItem(product);
    toast.success(lang === 'ru' ? 'Добавлено в корзину' : 'Added to bag');
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
        {/* Image / Video */}
        <div className="space-y-3">
          <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted relative">
            {showVideo && product.video ? (
              <video src={product.video} controls autoPlay className="w-full h-full object-contain bg-black" />
            ) : (
              <>
                <img src={allImages[selectedImageIdx] || getProductImage(product)} alt={product.name[lang]} className="w-full h-full object-cover" />
                {product.video && !showVideo && (
                  <button
                    onClick={() => setShowVideo(true)}
                    className="absolute inset-0 flex items-center justify-center bg-foreground/20 hover:bg-foreground/30 transition-colors"
                  >
                    <div className="bg-background/90 rounded-full p-4">
                      <Play size={28} className="text-accent" fill="currentColor" />
                    </div>
                  </button>
                )}
              </>
            )}
          </div>
          {/* Thumbnails */}
          {allImages.length > 1 && (
            <div className="flex gap-2">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => { setSelectedImageIdx(idx); setShowVideo(false); }}
                  className={`w-16 h-20 rounded-md overflow-hidden border-2 transition-colors ${
                    selectedImageIdx === idx && !showVideo ? 'border-accent' : 'border-transparent hover:border-accent/50'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
              {product.video && (
                <button
                  onClick={() => setShowVideo(true)}
                  className={`w-16 h-20 rounded-md overflow-hidden border-2 flex items-center justify-center bg-muted transition-colors ${
                    showVideo ? 'border-accent' : 'border-transparent hover:border-accent/50'
                  }`}
                >
                  <Play size={16} className="text-accent" />
                </button>
              )}
            </div>
          )}
          {showVideo && product.video && allImages.length <= 1 && (
            <button onClick={() => setShowVideo(false)} className="text-xs text-accent hover:underline">
              {lang === 'ru' ? '← Показать фото' : '← Show photo'}
            </button>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <p className="text-xs text-muted-foreground tracking-widest uppercase mb-2">
            {t('product.category')}: {t(`catalog.${product.category}` as any)}
          </p>
          <h1 className="font-display text-3xl font-semibold mb-2">{product.name[lang]}</h1>
          <p className="text-2xl text-accent font-display mb-1">{formatMainPrice(product)}</p>
          <p className="text-sm text-muted-foreground mb-6">≈ {formatOtherPrices(product)}</p>

          <div className="yarn-border mb-6" />

          <div className="space-y-4 mb-8">
            <div>
              <h3 className="text-xs tracking-widest uppercase text-muted-foreground mb-1">{t('product.description')}</h3>
              <p className="text-sm leading-relaxed">{product.description[lang]}</p>
            </div>
            <div>
              <h3 className="text-xs tracking-widest uppercase text-muted-foreground mb-1">{t('product.materials')}</h3>
              <p className="text-sm">{product.materials[lang]}</p>
            </div>
            <div>
              <h3 className="text-xs tracking-widest uppercase text-muted-foreground mb-1">{t('product.dimensions')}</h3>
              <p className="text-sm">{product.dimensions[lang]}</p>
            </div>
          </div>

          <StarBorder as="button" onClick={handleAdd} color="#d0a8d7" speed="5s" fullWidth>
            <span className="flex items-center justify-center gap-2 w-full px-8 py-3 text-sm tracking-widest uppercase text-foreground bg-[#d0a8d7] font-serif">
              <ShoppingBag size={16} />
              {t('product.addToCart')}
            </span>
          </StarBorder>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-xl font-semibold mb-8 text-center">{t('product.youMayLike')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {related.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
