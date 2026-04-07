import { Link } from 'react-router-dom';
import { Product } from '@/lib/products';
import { useTranslation } from '@/contexts/LanguageContext';
import { formatPriceShort } from '@/lib/utils';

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
      <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted mb-3">
        <img
          src={product.image}
          alt={product.name[lang]}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <h3 className="font-display text-base font-medium">{product.name[lang]}</h3>
      <p className="text-sm text-accent font-medium mt-0.5">£{product.price}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{formatPriceShort(product.price)}</p>
    </Link>
  );
};

export default ProductCard;
