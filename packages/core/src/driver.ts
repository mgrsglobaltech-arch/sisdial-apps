import type { ProductCode } from './types';
import { FRANCHISE_BOOKINGS } from './franchise';
import { TODAY } from './format';

export interface TodayAd { id: string; customer: string; product: ProductCode; file: string; size: string; proofsNeeded: number; proofsDone: number; status: 'approved' | 'review' }

export const DRIVER = { name: 'Ramesh K', vehicleId: 'v1', franchisee: 'Sri Sai Ads', phone: '+91 98480 •• 214' };

export const TODAY_ADS: TodayAd[] = FRANCHISE_BOOKINGS.filter((b) => b.vehicleId === 'v1' && b.start <= TODAY && b.end >= TODAY).map((b, i) => ({
  id: b.id,
  customer: b.customer,
  product: b.product,
  file: `${b.customer.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '')}-30s.mp4`,
  size: `${(8 + i * 3.4).toFixed(1)} MB`,
  proofsNeeded: b.product === 'solo' ? 2 : 1,
  proofsDone: i < 2 ? 1 : 0,
  status: b.creative === 'review' ? 'review' : 'approved',
}));
