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
