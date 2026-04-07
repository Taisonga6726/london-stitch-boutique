export interface Product {
  id: string;
  name: { en: string; ru: string };
  price: number;
  image: string;
  category: 'tote' | 'clutch' | 'crossbody' | 'mini';
  materials: { en: string; ru: string };
  dimensions: { en: string; ru: string };
  description: { en: string; ru: string };
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  comment: string;
  status: 'new' | 'progress' | 'done';
  date: string;
}

const PRODUCTS_KEY = 'larisa-products';
const ORDERS_KEY = 'larisa-orders';

export const defaultProducts: Product[] = [
  {
    id: '1',
    name: { en: 'Cloud Tote', ru: 'Тоут «Облако»' },
    price: 185,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&h=700&fit=crop',
    category: 'tote',
    materials: { en: 'Italian cotton yarn, silk lining', ru: 'Итальянская хлопковая пряжа, шёлковая подкладка' },
    dimensions: { en: '35 × 30 × 12 cm', ru: '35 × 30 × 12 см' },
    description: { en: 'A generous tote with a soft cloud-like texture. Perfect for everyday elegance.', ru: 'Вместительный тоут с мягкой текстурой облака. Идеален для повседневной элегантности.' },
  },
  {
    id: '2',
    name: { en: 'Lavender Clutch', ru: 'Клатч «Лаванда»' },
    price: 120,
    image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&h=700&fit=crop',
    category: 'clutch',
    materials: { en: 'Merino wool, magnetic clasp', ru: 'Шерсть мериноса, магнитная застёжка' },
    dimensions: { en: '25 × 15 × 5 cm', ru: '25 × 15 × 5 см' },
    description: { en: 'An elegant evening clutch in soft lavender tones. Handknitted with love.', ru: 'Элегантный вечерний клатч в нежных лавандовых тонах. Связан с любовью.' },
  },
  {
    id: '3',
    name: { en: 'Thames Crossbody', ru: 'Кроссбоди «Темза»' },
    price: 165,
    image: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=600&h=700&fit=crop',
    category: 'crossbody',
    materials: { en: 'Organic cotton, leather strap', ru: 'Органический хлопок, кожаный ремешок' },
    dimensions: { en: '22 × 18 × 8 cm', ru: '22 × 18 × 8 см' },
    description: { en: 'A compact crossbody inspired by London riverside walks. Adjustable strap included.', ru: 'Компактная кроссбоди, вдохновлённая прогулками вдоль Темзы. Регулируемый ремешок в комплекте.' },
  },
  {
    id: '4',
    name: { en: 'Rosé Mini', ru: 'Мини «Розе»' },
    price: 95,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=700&fit=crop',
    category: 'mini',
    materials: { en: 'Cashmere blend yarn', ru: 'Пряжа с кашемиром' },
    dimensions: { en: '16 × 12 × 6 cm', ru: '16 × 12 × 6 см' },
    description: { en: 'A petite treasure in dusty rose. Just enough for your essentials.', ru: 'Миниатюрное сокровище в пыльно-розовом цвете. Ровно для самого необходимого.' },
  },
  {
    id: '5',
    name: { en: 'Ivory Dream Tote', ru: 'Тоут «Кремовая мечта»' },
    price: 210,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=700&fit=crop',
    category: 'tote',
    materials: { en: 'Premium alpaca yarn, cotton lining', ru: 'Премиальная пряжа альпака, хлопковая подкладка' },
    dimensions: { en: '40 × 35 × 14 cm', ru: '40 × 35 × 14 см' },
    description: { en: 'Our signature oversized tote in creamy ivory. A statement piece for any occasion.', ru: 'Наш фирменный объёмный тоут в кремово-молочном цвете. Заметная вещь для любого случая.' },
  },
  {
    id: '6',
    name: { en: 'Mayfair Clutch', ru: 'Клатч «Мэйфэр»' },
    price: 140,
    image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=600&h=700&fit=crop',
    category: 'clutch',
    materials: { en: 'Silk-cotton blend, gold hardware', ru: 'Шёлково-хлопковая пряжа, золотая фурнитура' },
    dimensions: { en: '28 × 16 × 4 cm', ru: '28 × 16 × 4 см' },
    description: { en: 'Inspired by the sophistication of Mayfair. An evening essential with golden details.', ru: 'Вдохновлён утончённостью Мэйфэра. Вечерний аксессуар с золотыми деталями.' },
  },
];

export function getProducts(): Product[] {
  const stored = localStorage.getItem(PRODUCTS_KEY);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(defaultProducts));
  return defaultProducts;
}

export function saveProducts(products: Product[]) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getOrders(): Order[] {
  const stored = localStorage.getItem(ORDERS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveOrder(order: Order) {
  const orders = getOrders();
  orders.unshift(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function updateOrderStatus(orderId: string, status: Order['status']) {
  const orders = getOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx !== -1) {
    orders[idx].status = status;
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }
}
