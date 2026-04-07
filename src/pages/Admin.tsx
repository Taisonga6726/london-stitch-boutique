import { useState, useEffect } from 'react';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts, saveProducts, getOrders, updateOrderStatus, Product, Order } from '@/lib/products';
import { Trash2, Edit, Plus, LogOut } from 'lucide-react';

const ADMIN_PASS = 'larisa2024';

const Admin = () => {
  const { lang, t } = useTranslation();
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState('');
  const [tab, setTab] = useState<'orders' | 'products'>('orders');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (authed) {
      setProducts(getProducts());
      setOrders(getOrders());
    }
  }, [authed]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass === ADMIN_PASS) setAuthed(true);
  };

  if (!authed) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-sm">
        <h1 className="font-display text-2xl font-semibold text-center mb-8">{t('admin.title')}</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            placeholder={t('admin.login')}
            value={pass}
            onChange={e => setPass(e.target.value)}
            className="w-full bg-background border border-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <button type="submit" className="w-full bg-accent text-accent-foreground py-2 rounded-sm text-sm tracking-widest uppercase">
            {t('admin.loginBtn')}
          </button>
        </form>
      </div>
    );
  }

  const handleStatusChange = (orderId: string, status: Order['status']) => {
    updateOrderStatus(orderId, status);
    setOrders(getOrders());
  };

  const handleDeleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    saveProducts(updated);
    setProducts(updated);
  };

  const handleSaveProduct = (product: Product) => {
    let updated: Product[];
    if (products.find(p => p.id === product.id)) {
      updated = products.map(p => p.id === product.id ? product : p);
    } else {
      updated = [...products, product];
    }
    saveProducts(updated);
    setProducts(updated);
    setEditing(null);
    setAdding(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl font-semibold">{t('admin.title')}</h1>
        <button onClick={() => setAuthed(false)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <LogOut size={14} /> {t('admin.logout')}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-border">
        {(['orders', 'products'] as const).map(t2 => (
          <button
            key={t2}
            onClick={() => setTab(t2)}
            className={`pb-2 text-sm tracking-widest uppercase transition-colors ${
              tab === t2 ? 'text-foreground border-b-2 border-accent' : 'text-muted-foreground'
            }`}
          >
            {t(`admin.${t2}` as any)}
          </button>
        ))}
      </div>

      {/* Orders */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 && <p className="text-muted-foreground text-sm">{t('admin.noOrders')}</p>}
          {orders.map(order => (
            <div key={order.id} className="bg-card p-4 rounded-lg space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium">{order.name} · {order.phone}</p>
                  <p className="text-xs text-muted-foreground">{order.email}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.date).toLocaleDateString()}</p>
                </div>
                <select
                  value={order.status}
                  onChange={e => handleStatusChange(order.id, e.target.value as Order['status'])}
                  className="text-xs bg-background border border-border rounded px-2 py-1"
                >
                  <option value="new">{t('admin.status.new')}</option>
                  <option value="progress">{t('admin.status.progress')}</option>
                  <option value="done">{t('admin.status.done')}</option>
                </select>
              </div>
              <div className="text-xs text-muted-foreground">
                {order.items.map(i => (
                  <span key={i.product.id} className="mr-3">{i.product.name[lang]} ×{i.quantity}</span>
                ))}
              </div>
              <p className="text-sm font-medium">£{order.total}</p>
              {order.address && <p className="text-xs text-muted-foreground">{order.address}</p>}
              {order.comment && <p className="text-xs text-muted-foreground italic">{order.comment}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Products */}
      {tab === 'products' && (
        <div>
          <button
            onClick={() => { setAdding(true); setEditing({ id: Date.now().toString(), name: { en: '', ru: '' }, price: 0, image: '', category: 'tote', materials: { en: '', ru: '' }, dimensions: { en: '', ru: '' }, description: { en: '', ru: '' } }); }}
            className="flex items-center gap-1 mb-6 text-sm text-accent hover:underline"
          >
            <Plus size={14} /> {t('admin.addProduct')}
          </button>

          {editing && (
            <ProductForm
              product={editing}
              onSave={handleSaveProduct}
              onCancel={() => { setEditing(null); setAdding(false); }}
              t={t}
            />
          )}

          <div className="space-y-3 mt-4">
            {products.map(p => (
              <div key={p.id} className="flex items-center gap-4 bg-card p-3 rounded-lg">
                <img src={p.image} alt="" className="w-12 h-14 object-cover rounded" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name[lang]}</p>
                  <p className="text-xs text-muted-foreground">£{p.price}</p>
                </div>
                <button onClick={() => setEditing(p)} className="p-1 text-muted-foreground hover:text-foreground"><Edit size={14} /></button>
                <button onClick={() => handleDeleteProduct(p.id)} className="p-1 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

function ProductForm({ product, onSave, onCancel, t }: { product: Product; onSave: (p: Product) => void; onCancel: () => void; t: (k: any) => string }) {
  const [form, setForm] = useState(product);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card p-4 rounded-lg space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <InputField label={`${t('field.name')} (EN)`} value={form.name.en} onChange={v => setForm({ ...form, name: { ...form.name, en: v } })} />
        <InputField label={`${t('field.name')} (RU)`} value={form.name.ru} onChange={v => setForm({ ...form, name: { ...form.name, ru: v } })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <InputField label={t('field.price')} value={form.price.toString()} onChange={v => setForm({ ...form, price: Number(v) })} type="number" />
        <div>
          <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">{t('field.category')}</label>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as any })} className="w-full bg-background border border-border rounded-sm px-3 py-2 text-sm">
            <option value="tote">Tote</option>
            <option value="clutch">Clutch</option>
            <option value="crossbody">Crossbody</option>
            <option value="mini">Mini</option>
          </select>
        </div>
      </div>
      <InputField label={t('field.image')} value={form.image} onChange={v => setForm({ ...form, image: v })} />
      <div className="grid grid-cols-2 gap-3">
        <InputField label={`${t('field.materials')} (EN)`} value={form.materials.en} onChange={v => setForm({ ...form, materials: { ...form.materials, en: v } })} />
        <InputField label={`${t('field.materials')} (RU)`} value={form.materials.ru} onChange={v => setForm({ ...form, materials: { ...form.materials, ru: v } })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <InputField label={`${t('field.dimensions')} (EN)`} value={form.dimensions.en} onChange={v => setForm({ ...form, dimensions: { ...form.dimensions, en: v } })} />
        <InputField label={`${t('field.dimensions')} (RU)`} value={form.dimensions.ru} onChange={v => setForm({ ...form, dimensions: { ...form.dimensions, ru: v } })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <InputField label={`${t('field.description')} (EN)`} value={form.description.en} onChange={v => setForm({ ...form, description: { ...form.description, en: v } })} textarea />
        <InputField label={`${t('field.description')} (RU)`} value={form.description.ru} onChange={v => setForm({ ...form, description: { ...form.description, ru: v } })} textarea />
      </div>
      <div className="flex gap-3">
        <button type="submit" className="bg-accent text-accent-foreground px-6 py-2 rounded-sm text-sm tracking-widest uppercase">{t('admin.save')}</button>
        <button type="button" onClick={onCancel} className="text-sm text-muted-foreground hover:text-foreground">{t('admin.cancel')}</button>
      </div>
    </form>
  );
}

function InputField({ label, value, onChange, type = 'text', textarea = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; textarea?: boolean }) {
  const cls = "w-full bg-background border border-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring";
  return (
    <div>
      <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} rows={2} className={`${cls} resize-none`} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} className={cls} />
      )}
    </div>
  );
}

export default Admin;
