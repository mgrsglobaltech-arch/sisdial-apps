import type { CartItem } from './types';
import { SETTINGS, tierOf } from './data';

export const COUPONS: Record<string, { label: string; pct?: number; flat?: number }> = {
  SISDIAL10: { label: '10% off your first booking', pct: 0.1 },
  VIZAG500: { label: '₹500 off in Visakhapatnam', flat: 500 },
};

export function designFee(vehicleId: string) {
  return SETTINGS.design.byTier[tierOf(vehicleId)];
}

export interface Totals { subtotal: number; design: number; discount: number; wallet: number; taxable: number; gst: number; total: number; savings: number }

export function cartTotals(items: CartItem[], opts: { coupon?: string | null; walletAvailable?: number; useWallet?: boolean } = {}): Totals {
  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const savings = items.reduce((s, i) => s + ((i.mrp ?? i.price) - i.price), 0);
  const design = items.reduce((s, i) => s + (i.creative === 'design' ? designFee(i.vehicleId) : 0), 0);
  const c = opts.coupon ? COUPONS[opts.coupon] : undefined;
  const discount = c ? Math.round(c.pct ? subtotal * c.pct : c.flat ?? 0) : 0;
  const pre = subtotal + design - discount;
  const gst = Math.round(pre * SETTINGS.gstRate);
  const gross = pre + gst;
  const wallet = opts.useWallet ? Math.min(opts.walletAvailable ?? 0, gross) : 0;
  return { subtotal, design, discount, wallet, taxable: pre, gst, total: gross - wallet, savings };
}
