import bagBerryDuo from '@/assets/products/bag-berry-duo.jpg';
import bagBurgundyCream from '@/assets/products/bag-burgundy-cream.jpg';
import bagLavender from '@/assets/products/bag-lavender.jpg';
import bagOlive from '@/assets/products/bag-olive.jpg';
import bagRainbow from '@/assets/products/bag-rainbow.jpg';
import bagYellow from '@/assets/products/bag-yellow.jpg';
import bagRedJacket from '@/assets/products/bag-red-jacket.jpg';
import bagPinkJacket from '@/assets/products/bag-pink-jacket.jpg';

export interface Product {
  id: string;
  name: { en: string; ru: string };
  price: number;
  image: string;
  video?: string;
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

const PRODUCTS_KEY = 'lkb-products';
const ORDERS_KEY = 'lkb-orders';

export const defaultProducts: Product[] = [
  {
    id: '1',
    name: { en: 'Cloud Tote', ru: 'Тоут «Облако»' },
    price: 185,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&h=700&fit=crop',
    category: 'tote',
    materials: { en: 'Italian mercerised cotton, silk lining, handmade wooden buttons', ru: 'Итальянский мерсеризованный хлопок, шёлковая подкладка, деревянные пуговицы ручной работы' },
    dimensions: { en: '35 × 30 × 12 cm', ru: '35 × 30 × 12 см' },
    description: { en: 'Inspired by the soft cumulus clouds over Hyde Park. This generous tote features a billowing open-stitch pattern that creates an airy, cloud-like texture. Larisa spent two weeks perfecting each bag, using a special Italian cotton that holds its shape beautifully.', ru: 'Вдохновлён мягкими кучевыми облаками над Гайд-парком. Этот вместительный тоут отличается воздушным ажурным узором, создающим облачную текстуру. Лариса тратит две недели на каждую сумку, используя особый итальянский хлопок, прекрасно держащий форму.' },
  },
  {
    id: '2',
    name: { en: 'Lavender Clutch', ru: 'Клатч «Лаванда»' },
    price: 120,
    image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&h=700&fit=crop',
    category: 'clutch',
    materials: { en: 'Merino wool blend, magnetic clasp, suede inner pocket', ru: 'Пряжа из шерсти мериноса, магнитная застёжка, замшевый внутренний карман' },
    dimensions: { en: '25 × 15 × 5 cm', ru: '25 × 15 × 5 см' },
    description: { en: 'Named after the lavender fields of Kew Gardens. This elegant evening clutch in soft purple tones uses a dense basket-weave stitch that gives it a refined, structured look. Perfect for theatre nights and gallery openings.', ru: 'Назван в честь лавандовых полей Кью-Гарденс. Элегантный вечерний клатч в мягких фиолетовых тонах выполнен плотным узором «корзинка», придающим изысканную форму. Идеален для вечеров в театре и на вернисажах.' },
  },
  {
    id: '3',
    name: { en: 'Thames Crossbody', ru: 'Кроссбоди «Темза»' },
    price: 165,
    image: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=600&h=700&fit=crop',
    category: 'crossbody',
    materials: { en: 'Organic cotton, vegetable-tanned leather strap, brass hardware', ru: 'Органический хлопок, ремешок из кожи растительного дубления, латунная фурнитура' },
    dimensions: { en: '22 × 18 × 8 cm', ru: '22 × 18 × 8 см' },
    description: { en: 'Inspired by the flowing curves of the Thames. This compact crossbody features a wave-like cable stitch pattern and a hand-finished leather strap. Designed for Larisa\'s favourite pastime — long walks along the South Bank.', ru: 'Вдохновлена плавными изгибами Темзы. Компактная кроссбоди с волнообразным узором «коса» и кожаным ремешком ручной отделки. Создана для любимого занятия Ларисы — долгих прогулок по Саут-Бэнку.' },
  },
  {
    id: '4',
    name: { en: 'Rosé Mini', ru: 'Мини «Розе»' },
    price: 95,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=700&fit=crop',
    category: 'mini',
    materials: { en: 'Cashmere-silk blend, hand-dyed in dusty rose', ru: 'Кашемирово-шёлковая пряжа, ручное окрашивание в пыльно-розовый' },
    dimensions: { en: '16 × 12 × 6 cm', ru: '16 × 12 × 6 см' },
    description: { en: 'A petite treasure in a hand-dyed dusty rose shade. Larisa creates each one using a cashmere-silk blend that feels incredibly soft to the touch. Just enough space for your phone, cards, and lipstick.', ru: 'Миниатюрное сокровище в пыльно-розовом оттенке ручного крашения. Лариса создаёт каждую из кашемирово-шёлковой пряжи невероятной мягкости. Ровно для телефона, карточек и помады.' },
  },
  {
    id: '5',
    name: { en: 'Ivory Dream Tote', ru: 'Тоут «Кремовая мечта»' },
    price: 210,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=700&fit=crop',
    category: 'tote',
    materials: { en: 'Premium Peruvian alpaca yarn, organic cotton lining, mother-of-pearl buttons', ru: 'Премиальная перуанская пряжа альпака, подкладка из органического хлопка, перламутровые пуговицы' },
    dimensions: { en: '40 × 35 × 14 cm', ru: '40 × 35 × 14 см' },
    description: { en: 'Larisa\'s signature piece and bestseller. This oversized tote in creamy ivory features an intricate honeycomb pattern knitted from Peruvian alpaca. Two weeks of meticulous work go into every bag. A true statement piece.', ru: 'Фирменная модель Ларисы и бестселлер. Объёмный тоут кремово-молочного цвета с замысловатым узором «соты», связанный из перуанской альпаки. Две недели кропотливой работы в каждой сумке. Настоящий арт-объект.' },
  },
  {
    id: '6',
    name: { en: 'Mayfair Clutch', ru: 'Клатч «Мэйфэр»' },
    price: 140,
    image: 'https://images.unsplash.com/photo-1575032617751-6ddec2089882?w=600&h=700&fit=crop',
    category: 'clutch',
    materials: { en: 'Silk-cotton blend yarn, gold-plated magnetic clasp, satin lining', ru: 'Шёлково-хлопковая пряжа, позолоченная магнитная застёжка, атласная подкладка' },
    dimensions: { en: '28 × 16 × 4 cm', ru: '28 × 16 × 4 см' },
    description: { en: 'Named after London\'s most elegant neighbourhood. This evening clutch combines a refined herringbone stitch with gold-plated hardware. Larisa was inspired by the art deco facades of Mayfair\'s grand hotels.', ru: 'Назван в честь самого элегантного района Лондона. Вечерний клатч сочетает изысканный узор «ёлочка» с позолоченной фурнитурой. Лариса вдохновилась фасадами в стиле ар-деко гранд-отелей Мэйфэра.' },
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
