import { Link } from 'react-router-dom';
import { Product, getProductImage } from '@/lib/products';
import { useTranslation } from '@/contexts/LanguageContext';
import { formatMainPrice, formatOtherPrices } from '@/lib/utils';
import { Play } from 'lucide-react';

interface Props {
  product: Product;
}

const ProductCard = ({ product }: Props) => {
  const { lang } = useTranslation();

  return (
    <Link
      to={`/product/${product.id}`}
      className="group block animate-fade-in"
    >
      <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted mb-3 relative">
        <img
          src={getProductImage(product)}
          alt={product.name[lang]}
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${product.inStock === false ? 'opacity-50' : ''}`}
          loading="lazy"
        />
        {product.inStock === false && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="bg-foreground/70 text-background text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm">
              {lang === 'ru' ? 'Нет в наличии' : 'Out of Stock'}
            </span>
          </div>
        )}
        {product.video && (
          <div className="absolute bottom-2 right-2 bg-foreground/70 text-background rounded-full p-1.5 backdrop-blur-sm">
            <Play size={14} fill="currentColor" />
          </div>
        )}
      </div>
      <h3 className="font-display text-base font-medium">{product.name[lang]}</h3>
      <p className="text-sm text-accent font-medium mt-0.5">{formatMainPrice(product)}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">≈ {formatOtherPrices(product)}</p>
    </Link>
  );
};

export default ProductCard;
