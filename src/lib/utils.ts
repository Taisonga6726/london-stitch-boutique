import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Currency, Product } from "./products";
import { CURRENCY_SYMBOLS } from "./products";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Cross-rates: how much 1 unit of `from` is worth in `to`
const RATES_TO_GBP: Record<Currency, number> = {
  GBP: 1,
  EUR: 1 / 1.17,
  USD: 1 / 1.27,
  RUB: 1 / 118,
};

function convert(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  const inGbp = amount * RATES_TO_GBP[from];
  const result = inGbp / RATES_TO_GBP[to];
  return Math.round(result);
}

/** Get price in a specific currency (manual override or auto-converted) */
export function getProductPrice(product: Product, currency: Currency): number {
  if (currency === product.currency) return product.price;
  if (product.prices?.[currency] != null) return product.prices[currency]!;
  return convert(product.price, product.currency, currency);
}

/** Format main price with symbol */
export function formatMainPrice(product: Product): string {
  const sym = CURRENCY_SYMBOLS[product.currency];
  return product.currency === 'RUB'
    ? `${product.price.toLocaleString('ru-RU')} ${sym}`
    : `${sym}${product.price}`;
}

/** Format other currencies as a short line */
export function formatOtherPrices(product: Product): string {
  const others: Currency[] = (['GBP', 'EUR', 'USD', 'RUB'] as Currency[]).filter(c => c !== product.currency);
  return others.map(c => {
    const val = getProductPrice(product, c);
    const sym = CURRENCY_SYMBOLS[c];
    return c === 'RUB' ? `${val.toLocaleString('ru-RU')} ${sym}` : `${sym}${val}`;
  }).join(' · ');
}

/** Legacy compat — full price string */
export function formatPriceMulti(gbp: number): string {
  const eur = Math.round(gbp * 1.17);
  const usd = Math.round(gbp * 1.27);
  const rub = Math.round(gbp * 118);
  return `£${gbp} / €${eur} / $${usd} / ₽${rub.toLocaleString('ru-RU')}`;
}

export function formatPriceShort(gbp: number): string {
  const eur = Math.round(gbp * 1.17);
  const usd = Math.round(gbp * 1.27);
  const rub = Math.round(gbp * 118);
  return `≈ €${eur} · $${usd} · ₽${rub.toLocaleString('ru-RU')}`;
}
