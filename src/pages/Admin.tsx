import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts, saveProducts, getOrders, updateOrderStatus, deleteOrder, getProductImage, Product, Order, Currency, CURRENCY_SYMBOLS } from '@/lib/products';
import { formatMainPrice } from '@/lib/utils';
import { Trash2, Edit, Plus, LogOut, X, Film, Search, ChevronUp, ChevronDown, AlertTriangle, Package, ShoppingCart, BarChart3, CircleDot, MessageSquare, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

import StarBorder from '@/components/StarBorder';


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

function statusColor(status: Order['status']) {
  switch (status) {
    case 'new': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
    case 'progress': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
    case 'done': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
    case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
  }
}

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

type AdminTab = 'dashboard' | 'orders' | 'products' | 'chats';
type CategoryFilter = 'all' | 'tote' | 'clutch' | 'crossbody' | 'mini' | 'accessories';

interface ChatSession {
  id: string;
  name: string;
  phone: string;
  status: string;
  has_ticket: boolean;
  created_at: string;
}
interface ChatMessage {
  id: string;
  session_id: string;
  role: string;
  content: string;
  created_at: string;
}
interface ChatTicket {
  id: string;
  session_id: string;
  reason: string;
  status: string;
  created_at: string;
}

const Admin = () => {
  const { lang, t } = useTranslation();
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Orders state
  const [orderFilter, setOrderFilter] = useState<'all' | 'new' | 'progress' | 'done' | 'cancelled'>('all');
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState<string | null>(null);

  // Products state
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<CategoryFilter>('all');
  const [confirmDeleteProduct, setConfirmDeleteProduct] = useState<string | null>(null);

  // Chat state
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatTickets, setChatTickets] = useState<ChatTicket[]>([]);
  const [chatFilter, setChatFilter] = useState<'all' | 'active' | 'tickets'>('all');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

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
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  }), [orders]);

  const filteredProducts = useMemo(() => {
    let result = products;
    if (productCategoryFilter !== 'all') {
      result = result.filter(p => p.category === productCategoryFilter);
    }
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      result = result.filter(p =>
        p.name.en.toLowerCase().includes(q) || p.name.ru.toLowerCase().includes(q)
      );
    }
    return result;
  }, [products, productSearch, productCategoryFilter]);

  // Dashboard stats
  const dashboardStats = useMemo(() => {
    const today = new Date().toDateString();
    const todayOrders = orders.filter(o => new Date(o.date).toDateString() === today);
    return {
      totalOrders: orders.length,
      totalProducts: products.length,
      totalSales: orders.reduce((sum, o) => sum + o.total, 0),
      todaySales: todayOrders.reduce((sum, o) => sum + o.total, 0),
      todayOrderCount: todayOrders.length,
      inStockCount: products.filter(p => p.inStock !== false).length,
      outOfStockCount: products.filter(p => p.inStock === false).length,
    };
  }, [orders, products]);

  const adminFetch = useCallback(async (action: string, extra: Record<string, string> = {}, passwordOverride?: string) => {
    const pw = passwordOverride || pass;
    const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
      body: JSON.stringify({ password: pw, action, ...extra }),
    });
    if (!resp.ok) throw new Error('Admin fetch failed');
    return resp.json();
  }, [pass]);

  const loadChats = useCallback(async () => {
    try {
      const [sessResp, tickResp] = await Promise.all([
        adminFetch('get_sessions'),
        adminFetch('get_tickets'),
      ]);
      if (sessResp.sessions) setChatSessions(sessResp.sessions as ChatSession[]);
      if (tickResp.tickets) setChatTickets(tickResp.tickets as ChatTicket[]);
    } catch (err) {
      console.error('Failed to load chats:', err);
    }
  }, [adminFetch]);

  const loadChatMessages = useCallback(async (sessionId: string) => {
    try {
      const resp = await adminFetch('get_messages', { session_id: sessionId });
      if (resp.messages) setChatMessages(resp.messages as ChatMessage[]);
      setSelectedChatId(sessionId);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  }, [adminFetch]);

  useEffect(() => {
    if (authed) {
      setProducts(getProducts());
      setOrders(getOrders());
      loadChats();
    }
  }, [authed, loadChats]);

  const filteredChatSessions = useMemo(() => {
    if (chatFilter === 'active') return chatSessions.filter(s => s.status === 'active');
    if (chatFilter === 'tickets') return chatSessions.filter(s => s.has_ticket);
    return chatSessions;
  }, [chatSessions, chatFilter]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      await adminFetch('get_sessions', {}, pass);
      setAuthed(true);
    } catch {
      setLoginError(lang === 'ru' ? 'Неверный пароль' : 'Invalid password');
    } finally {
      setLoginLoading(false);
    }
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
            disabled={loginLoading}
          />
          {loginError && <p className="text-sm text-destructive">{loginError}</p>}
          <StarBorder as="button" type="submit" color="#d0a8d7" speed="5s" fullWidth disabled={loginLoading}>
            <span className="block w-full py-2.5 text-sm tracking-widest uppercase text-foreground bg-[#d0a8d7] font-serif">
              {loginLoading ? '...' : t('admin.loginBtn')}
            </span>
          </StarBorder>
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

  const handleToggleInStock = (id: string) => {
    const updated = products.map(p =>
      p.id === id ? { ...p, inStock: p.inStock === false ? true : false } : p
    );
    saveProducts(updated);
    setProducts(updated);
    toast.success(lang === 'ru' ? 'Наличие обновлено' : 'Stock updated');
  };

  const openAddProduct = () => {
    setEditingProduct({
      id: Date.now().toString(),
      name: { en: '', ru: '' },
      price: 0,
      currency: 'GBP',
      image: '',
      images: [],
      category: 'tote',
      inStock: true,
      materials: { en: '', ru: '' },
      dimensions: { en: '', ru: '' },
      description: { en: '', ru: '' },
    });
    setModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct({ ...p, images: p.images || [], inStock: p.inStock !== false, currency: p.currency || 'GBP' });
    setModalOpen(true);
  };

  const orderFilterButtons: { value: typeof orderFilter; labelKey: string }[] = [
    { value: 'all', labelKey: 'admin.filterAll' },
    { value: 'new', labelKey: 'admin.status.new' },
    { value: 'progress', labelKey: 'admin.status.progress' },
    { value: 'done', labelKey: 'admin.status.done' },
    { value: 'cancelled', labelKey: 'admin.status.cancelled' },
  ];

  const categoryFilterButtons: { value: CategoryFilter; label: string }[] = [
    { value: 'all', label: t('admin.filterAll') },
    { value: 'tote', label: t('catalog.tote') },
    { value: 'clutch', label: t('catalog.clutch') },
    { value: 'crossbody', label: t('catalog.crossbody') },
    { value: 'mini', label: t('catalog.mini') },
    { value: 'accessories', label: t('catalog.accessories') },
  ];


  const handleCloseChat = async (sessionId: string) => {
    await adminFetch('close_session', { session_id: sessionId });
    loadChats();
    toast.success(lang === 'ru' ? 'Сессия закрыта' : 'Session closed');
  };

  const handleResolveTicket = async (ticketId: string) => {
    await adminFetch('resolve_ticket', { ticket_id: ticketId });
    loadChats();
    toast.success(lang === 'ru' ? 'Тикет решён' : 'Ticket resolved');
  };

  const tabs: { value: AdminTab; labelKey: string; icon: React.ReactNode }[] = [
    { value: 'dashboard', labelKey: 'admin.dashboard', icon: <BarChart3 size={14} /> },
    { value: 'orders', labelKey: 'admin.orders', icon: <ShoppingCart size={14} /> },
    { value: 'products', labelKey: 'admin.products', icon: <Package size={14} /> },
    { value: 'chats', labelKey: 'admin.chats', icon: <MessageSquare size={14} /> },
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
        {tabs.map(tb => (
          <button
            key={tb.value}
            onClick={() => setTab(tb.value)}
            className={`pb-3 text-sm tracking-widest uppercase transition-colors relative flex items-center gap-1.5 ${
              tab === tb.value ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tb.icon}
            {t(tb.labelKey as any)}
            {tb.value === 'orders' && orderCounts.new > 0 && (
              <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full bg-amber-500 text-white">
                {orderCounts.new}
              </span>
            )}
            {tb.value === 'products' && (
              <span className="ml-1 text-xs text-muted-foreground">({products.length})</span>
            )}
            {tab === tb.value && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
          </button>
        ))}
      </div>

      {/* ─── DASHBOARD TAB ─── */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card rounded-xl p-5 border border-border/50 space-y-1">
              <p className="text-xs text-muted-foreground tracking-widest uppercase">{t('admin.totalOrders')}</p>
              <p className="text-2xl font-semibold">{dashboardStats.totalOrders}</p>
            </div>
            <div className="bg-card rounded-xl p-5 border border-border/50 space-y-1">
              <p className="text-xs text-muted-foreground tracking-widest uppercase">{t('admin.totalProducts')}</p>
              <p className="text-2xl font-semibold">{dashboardStats.totalProducts}</p>
            </div>
            <div className="bg-card rounded-xl p-5 border border-border/50 space-y-1">
              <p className="text-xs text-muted-foreground tracking-widest uppercase">{t('admin.totalSales')}</p>
              <p className="text-2xl font-semibold text-accent">£{dashboardStats.totalSales}</p>
            </div>
            <div className="bg-card rounded-xl p-5 border border-border/50 space-y-1">
              <p className="text-xs text-muted-foreground tracking-widest uppercase">{t('admin.todaySales')}</p>
              <p className="text-2xl font-semibold">£{dashboardStats.todaySales}</p>
              <p className="text-[10px] text-muted-foreground">{dashboardStats.todayOrderCount} {t('admin.orders').toLowerCase()}</p>
            </div>
          </div>

          {/* Order status breakdown */}
          <div className="bg-card rounded-xl p-5 border border-border/50">
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-3">{t('admin.orders')}</p>
            <div className="flex gap-4 flex-wrap">
              {(['new', 'progress', 'done', 'cancelled'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => { setTab('orders'); setOrderFilter(s); }}
                  className="flex items-center gap-2"
                >
                  <span className={`text-xs font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full ${statusColor(s)}`}>
                    {t(`admin.status.${s}` as any)}
                  </span>
                  <span className="text-lg font-semibold">{orderCounts[s]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Stock overview */}
          <div className="bg-card rounded-xl p-5 border border-border/50">
            <p className="text-xs text-muted-foreground tracking-widest uppercase mb-3">{t('admin.products')}</p>
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <CircleDot size={14} className="text-emerald-500" />
                <span className="text-sm">{t('admin.inStock')}: <strong>{dashboardStats.inStockCount}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <CircleDot size={14} className="text-muted-foreground" />
                <span className="text-sm">{t('admin.outOfStock')}: <strong>{dashboardStats.outOfStockCount}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="flex gap-3">
            <button onClick={() => setTab('orders')} className="flex items-center gap-2 bg-muted px-4 py-2.5 rounded-md text-sm hover:bg-muted/80 transition-colors">
              <ShoppingCart size={14} /> {t('admin.orders')}
            </button>
            <button onClick={() => setTab('products')} className="flex items-center gap-2 bg-muted px-4 py-2.5 rounded-md text-sm hover:bg-muted/80 transition-colors">
              <Package size={14} /> {t('admin.products')}
            </button>
          </div>
        </div>
      )}

      {/* ─── ORDERS TAB ─── */}
      {tab === 'orders' && (
        <div className="space-y-4">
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
                    <option value="cancelled">{t('admin.status.cancelled')}</option>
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
          <div className="flex items-center gap-3 mb-4 flex-wrap">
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

          {/* Category filter */}
          <div className="flex gap-2 flex-wrap mb-4">
            {categoryFilterButtons.map(f => (
              <button
                key={f.value}
                onClick={() => setProductCategoryFilter(f.value)}
                className={`text-xs tracking-widest uppercase px-3 py-1.5 rounded-full transition-colors ${
                  productCategoryFilter === f.value
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredProducts.map((p, idx) => (
              <div key={p.id} className="flex items-center gap-4 bg-card p-3 rounded-xl border border-border/50 hover:border-accent/30 transition-colors">
                <img src={getProductImage(p)} alt="" className="w-20 h-24 object-cover rounded-lg" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name[lang]}</p>
                  <p className="text-xs text-muted-foreground">{formatMainPrice(p)} · {t(`catalog.${p.category}` as any)}{p.subcategory ? ` · ${p.subcategory}` : ''}</p>
                  {p.images && p.images.length > 0 && (
                    <p className="text-[10px] text-muted-foreground">{p.images.length} {lang === 'ru' ? 'фото' : 'photos'}</p>
                  )}
                </div>
                {/* In stock toggle */}
                <button
                  onClick={() => handleToggleInStock(p.id)}
                  title={p.inStock === false ? t('admin.outOfStock') : t('admin.inStock')}
                  className="shrink-0"
                >
                  <CircleDot size={18} className={p.inStock === false ? 'text-muted-foreground' : 'text-emerald-500'} />
                </button>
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

      {/* ─── CHATS TAB ─── */}
      {tab === 'chats' && (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap mb-4">
            {([
              { value: 'all' as const, label: t('admin.chatAll' as any) },
              { value: 'active' as const, label: t('admin.chatActive' as any) },
              { value: 'tickets' as const, label: t('admin.chatWithTickets' as any) },
            ]).map(f => (
              <button
                key={f.value}
                onClick={() => setChatFilter(f.value)}
                className={`text-xs tracking-widest uppercase px-3 py-1.5 rounded-full transition-colors ${
                  chatFilter === f.value
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {f.label} ({f.value === 'all' ? chatSessions.length : f.value === 'active' ? chatSessions.filter(s => s.status === 'active').length : chatSessions.filter(s => s.has_ticket).length})
              </button>
            ))}
          </div>

          {filteredChatSessions.length === 0 && (
            <p className="text-muted-foreground text-sm py-8 text-center">{t('admin.chatNoSessions' as any)}</p>
          )}

          <div className="grid gap-3">
            {filteredChatSessions.map(session => (
              <div key={session.id} className="bg-card rounded-xl border border-border/50 overflow-hidden">
                <div className="flex items-center justify-between p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{session.name}</p>
                      <span className={`text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full ${
                        session.status === 'active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-muted text-muted-foreground'
                      }`}>
                        {session.status === 'active' ? t('admin.chatActive' as any) : t('admin.chatClosed' as any)}
                      </span>
                      {session.has_ticket && (
                        <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                          <Ticket size={10} className="inline mr-0.5" />
                          {t('admin.chatTicket' as any)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{session.phone} · {new Date(session.created_at).toLocaleDateString()} {new Date(session.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => selectedChatId === session.id ? setSelectedChatId(null) : loadChatMessages(session.id)}
                      className="text-xs bg-muted px-3 py-1.5 rounded-md hover:bg-muted/80"
                    >
                      {selectedChatId === session.id ? (lang === 'ru' ? 'Скрыть' : 'Hide') : (lang === 'ru' ? 'Переписка' : 'Messages')}
                    </button>
                    {session.status === 'active' && (
                      <button
                        onClick={() => handleCloseChat(session.id)}
                        className="text-xs text-muted-foreground hover:text-foreground px-2"
                      >
                        {t('admin.chatCloseSession' as any)}
                      </button>
                    )}
                  </div>
                </div>
                {selectedChatId === session.id && (
                  <div className="border-t border-border/50 p-4 max-h-80 overflow-y-auto space-y-2 bg-background/50">
                    {chatMessages.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-4">{lang === 'ru' ? 'Нет сообщений' : 'No messages'}</p>
                    )}
                    {chatMessages.map(msg => (
                      <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] px-3 py-1.5 rounded-lg text-xs leading-relaxed ${
                          msg.role === 'user' ? 'bg-accent/20 text-foreground' : 'bg-muted text-foreground'
                        }`}>
                          <span className="text-[10px] text-muted-foreground block mb-0.5">{msg.role === 'user' ? session.name : 'AI'}</span>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                    {chatTickets.filter(tk => tk.session_id === session.id).map(ticket => (
                      <div key={ticket.id} className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-amber-800 dark:text-amber-300">
                            <Ticket size={12} className="inline mr-1" />
                            {t('admin.chatTicket' as any)}: {ticket.reason || '—'}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                            ticket.status === 'open' ? 'bg-amber-200 text-amber-900' : 'bg-emerald-200 text-emerald-900'
                          }`}>
                            {ticket.status}
                          </span>
                        </div>
                        {ticket.status === 'open' && (
                          <button
                            onClick={() => handleResolveTicket(ticket.id)}
                            className="text-[10px] text-accent hover:underline"
                          >
                            {t('admin.chatResolveTicket' as any)}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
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
  const [form, setForm] = useState<Product>({ ...product, images: product.images || [], inStock: product.inStock !== false, currency: product.currency || 'GBP' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
      <div className="grid grid-cols-3 gap-3">
        <InputField label={t('field.price')} value={form.price.toString()} onChange={v => setForm({ ...form, price: Number(v) })} type="number" />
        <div>
          <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">{lang === 'ru' ? 'Валюта' : 'Currency'}</label>
          <select value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value as Currency })} className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm">
            <option value="GBP">£ GBP</option>
            <option value="EUR">€ EUR</option>
            <option value="USD">$ USD</option>
            <option value="RUB">₽ RUB</option>
          </select>
        </div>
        <div>
          <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">{t('field.category')}</label>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as any, subcategory: undefined })} className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm">
            <option value="tote">{t('catalog.tote')}</option>
            <option value="clutch">{t('catalog.clutch')}</option>
            <option value="crossbody">{t('catalog.crossbody')}</option>
            <option value="mini">{t('catalog.mini')}</option>
            <option value="accessories">{t('catalog.accessories')}</option>
          </select>
        </div>
      </div>

      {/* Optional prices in other currencies */}
      <div>
        <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
          {lang === 'ru' ? 'Цены в других валютах (необязательно)' : 'Prices in other currencies (optional)'}
        </label>
        <div className="grid grid-cols-4 gap-2">
          {(['GBP', 'EUR', 'USD', 'RUB'] as Currency[]).filter(c => c !== form.currency).map(c => (
            <div key={c}>
              <label className="block text-[10px] text-muted-foreground mb-0.5">{CURRENCY_SYMBOLS[c]} {c}</label>
              <input
                type="number"
                value={form.prices?.[c] ?? ''}
                onChange={e => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  setForm({ ...form, prices: { ...form.prices, [c]: val } });
                }}
                placeholder={lang === 'ru' ? 'Авто' : 'Auto'}
                className="w-full bg-background border border-border rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Subcategory */}
      {form.category === 'accessories' ? (
        <div>
          <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1">{t('admin.subcategory')}</label>
          <select
            value={form.subcategory || ''}
            onChange={e => setForm({ ...form, subcategory: e.target.value || undefined })}
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm"
          >
            <option value="">—</option>
            {(['chains', 'handles', 'straps', 'closures', 'lining', 'charms', 'details'] as const).map(sub => (
              <option key={sub} value={sub}>{t(`subcategory.${sub}` as any)}</option>
            ))}
          </select>
        </div>
      ) : (
        <InputField
          label={t('admin.subcategory')}
          value={form.subcategory || ''}
          onChange={v => setForm({ ...form, subcategory: v || undefined })}
        />
      )}

      {/* In Stock checkbox */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={form.inStock !== false}
          onChange={e => setForm({ ...form, inStock: e.target.checked })}
          className="w-4 h-4 rounded border-border accent-accent"
        />
        <span className="text-sm">{t('admin.inStock')}</span>
      </label>

      {/* Multi-image upload */}
      <MultiImageUpload
        images={form.images || []}
        onChange={imgs => setForm({ ...form, images: imgs })}
        lang={lang}
      />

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
