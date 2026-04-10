import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts, saveProducts, getOrders, updateOrderStatus, deleteOrder, getProductImage, Product, Order } from '@/lib/products';
import { Trash2, Edit, Plus, LogOut, X, Film, Search, ChevronUp, ChevronDown, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const ADMIN_PASS = 'larisa2024';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 20 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = document.createElement('img');
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_W = 800;
        let w = img.width, h = img.height;
        if (w > MAX_W) { h = Math.round(h * MAX_W / w); w = MAX_W; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Status badge colors ───
function statusColor(status: Order['status']) {
  switch (status) {
    case 'new': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
    case 'progress': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
    case 'done': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
  }
}

// ─── Confirm Dialog ───
function ConfirmDialog({ open, onConfirm, onCancel, message }: { open: boolean; onConfirm: () => void; onCancel: () => void; message: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm">
      <div className="bg-card rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <AlertTriangle size={20} className="text-destructive" />
          <p className="text-sm">{message}</p>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
            Cancel
          </button>
          <button onClick={onConfirm} className="px-4 py-2 text-sm bg-destructive text-destructive-foreground rounded-md hover:opacity-90">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin ───
const Admin = () => {
  const { lang, t } = useTranslation();
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState('');
  const [tab, setTab] = useState<'orders' | 'products'>('orders');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Orders state
  const [orderFilter, setOrderFilter] = useState<'all' | 'new' | 'progress' | 'done'>('all');
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState<string | null>(null);

  // Products state
  const [productSearch, setProductSearch] = useState('');
  const [confirmDeleteProduct, setConfirmDeleteProduct] = useState<string | null>(null);

  // ─── Orders logic ───
  const filteredOrders = useMemo(() => {
    const sorted = [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    if (orderFilter === 'all') return sorted;
    return sorted.filter(o => o.status === orderFilter);
  }, [orders, orderFilter]);

  const orderCounts = useMemo(() => ({
    all: orders.length,
    new: orders.filter(o => o.status === 'new').length,
    progress: orders.filter(o => o.status === 'progress').length,
    done: orders.filter(o => o.status === 'done').length,
  }), [orders]);

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products;
    const q = productSearch.toLowerCase();
    return products.filter(p =>
      p.name.en.toLowerCase().includes(q) || p.name.ru.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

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
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
          <button type="submit" className="w-full bg-accent text-accent-foreground py-2.5 rounded-md text-sm tracking-widest uppercase hover:opacity-90 transition-opacity">
            {t('admin.loginBtn')}
          </button>
        </form>
      </div>
    );
  }

  const handleStatusChange = (orderId: string, status: Order['status']) => {
    updateOrderStatus(orderId, status);
    setOrders(getOrders());
    toast.success(lang === 'ru' ? 'Статус обновлён' : 'Status updated');
  };

  const handleDeleteOrder = (orderId: string) => {
    deleteOrder(orderId);
    setOrders(getOrders());
    setConfirmDeleteOrder(null);
    toast.success(lang === 'ru' ? 'Заказ удалён' : 'Order deleted');
  };

  const handleDeleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    saveProducts(updated);
    setProducts(updated);
    setConfirmDeleteProduct(null);
    toast.success(lang === 'ru' ? 'Товар удалён' : 'Product deleted');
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
    setModalOpen(false);
    setEditingProduct(null);
    toast.success(lang === 'ru' ? 'Сохранено' : 'Saved');
  };

  const handleMoveProduct = (id: string, direction: 'up' | 'down') => {
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return;
    const newIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= products.length) return;
    const updated = [...products];
    [updated[idx], updated[newIdx]] = [updated[newIdx], updated[idx]];
    saveProducts(updated);
    setProducts(updated);
  };

  const openAddProduct = () => {
    setEditingProduct({
      id: Date.now().toString(),
      name: { en: '', ru: '' },
      price: 0,
      image: '',
      images: [],
      category: 'tote',
      materials: { en: '', ru: '' },
      dimensions: { en: '', ru: '' },
      description: { en: '', ru: '' },
    });
    setModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct({ ...p, images: p.images || [] });
    setModalOpen(true);
  };

  const orderFilterButtons: { value: typeof orderFilter; labelKey: string }[] = [
    { value: 'all', labelKey: 'admin.filterAll' },
    { value: 'new', labelKey: 'admin.status.new' },
    { value: 'progress', labelKey: 'admin.status.progress' },
    { value: 'done', labelKey: 'admin.status.done' },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl font-semibold">{t('admin.title')}</h1>
        <button onClick={() => setAuthed(false)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <LogOut size={14} /> {t('admin.logout')}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mb-8 border-b border-border">
        {(['orders', 'products'] as const).map(t2 => (
          <button
            key={t2}
            onClick={() => setTab(t2)}
            className={`pb-3 text-sm tracking-widest uppercase transition-colors relative ${
              tab === t2 ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t(`admin.${t2}` as any)}
            {t2 === 'orders' && orderCounts.new > 0 && (
              <span className="ml-2 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full bg-amber-500 text-white">
                {orderCounts.new}
              </span>
            )}
            {t2 === 'products' && (
              <span className="ml-2 text-xs text-muted-foreground">({products.length})</span>
            )}
            {tab === t2 && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
          </button>
        ))}
      </div>

      {/* ─── ORDERS TAB ─── */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {/* Filter buttons */}
          <div className="flex gap-2 flex-wrap mb-4">
            {orderFilterButtons.map(f => (
              <button
                key={f.value}
                onClick={() => setOrderFilter(f.value)}
                className={`text-xs tracking-widest uppercase px-3 py-1.5 rounded-full transition-colors ${
                  orderFilter === f.value
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {t(f.labelKey as any)} ({orderCounts[f.value]})
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 && (
            <p className="text-muted-foreground text-sm py-8 text-center">{t('admin.noOrders')}</p>
          )}

          {filteredOrders.map(order => (
            <div key={order.id} className="bg-card p-5 rounded-xl space-y-3 border border-border/50">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full ${statusColor(order.status)}`}>
                      {t(`admin.status.${order.status}` as any)}
                    </span>
                    <span className="text-xs text-muted-foreground">{new Date(order.date).toLocaleDateString()} {new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-sm font-medium">{order.name}</p>
                  <p className="text-xs text-muted-foreground">{order.phone} · {order.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={order.status}
                    onChange={e => handleStatusChange(order.id, e.target.value as Order['status'])}
                    className="text-xs bg-background border border-border rounded-md px-2 py-1.5"
                  >
                    <option value="new">{t('admin.status.new')}</option>
                    <option value="progress">{t('admin.status.progress')}</option>
                    <option value="done">{t('admin.status.done')}</option>
                  </select>
                  <button
                    onClick={() => setConfirmDeleteOrder(order.id)}
                    className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                {order.items.map(i => (
                  <div key={i.product.id}>{i.product.name[lang]} × {i.quantity} — £{i.product.price * i.quantity}</div>
                ))}
              </div>
              <div className="flex justify-between items-end">
                <div>
                  {order.address && <p className="text-xs text-muted-foreground">{order.address}</p>}
                  {order.comment && <p className="text-xs text-muted-foreground italic mt-1">«{order.comment}»</p>}
                </div>
                <p className="text-base font-semibold text-accent">£{order.total}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── PRODUCTS TAB ─── */}
      {tab === 'products' && (
        <div>
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <button
              onClick={openAddProduct}
              className="flex items-center gap-1.5 bg-accent text-accent-foreground px-4 py-2 rounded-md text-sm tracking-widest uppercase hover:opacity-90 transition-opacity"
            >
              <Plus size={14} /> {t('admin.addProduct')}
            </button>
            <div className="relative flex-1 max-w-xs">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
                placeholder={t('admin.search')}
                className="w-full bg-background border border-border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              />
            </div>
            <span className="text-xs text-muted-foreground">{filteredProducts.length} {t('admin.productCount')}</span>
          </div>

          <div className="space-y-2">
            {filteredProducts.map((p, idx) => (
              <div key={p.id} className="flex items-center gap-4 bg-card p-3 rounded-xl border border-border/50 hover:border-accent/30 transition-colors">
                <img src={getProductImage(p)} alt="" className="w-14 h-16 object-cover rounded-lg" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name[lang]}</p>
                  <p className="text-xs text-muted-foreground">£{p.price} · {t(`catalog.${p.category}` as any)}</p>
                  {p.images && p.images.length > 0 && (
                    <p className="text-[10px] text-muted-foreground">{p.images.length} {lang === 'ru' ? 'фото' : 'photos'}</p>
                  )}
                </div>
                {p.video && <Film size={14} className="text-accent shrink-0" />}
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => handleMoveProduct(p.id, 'up')}
                    disabled={idx === 0}
                    className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                  >
                    <ChevronUp size={14} />
                  </button>
                  <button
                    onClick={() => handleMoveProduct(p.id, 'down')}
                    disabled={idx === filteredProducts.length - 1}
                    className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                  >
                    <ChevronDown size={14} />
                  </button>
                </div>
                <button onClick={() => openEditProduct(p)} className="p-1.5 text-muted-foreground hover:text-foreground"><Edit size={14} /></button>
                <button onClick={() => setConfirmDeleteProduct(p.id)} className="p-1.5 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product edit modal */}
      <Dialog open={modalOpen} onOpenChange={(open) => { if (!open) { setModalOpen(false); setEditingProduct(null); } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingProduct && products.find(p => p.id === editingProduct.id)
                ? t('admin.editProduct')
                : t('admin.addProduct')}
            </DialogTitle>
          </DialogHeader>
          {editingProduct && (
            <ProductForm
              product={editingProduct}
              onSave={handleSaveProduct}
              onCancel={() => { setModalOpen(false); setEditingProduct(null); }}
              t={t}
              lang={lang}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm dialogs */}
      <ConfirmDialog
        open={!!confirmDeleteOrder}
        message={t('admin.confirmDelete')}
        onConfirm={() => confirmDeleteOrder && handleDeleteOrder(confirmDeleteOrder)}
        onCancel={() => setConfirmDeleteOrder(null)}
      />
      <ConfirmDialog
        open={!!confirmDeleteProduct}
        message={t('admin.confirmDelete')}
        onConfirm={() => confirmDeleteProduct && handleDeleteProduct(confirmDeleteProduct)}
        onCancel={() => setConfirmDeleteProduct(null)}
      />
    </div>
  );
};

// ─── Multi-image upload zone ───
function MultiImageUpload({ images, onChange, lang }: { images: string[]; onChange: (imgs: string[]) => void; lang: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const processFiles = useCallback(async (files: FileList) => {
    const remaining = 5 - images.length;
    if (remaining <= 0) {
      toast.error(lang === 'ru' ? 'Максимум 5 фото' : 'Max 5 images');
      return;
    }
    const toProcess = Array.from(files).slice(0, remaining);
    const results: string[] = [];
    for (const file of toProcess) {
      if (!IMAGE_TYPES.includes(file.type)) continue;
      if (file.size > MAX_IMAGE_SIZE) continue;
      try {
        results.push(await compressImage(file));
      } catch { /* skip */ }
    }
    if (results.length > 0) {
      onChange([...images, ...results]);
    }
  }, [images, onChange, lang]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
        {lang === 'ru' ? 'Фото товара' : 'Product photos'} ({images.length}/5)
      </label>
      <div className="grid grid-cols-5 gap-2 mb-2">
        {images.map((img, idx) => (
          <div key={idx} className="relative aspect-square rounded-lg overflow-hidden bg-muted border border-border group">
            <img src={img} alt="" className="w-full h-full object-cover" />
            {idx === 0 && (
              <span className="absolute top-1 left-1 text-[8px] bg-accent text-accent-foreground px-1 rounded">
                {lang === 'ru' ? 'Главное' : 'Main'}
              </span>
            )}
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={10} />
            </button>
          </div>
        ))}
        {images.length < 5 && (
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`aspect-square border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer transition-colors ${
              dragOver ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'
            }`}
          >
            <Plus size={16} className="text-muted-foreground" />
            <input
              ref={inputRef}
              type="file"
              accept={IMAGE_TYPES.join(',')}
              multiple
              className="hidden"
              onChange={e => { if (e.target.files) processFiles(e.target.files); e.target.value = ''; }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Video upload zone ───
function VideoUploadZone({ value, onUpload, onClear, lang }: { value?: string; onUpload: (url: string) => void; onClear: () => void; lang: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    if (!VIDEO_TYPES.includes(file.type)) { toast.error('Unsupported video format'); return; }
    if (file.size > MAX_VIDEO_SIZE) { toast.error('Video too large (max 20MB)'); return; }
    try {
      const dataUrl = await fileToDataUrl(file);
      onUpload(dataUrl);
    } catch { toast.error('Failed to process video'); }
  }, [onUpload]);

  return (
    <div>
      <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">
        {lang === 'ru' ? 'Видео (необязательно)' : 'Video (optional)'}
      </label>
      {value ? (
        <div className="relative rounded-lg overflow-hidden bg-muted border border-border">
          <video src={value} controls className="w-full max-h-32 object-contain" />
          <button type="button" onClick={onClear} className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1">
            <X size={12} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer border-border hover:border-accent/50 transition-colors"
        >
          <Film size={20} className="mx-auto mb-1 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            {lang === 'ru' ? 'Загрузить видео (до 20MB)' : 'Upload video (up to 20MB)'}
          </p>
          <input ref={inputRef} type="file" accept={VIDEO_TYPES.join(',')} className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); }} />
        </div>
      )}
    </div>
  );
}

// ─── Product Form ───
function ProductForm({ product, onSave, onCancel, t, lang }: { product: Product; onSave: (p: Product) => void; onCancel: () => void; t: (k: any) => string; lang: string }) {
  const [form, setForm] = useState<Product>({ ...product, images: product.images || [] });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Sync main image from images array
    const finalProduct = {
      ...form,
      image: form.images && form.images.length > 0 ? form.images[0] : form.image,
    };
    onSave(finalProduct);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <InputField label={`${t('field.name')} (EN)`} value={form.name.en} onChange={v => setForm({ ...form, name: { ...form.name, en: v } })} />
        <InputField label={`${t('field.name')} (RU)`} value={form.name.ru} onChange={v => setForm({ ...form, name: { ...form.name, ru: v } })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <InputField label={t('field.price')} value={form.price.toString()} onChange={v => setForm({ ...form, price: Number(v) })} type="number" />
        <div>
          <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">{t('field.category')}</label>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as any, subcategory: e.target.value === 'accessories' ? form.subcategory : undefined })} className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm">
            <option value="tote">Tote</option>
            <option value="clutch">Clutch</option>
            <option value="crossbody">Crossbody</option>
            <option value="mini">Mini</option>
            <option value="accessories">{t('catalog.accessories')}</option>
          </select>
        </div>
      </div>

      {/* Subcategory for accessories */}
      {form.category === 'accessories' && (
        <InputField
          label={t('admin.subcategory')}
          value={form.subcategory || ''}
          onChange={v => setForm({ ...form, subcategory: v || undefined })}
        />
      )}

      {/* Multi-image upload */}
      <MultiImageUpload
        images={form.images || []}
        onChange={imgs => setForm({ ...form, images: imgs })}
        lang={lang}
      />

      {/* Fallback single image URL if no uploaded images */}
      {(!form.images || form.images.length === 0) && (
        <InputField
          label={lang === 'ru' ? 'Или URL изображения' : 'Or image URL'}
          value={form.image}
          onChange={v => setForm({ ...form, image: v })}
        />
      )}

      {/* Video */}
      <VideoUploadZone
        value={form.video}
        onUpload={dataUrl => setForm({ ...form, video: dataUrl })}
        onClear={() => setForm({ ...form, video: undefined })}
        lang={lang}
      />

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
      <div className="flex gap-3 pt-2">
        <button type="submit" className="bg-accent text-accent-foreground px-6 py-2.5 rounded-md text-sm tracking-widest uppercase hover:opacity-90 transition-opacity">
          {t('admin.save')}
        </button>
        <button type="button" onClick={onCancel} className="text-sm text-muted-foreground hover:text-foreground px-4 py-2.5">
          {t('admin.cancel')}
        </button>
      </div>
    </form>
  );
}

function InputField({ label, value, onChange, type = 'text', textarea = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; textarea?: boolean }) {
  const cls = "w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50";
  return (
    <div>
      {label && <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">{label}</label>}
      {textarea ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} rows={3} className={`${cls} resize-none`} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} className={cls} />
      )}
    </div>
  );
}

export default Admin;
