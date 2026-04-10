import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { saveOrder, Order } from '@/lib/products';
import { formatMainPrice } from '@/lib/utils';
import { CURRENCY_SYMBOLS } from '@/lib/products';
import { Minus, Plus, Trash2 } from 'lucide-react';
import StarBorder from '@/components/StarBorder';

const Cart = () => {
  const { lang, t } = useTranslation();
  const { items, removeItem, updateQuantity, clearCart, total } = useCart();
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', comment: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order: Order = {
      id: Date.now().toString(),
      items: [...items],
      total,
      ...form,
      status: 'new',
      date: new Date().toISOString(),
    };
    saveOrder(order);
    clearCart();
    setSubmitted(true);
    setShowForm(false);
  };

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-lg">
        <div className="text-accent text-4xl mb-4">✓</div>
        <p className="text-lg font-display mb-6">{t('form.success')}</p>
        <Link to="/shop" className="text-sm text-accent hover:underline tracking-wide">
          {t('cart.continueShopping')}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground mb-4">{t('cart.empty')}</p>
        <Link to="/shop" className="text-sm text-accent hover:underline tracking-wide">
          {t('cart.continueShopping')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="font-display text-3xl font-semibold text-center mb-10">{t('cart.title')}</h1>

      <div className="space-y-4 mb-8">
        {items.map(item => (
          <div key={item.product.id} className="flex items-center gap-4 p-4 bg-card rounded-lg">
            <img src={item.product.image} alt={item.product.name[lang]} className="w-16 h-20 object-cover rounded" />
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-sm font-medium truncate">{item.product.name[lang]}</h3>
              <p className="text-sm text-muted-foreground">{formatMainPrice(item.product)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-1 text-muted-foreground hover:text-foreground">
                <Minus size={14} />
              </button>
              <span className="text-sm w-6 text-center">{item.quantity}</span>
              <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-1 text-muted-foreground hover:text-foreground">
                <Plus size={14} />
              </button>
            </div>
            <p className="text-sm font-medium w-20 text-right">{CURRENCY_SYMBOLS[item.product.currency || 'GBP']}{item.product.price * item.quantity}</p>
            <button onClick={() => removeItem(item.product.id)} className="p-1 text-muted-foreground hover:text-destructive">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="py-4 border-t border-border mb-2">
        <div className="flex justify-between items-center">
          <span className="font-display text-lg">{t('cart.total')}</span>
          <span className="font-display text-xl font-semibold">£{total}</span>
        </div>
      </div>

      {!showForm ? (
        <StarBorder as="button" onClick={() => setShowForm(true)} color="#d0a8d7" speed="5s" fullWidth>
          <span className="block w-full py-3 text-sm tracking-widest uppercase text-foreground bg-[#d0a8d7] font-serif">
            {t('cart.checkout')}
          </span>
        </StarBorder>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 rounded-lg">
          {(['name', 'email', 'phone', 'address'] as const).map(field => (
            <div key={field}>
              <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">
                {t(`form.${field}` as any)}
              </label>
              <input
                type={field === 'email' ? 'email' : 'text'}
                required={field !== 'address'}
                value={form[field]}
                onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
                className="w-full bg-background border border-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">
              {t('form.comment')}
            </label>
            <textarea
              value={form.comment}
              onChange={e => setForm(prev => ({ ...prev, comment: e.target.value }))}
              rows={3}
              className="w-full bg-background border border-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none"
            />
          </div>
          <StarBorder as="button" type="submit" color="#d0a8d7" speed="5s" fullWidth>
            <span className="block w-full py-3 text-sm tracking-widest uppercase text-foreground bg-[#d0a8d7] font-serif">
              {t('form.submit')}
            </span>
          </StarBorder>
        </form>
      )}
    </div>
  );
};

export default Cart;
