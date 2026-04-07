

## Комплексное обновление сайта: бренд LKB, палитра, контент, мультивалюта

Объединяем все утверждённые ранее изменения в один план.

---

### 1. Ребрендинг: LKB — Larisa Knit Boutique

- Логотип в Header: крупные золотые 3D-буквы **LKB** вместо «Larisa A.»
- Под аббревиатурой мелким шрифтом: «Larisa Knit Boutique»
- Обновить footer, hero-секцию, meta-title, favicon alt-текст
- Обновить `translations.ts` — все упоминания «Larisa A.» → «LKB · Larisa Knit Boutique»

### 2. Цветовая схема по референсам

- **Светлая тема**: фон `#F5F0FA`, primary фиолетовый `#6B21A8`, gold `#D4A017`, fuchsia `#C026D3`
- **Тёмная тема**: фон `#1A0A2E`, gold ярче, purple `#A855F7`
- Усиленный `.text-gold-3d` — многослойный text-shadow с мягкой пульсацией
- Обновить yarn-border на фиолетово-золотой градиент

### 3. Личный контент о Ларисе

- **About.tsx**: полная история Ларисы, философия бренда, процесс создания сумок
- **Hero**: подзаголовок «Авторские вязаные сумки от Ларисы · Лондон»
- **products.ts**: переписать описания 6 сумок с деталями о пряже и вдохновении
- **translations.ts**: все новые ключи на RU и EN

### 4. Мультивалютные цены (£ / € / $ / ₽)

- Базовая валюта — GBP (£), фиксированные курсы: EUR ×1.17, USD ×1.27, RUB ×118
- `utils.ts` — функции `formatPriceMulti()` и `formatPriceShort()`
- `ProductCard` — основная цена в £, мелким шрифтом ≈ €/$/₽
- `ProductDetail` — все 4 валюты
- `Cart` — итого во всех валютах
- Admin — ввод только в £

### Файлы для изменения

| Файл | Что меняется |
|---|---|
| `src/index.css` | Новая палитра, gold-3d эффект, yarn-border |
| `src/components/Header.tsx` | Логотип LKB + подпись |
| `src/components/Footer.tsx` | Бренд LKB |
| `src/pages/Index.tsx` | Hero, about-секция, градиенты |
| `src/pages/About.tsx` | Полная переработка — история Ларисы |
| `src/lib/translations.ts` | Все тексты RU/EN, бренд, описания |
| `src/lib/products.ts` | Описания товаров, цены в GBP |
| `src/lib/utils.ts` | Функции конвертации валют |
| `src/components/ProductCard.tsx` | Мультивалютная цена |
| `src/pages/ProductDetail.tsx` | Мультивалютная цена |
| `src/pages/Cart.tsx` | Итого в 4 валютах |
| `tailwind.config.ts` | Новые цветовые токены |
| `src/pages/Delivery.tsx` | Адрес-placeholder, мультивалюта в доставке |

