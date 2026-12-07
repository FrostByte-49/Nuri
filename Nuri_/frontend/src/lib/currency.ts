import { Country } from '../context/AppContext';

const INR_PER_USD = 84.5;

const RATES_FROM_INR: Record<Country, { symbol: string; rate: number; decimals: number }> = {
  IN: { symbol: '₹', rate: 1, decimals: 0 },
  US: { symbol: '$', rate: 1 / 84.5, decimals: 2 },
  GB: { symbol: '£', rate: 1 / 107.0, decimals: 2 },
  CA: { symbol: 'CA$', rate: 1 / 60.5, decimals: 2 },
  KR: { symbol: '₩', rate: 16.5, decimals: 0 },
};

export function formatConvertedPrice(
  priceDisplay: string | null | undefined,
  priceUsd: number,
  country: Country
): string {
  let inrAmount = priceUsd * INR_PER_USD;
  if (priceDisplay) {
    const numeric = parseFloat(priceDisplay.replace(/[^0-9.]/g, ''));
    if (!Number.isNaN(numeric) && numeric > 0) {
      if (priceDisplay.includes('₹') || numeric >= 100) {
        inrAmount = numeric;
      } else {
        inrAmount = numeric * INR_PER_USD;
      }
    }
  }

  const target = RATES_FROM_INR[country] || RATES_FROM_INR.IN;
  const converted = inrAmount * target.rate;
  if (target.decimals === 0) {
    return `${target.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${target.symbol}${converted.toFixed(target.decimals)}`;
}

export function formatKrwText(text: string, country: Country): string {
  if (!text) return text;
  const target = RATES_FROM_INR[country] || RATES_FROM_INR.IN;
  const krwRateFromInr = RATES_FROM_INR.KR.rate;

  const converted = text.replace(/₩\s*([\d,]+)/g, (_m, numStr) => {
    const krw = parseFloat(String(numStr).replace(/,/g, ''));
    if (Number.isNaN(krw)) return _m;
    if (country === 'KR') return `₩${Math.round(krw).toLocaleString('en-US')}`;
    const inr = krw / krwRateFromInr;
    const val = inr * target.rate;
    return target.decimals === 0
      ? `${target.symbol}${Math.round(val).toLocaleString('en-US')}`
      : `${target.symbol}${val.toFixed(target.decimals)}`;
  });

  return converted.replace(/\s*[–-]\s*/g, ' – ');
}
