import bagBerryDuo from '@/assets/products/bag-berry-duo.jpg';
import bagBurgundyCream from '@/assets/products/bag-burgundy-cream.jpg';
import bagLavender from '@/assets/products/bag-lavender.jpg';
import bagOlive from '@/assets/products/bag-olive.jpg';
import bagRainbow from '@/assets/products/bag-rainbow.jpg';
import bagYellow from '@/assets/products/bag-yellow.jpg';
import bagRedJacket from '@/assets/products/bag-red-jacket.jpg';
import bagPinkJacket from '@/assets/products/bag-pink-jacket.jpg';
import bagBlueWhite from '@/assets/products/bag-blue-white.jpg';
import bagBordeauxCream2 from '@/assets/products/bag-bordeaux-cream2.jpg';
import bagPlumLattice from '@/assets/products/bag-plum-lattice.jpg';
import bagPurpleBraid from '@/assets/products/bag-purple-braid.webp';
import bagBlackBlush from '@/assets/products/bag-black-blush.png';
import accChains from '@/assets/products/acc-chains.jpg';
import accHandles from '@/assets/products/acc-handles.jpg';
import accStraps from '@/assets/products/acc-straps.jpg';
import accClosures from '@/assets/products/acc-closures.jpg';
import accLining from '@/assets/products/acc-lining.jpg';
import accCharms from '@/assets/products/acc-charms.jpg';
import accDetails from '@/assets/products/acc-details.jpg';

export type Currency = 'GBP' | 'EUR' | 'USD' | 'RUB';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  GBP: '£',
  EUR: '€',
  USD: '$',
  RUB: '₽',
};

export interface Product {
  id: string;
  name: { en: string; ru: string };
  price: number;
  currency: Currency;
  prices?: Partial<Record<Currency, number>>;
  image: string;
  images?: string[];
  video?: string;
  category: 'tote' | 'clutch' | 'crossbody' | 'mini' | 'accessories';
  subcategory?: string;
  inStock?: boolean;
  materials: { en: string; ru: string };
  dimensions: { en: string; ru: string };
  description: { en: string; ru: string };
  sortOrder?: number;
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
  status: 'new' | 'progress' | 'done' | 'cancelled';
  date: string;
}

const PRODUCTS_KEY = 'lkb-products';
const PRODUCTS_VERSION_KEY = 'lkb-products-version';
const PRODUCTS_VERSION = 'v3';
const ORDERS_KEY = 'lkb-orders';

