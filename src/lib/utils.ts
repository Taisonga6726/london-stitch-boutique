import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Currency conversion from GBP
const RATES = {
  GBP: 1,
  EUR: 1.17,
  USD: 1.27,
  RUB: 118,
};

export function formatPriceMulti(gbp: number): string {
  const eur = Math.round(gbp * RATES.EUR);
  const usd = Math.round(gbp * RATES.USD);
  const rub = Math.round(gbp * RATES.RUB);
  return `£${gbp} / €${eur} / $${usd} / ₽${rub.toLocaleString('ru-RU')}`;
}

export function formatPriceShort(gbp: number): string {
  const eur = Math.round(gbp * RATES.EUR);
  const usd = Math.round(gbp * RATES.USD);
  const rub = Math.round(gbp * RATES.RUB);
  return `≈ €${eur} · $${usd} · ₽${rub.toLocaleString('ru-RU')}`;
}