export const defaultProducts: Product[] = [
  {
    id: '1',
    name: { en: 'Berry Duo Crossbody', ru: 'Кроссбоди «Ягодный дуэт»' },
    price: 195,
    currency: 'GBP',
    image: bagBerryDuo,
    category: 'crossbody',
    materials: { en: 'Premium acrylic yarn, gold-plated chain and clasp, silk scarf accent', ru: 'Премиальная акриловая пряжа, позолоченная цепочка и застёжка, шёлковый платок' },
    dimensions: { en: '22 × 16 × 8 cm', ru: '22 × 16 × 8 см' },
    description: { en: 'A stunning set of two bags in rich berry tones — deep plum colour-block satchel with a silk scarf detail and a textured fuchsia clutch with bobble stitch. Gold hardware adds a luxurious finish.', ru: 'Потрясающий набор из двух сумок в насыщенных ягодных тонах — структурированная сумка в цветовых блоках сливы с шёлковым платком и текстурная фуксиевая сумочка с узором «шишечки». Позолоченная фурнитура добавляет роскоши.' },
  },
  {
    id: '2',
    name: { en: 'Bordeaux & Cream Crossbody', ru: 'Кроссбоди «Бордо и крем»' },
    price: 175,
    currency: 'GBP',
    image: bagBurgundyCream,
    category: 'crossbody',
    materials: { en: 'Mercerised cotton, gold-plated hardware, studded knit strap', ru: 'Мерсеризованный хлопок, позолоченная фурнитура, вязаный ремень с заклёпками' },
    dimensions: { en: '18 × 15 × 7 cm', ru: '18 × 15 × 7 см' },
    description: { en: 'Classic contrast of deep burgundy and cream in a compact crossbody. Features tight crochet stitching, elegant gold corner plates, and a wide knit strap with decorative star studs. Perfect for everyday elegance.', ru: 'Классический контраст глубокого бордо и крема в компактной кроссбоди. Плотная вязка крючком, золотые угловые пластины и широкий вязаный ремень с декоративными заклёпками-звёздами. Идеальна для повседневной элегантности.' },
  },
  {
    id: '3',
    name: { en: 'Lavender Dream', ru: 'Клатч «Лавандовый сон»' },
    price: 155,
    currency: 'GBP',
    image: bagLavender,
    category: 'clutch',
    materials: { en: 'T-shirt yarn with metallic thread, gold push-lock clasp, chain strap', ru: 'Трикотажная пряжа с металлической нитью, замок push-lock, цепочка' },
    dimensions: { en: '20 × 14 × 8 cm', ru: '20 × 14 × 8 см' },
    description: { en: 'A dreamy lavender bag in chunky woven T-shirt yarn with shimmering metallic accents. Features a gold push-lock closure, woven chain strap, and a playful tassel. The basket-weave pattern creates a gorgeous textured surface.', ru: 'Мечтательная лавандовая сумка из объёмной трикотажной пряжи с мерцающими металлическими акцентами. Замок push-lock, плетёная цепочка и игривая кисточка. Узор «корзинка» создаёт великолепную текстурную поверхность.' },
  },
  {
    id: '4',
    name: { en: 'Olive Garden Mini', ru: 'Мини «Оливковый сад»' },
    price: 145,
    currency: 'GBP',
    image: bagOlive,
    category: 'mini',
    materials: { en: 'Mercerised cotton, silver-toned ornamental clasp, knit strap with chain', ru: 'Мерсеризованный хлопок, серебристая декоративная застёжка, вязаный ремень с цепочкой' },
    dimensions: { en: '16 × 12 × 8 cm', ru: '16 × 12 × 8 см' },
    description: { en: 'A refined mini bag in deep olive green with a dense seed stitch that gives it a structured, jewel-box shape. Adorned with an ornate silver clasp and a braided strap threaded with a delicate chain.', ru: 'Изысканная мини-сумка глубокого оливкового цвета с плотным жемчужным узором, придающим ей форму шкатулки. Украшена ажурной серебристой застёжкой и плетёным ремешком с деликатной цепочкой.' },
  },
  {
    id: '5',
    name: { en: 'Rainbow Braid Satchel', ru: 'Сэтчел «Радужная коса»' },
    price: 185,
    currency: 'GBP',
    image: bagRainbow,
    category: 'tote',
    materials: { en: 'Multi-colour T-shirt yarn, gold turn-lock clasp, braided handle', ru: 'Многоцветная трикотажная пряжа, золотой поворотный замок, плетёная ручка' },
    dimensions: { en: '22 × 18 × 10 cm', ru: '22 × 18 × 10 см' },
    description: { en: 'A joyful explosion of colour — lilac, sky blue, pink, and fuchsia braids woven into a playful satchel with a beige frame. Gold turn-lock closure and a multicolour tassel make this bag a true conversation starter.', ru: 'Радостный взрыв цвета — лиловые, голубые, розовые и фуксиевые косы, вплетённые в игривый сэтчел с бежевой рамкой. Золотой поворотный замок и многоцветная кисточка делают эту сумку настоящим арт-объектом.' },
  },
  {
    id: '6',
    name: { en: 'Sunflower Hobo', ru: 'Хобо «Подсолнух»' },
    price: 165,
    currency: 'GBP',
    image: bagYellow,
    category: 'tote',
    materials: { en: 'Cotton-polyester blend yarn, gold-plated hardware, ceramic bead accents', ru: 'Хлопково-полиэстерная пряжа, позолоченная фурнитура, керамические бусины' },
    dimensions: { en: '32 × 30 × 10 cm', ru: '32 × 30 × 10 см' },
    description: { en: 'A generous hobo bag in sunny golden yellow with vertical ribbed stitching. The soft, slouchy silhouette is complemented by a chunky braided strap with ceramic and gold bead details. Radiates warmth and summer vibes.', ru: 'Вместительная сумка хобо солнечно-жёлтого цвета с вертикальным рубчатым узором. Мягкий, расслабленный силуэт дополнен объёмным плетёным ремнём с керамическими и золотыми бусинами. Излучает тепло и летнее настроение.' },
  },
  {
    id: '7',
    name: { en: 'Red Moto Jacket Bag', ru: 'Сумка «Красная косуха»' },
    price: 220,
    currency: 'GBP',
    image: bagRedJacket,
    category: 'crossbody',
    materials: { en: 'Premium acrylic yarn, working zippers, gold stud buttons', ru: 'Премиальная акриловая пряжа, рабочие молнии, золотые кнопки' },
    dimensions: { en: '24 × 22 × 10 cm', ru: '24 × 22 × 10 см' },
    description: { en: 'A showstopping novelty bag shaped like a miniature moto jacket in deep crimson. Features real working zippers, gold stud buttons, and an embroidered "Handmade" label. An absolute collector\'s piece that turns heads everywhere.', ru: 'Потрясающая дизайнерская сумка в форме миниатюрной косухи глубокого малинового цвета. Настоящие рабочие молнии, золотые кнопки и вышитая надпись «Handmade». Абсолютный коллекционный экземпляр, привлекающий взгляды.' },
  },
  {
    id: '8',
    name: { en: 'Pink Moto Jacket Backpack', ru: 'Рюкзак «Розовая косуха»' },
    price: 235,
    currency: 'GBP',
    image: bagPinkJacket,
    category: 'tote',
    materials: { en: 'Cotton-acrylic blend, gold zippers, leather buckle belt, stud buttons', ru: 'Хлопково-акриловая пряжа, золотые молнии, кожаный ремень с пряжкой, кнопки' },
    dimensions: { en: '28 × 24 × 12 cm', ru: '28 × 24 × 12 см' },
    description: { en: 'The ultimate statement piece — a crocheted backpack in soft pink shaped like a biker jacket with gold zippers, stud buttons, and a leather buckle belt at the hem. Inspired by high fashion, crafted by hand with incredible attention to detail.', ru: 'Ультимативный арт-объект — вязаный рюкзак нежно-розового цвета в форме байкерской куртки с золотыми молниями, кнопками и кожаным ремнём с пряжкой. Вдохновлён высокой модой, связан вручную с невероятным вниманием к деталям.' },
  },
  {
    id: '9',
    name: { en: 'Azure & Snow Clutch', ru: 'Клатч «Лазурь и снег»' },
    price: 125,
    currency: 'GBP',
    image: bagBlueWhite,
    category: 'clutch',
    materials: { en: 'T-shirt yarn, gold chain strap, "Hand Made" label', ru: 'Трикотажная пряжа, золотая цепочка, лейбл «Hand Made»' },
    dimensions: { en: '24 × 14 × 6 cm', ru: '24 × 14 × 6 см' },
    description: { en: 'A fresh two-tone clutch in deep teal blue and crisp white. The puff stitch flap contrasts beautifully with the smooth body. Gold chain strap and a branded label complete this cheerful summer accessory.', ru: 'Свежий двухцветный клатч в глубоком бирюзово-синем и белоснежном цветах. Объёмный узор на клапане красиво контрастирует с гладким корпусом. Золотая цепочка и фирменный лейбл завершают этот жизнерадостный летний аксессуар.' },
  },
  {
    id: '10',
    name: { en: 'Bordeaux Glam Crossbody', ru: 'Кроссбоди «Бордо глэм»' },
    price: 185,
    currency: 'GBP',
    image: bagBordeauxCream2,
    category: 'crossbody',
    materials: { en: 'Mercerised cotton, gold corner plates and clasp, studded knit strap', ru: 'Мерсеризованный хлопок, золотые угловые пластины и застёжка, вязаный ремень с заклёпками' },
    dimensions: { en: '20 × 16 × 8 cm', ru: '20 × 16 × 8 см' },
    description: { en: 'A luxurious take on the classic colour-block — deep bordeaux framing a cream centre panel with black trim. Gold corner plates, a bar clasp, and a wide knit strap with star studs give it an unmistakable designer feel.', ru: 'Роскошная интерпретация классического колор-блока — глубокое бордо обрамляет кремовую центральную панель с чёрной окантовкой. Золотые угловые пластины, застёжка-планка и широкий ремень с заклёпками-звёздами создают безошибочно дизайнерский образ.' },
  },
  {
    id: '11',
    name: { en: 'Plum Lattice Satchel', ru: 'Сэтчел «Сливовая решётка»' },
    price: 210,
    currency: 'GBP',
    image: bagPlumLattice,
    category: 'crossbody',
    materials: { en: 'T-shirt yarn, gold hardware, woven chain shoulder strap', ru: 'Трикотажная пряжа, золотая фурнитура, плетёный ремень с цепочкой' },
    dimensions: { en: '26 × 20 × 12 cm', ru: '26 × 20 × 12 см' },
    description: { en: 'An architectural masterpiece in deep plum with an intricate lattice overlay that creates a mesmerising diamond pattern. Structured top-handle silhouette with a braided chain strap and a gold heart charm. True haute couture craftsmanship.', ru: 'Архитектурный шедевр глубокого сливового цвета с замысловатым решётчатым узором, создающим завораживающий ромбовидный рисунок. Структурированный силуэт с верхней ручкой, плетёный ремень с цепочкой и золотой подвеской-сердечком. Настоящее мастерство высокой моды.' },
  },
  {
    id: '12',
    name: { en: 'Violet Sunset Mini', ru: 'Мини «Фиолетовый закат»' },
    price: 155,
    currency: 'GBP',
    image: bagPurpleBraid,
    category: 'mini',
    materials: { en: 'Multi-colour T-shirt yarn, gold turn-lock clasp, chain strap, tassel', ru: 'Многоцветная трикотажная пряжа, золотой поворотный замок, цепочка, кисточка' },
    dimensions: { en: '18 × 14 × 8 cm', ru: '18 × 14 × 8 см' },
    description: { en: 'A vivid mini satchel woven from purple, pink, and peach braids — like a sunset captured in yarn. Gold turn-lock, chunky chain, and a playful multicolour tassel. The perfect evening companion that sparks joy.', ru: 'Яркая мини-сумка, сплетённая из фиолетовых, розовых и персиковых кос — словно закат, пойманный в пряжу. Золотой поворотный замок, массивная цепочка и игривая многоцветная кисточка. Идеальный вечерний спутник, дарящий радость.' },
  },
  {
    id: '13',
    name: { en: 'Noir & Blush Shoulder Bag', ru: 'Сумка «Нуар и румянец»' },
    price: 170,
    currency: 'GBP',
    image: bagBlackBlush,
    category: 'tote',
    materials: { en: 'Cotton-polyester yarn, gold hardware, leather tassel, magnetic clasp', ru: 'Хлопково-полиэстерная пряжа, золотая фурнитура, кожаная кисточка, магнитная застёжка' },
    dimensions: { en: '30 × 22 × 8 cm', ru: '30 × 22 × 8 см' },
    description: { en: 'A sophisticated shoulder bag with a bold black and blush colour-block design. Dense ribbed stitching, gold cap accents on the handles, and a leather tassel give this bag a refined Parisian edge. Spacious enough for daily essentials.', ru: 'Элегантная сумка на плечо с эффектным чёрно-розовым колор-блоком. Плотная рубчатая вязка, золотые колпачки на ручках и кожаная кисточка придают парижский шик. Достаточно вместительна для ежедневных вещей.' },
  },
  // ─── Accessories ───
  {
    id: '14',
    name: { en: 'Gold Chain Strap', ru: 'Золотая цепочка' },
    price: 35,
    currency: 'GBP',
    image: accChains,
    category: 'accessories',
    subcategory: 'chains',
    materials: { en: 'Gold-plated metal chain', ru: 'Позолоченная металлическая цепочка' },
    dimensions: { en: '120 cm', ru: '120 см' },
    description: { en: 'Elegant gold-plated chain strap, perfect as a replacement or accent for any knitted bag.', ru: 'Элегантная позолоченная цепочка, идеальна как замена или акцент для любой вязаной сумки.' },
  },
  {
    id: '15',
    name: { en: 'Knitted Handle', ru: 'Вязаная ручка' },
    price: 25,
    currency: 'GBP',
    image: accHandles,
    category: 'accessories',
    subcategory: 'handles',
    materials: { en: 'Premium cotton yarn, braided', ru: 'Премиальная хлопковая пряжа, плетение' },
    dimensions: { en: '40 cm', ru: '40 см' },
    description: { en: 'Hand-braided knitted handle in neutral tones. Soft yet sturdy.', ru: 'Вязаная ручка ручного плетения в нейтральных тонах. Мягкая и прочная.' },
  },
  {
    id: '16',
    name: { en: 'Leather Crossbody Strap', ru: 'Кожаный ремень' },
    price: 40,
    currency: 'GBP',
    image: accStraps,
    category: 'accessories',
    subcategory: 'straps',
    materials: { en: 'Genuine leather, gold buckle', ru: 'Натуральная кожа, золотая пряжка' },
    dimensions: { en: '80–130 cm (adjustable)', ru: '80–130 см (регулируемый)' },
    description: { en: 'Premium leather strap with adjustable length. Transforms any bag into a crossbody.', ru: 'Премиальный кожаный ремень с регулируемой длиной. Превращает любую сумку в кроссбоди.' },
  },
  {
    id: '17',
    name: { en: 'Gold Magnetic Clasp', ru: 'Золотой замок' },
    price: 12,
    currency: 'GBP',
    image: accClosures,
    category: 'accessories',
    subcategory: 'closures',
    materials: { en: 'Gold-plated metal, magnetic mechanism', ru: 'Позолоченный металл, магнитный механизм' },
    dimensions: { en: '3 × 2 cm', ru: '3 × 2 см' },
    description: { en: 'Elegant magnetic clasp for secure and stylish bag closure.', ru: 'Элегантный магнитный замок для надёжного и стильного закрытия сумки.' },
  },
  {
    id: '18',
    name: { en: 'Silk Lining', ru: 'Шёлковая подкладка' },
    price: 20,
    currency: 'GBP',
    image: accLining,
    category: 'accessories',
    subcategory: 'lining',
    materials: { en: '100% silk', ru: '100% шёлк' },
    dimensions: { en: '50 × 40 cm', ru: '50 × 40 см' },
    description: { en: 'Pre-cut silk lining in dusty rose, ready to sew into your bag.', ru: 'Готовая шёлковая подкладка пыльно-розового цвета для вшивания в сумку.' },
  },
  {
    id: '19',
    name: { en: 'Tassel Charm', ru: 'Подвеска-кисточка' },
    price: 15,
    currency: 'GBP',
    image: accCharms,
    category: 'accessories',
    subcategory: 'charms',
    materials: { en: 'Leather, gold-plated cap', ru: 'Кожа, позолоченный колпачок' },
    dimensions: { en: '8 cm', ru: '8 см' },
    description: { en: 'Decorative tassel charm with gold cap. Adds a luxurious finishing touch.', ru: 'Декоративная кисточка с золотым колпачком. Придаёт сумке роскошный штрих.' },
  },
  {
    id: '20',
    name: { en: 'Gold Hardware Set', ru: 'Набор фурнитуры' },
    price: 18,
    currency: 'GBP',
    image: accDetails,
    category: 'accessories',
    subcategory: 'details',
    materials: { en: 'Gold-plated metal', ru: 'Позолоченный металл' },
    dimensions: { en: 'Various sizes', ru: 'Разные размеры' },
    description: { en: 'Set of gold-plated rivets, rings, and studs for bag customisation.', ru: 'Набор позолоченных заклёпок, колец и кнопок для украшения сумки.' },
  },
];

export function getProducts(): Product[] {
  const storedVersion = localStorage.getItem(PRODUCTS_VERSION_KEY);
  if (storedVersion === PRODUCTS_VERSION) {
    const stored = localStorage.getItem(PRODUCTS_KEY);
    if (stored) return JSON.parse(stored);
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(defaultProducts));
  localStorage.setItem(PRODUCTS_VERSION_KEY, PRODUCTS_VERSION);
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

export function deleteOrder(orderId: string) {
  const orders = getOrders().filter(o => o.id !== orderId);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function getProductImage(product: Product): string {
  return (product.images && product.images.length > 0) ? product.images[0] : product.image;
}
