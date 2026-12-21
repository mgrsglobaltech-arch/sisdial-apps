import type { ProductCode } from './types';
import { TODAY, addDays } from './format';

export const FRANCHISEE = {
  name: 'Sri Sai Ads',
  owner: 'Anil Kumar',
  model: 'FOFO' as const,
  cityId: 'vsp',
  vehicleIds: ['v1', 'v2'],
  kyc: { pan: 'ABCPK••••K', bank: 'HDFC •••• 4821', gstin: '37ABCPK••••1Z5', status: 'approved' as const },
};

export const CUSTOMERS = [
  'Sri Lakshmi Jewellers', 'Vizag Fitness Hub', 'Green Leaf Café', 'Ravi Motors', 'Sai Krishna Silks', 'Dr. Rao Dental',
  'Bharat Mobiles', 'Hotel Daspalla', 'Coastal Realty', 'Swagath Bakery', 'Little Stars School', 'Kalyan Opticals',
];

export interface FBooking { id: string; vehicleId: string; customer: string; product: ProductCode; start: string; end: string; amount: number; creative: 'approved' | 'review' | 'design' | 'pending' }

export const FRANCHISE_BOOKINGS: FBooking[] = [
  { id: 'SD-24871', vehicleId: 'v1', customer: 'Sri Lakshmi Jewellers', product: 'shared', start: addDays(TODAY, -9), end: addDays(TODAY, 15), amount: 20000, creative: 'approved' },
  { id: 'SD-24880', vehicleId: 'v1', customer: 'Vizag Fitness Hub', product: 'shared', start: addDays(TODAY, -4), end: addDays(TODAY, 10), amount: 12750, creative: 'approved' },
  { id: 'SD-24884', vehicleId: 'v1', customer: 'Green Leaf Café', product: 'shared', start: addDays(TODAY, -2), end: addDays(TODAY, 7), amount: 9000, creative: 'approved' },
  { id: 'SD-24890', vehicleId: 'v1', customer: 'Ravi Motors', product: 'classified', start: addDays(TODAY, -1), end: addDays(TODAY, 4), amount: 2500, creative: 'approved' },
  { id: 'SD-24893', vehicleId: 'v1', customer: 'Sai Krishna Silks', product: 'shared', start: TODAY, end: addDays(TODAY, 24), amount: 20000, creative: 'approved' },
  { id: 'SD-24895', vehicleId: 'v1', customer: 'Dr. Rao Dental', product: 'shared', start: TODAY, end: addDays(TODAY, 9), amount: 9000, creative: 'review' },
  { id: 'SD-24902', vehicleId: 'v2', customer: 'Bharat Mobiles', product: 'solo', start: addDays(TODAY, 4), end: addDays(TODAY, 4), amount: 7500, creative: 'review' },
  { id: 'SD-24906', vehicleId: 'v2', customer: 'Hotel Daspalla', product: 'shared', start: addDays(TODAY, -6), end: addDays(TODAY, 8), amount: 12750, creative: 'approved' },
  { id: 'SD-24911', vehicleId: 'v2', customer: 'Coastal Realty', product: 'static', start: addDays(TODAY, -3), end: addDays(TODAY, 21), amount: 22500, creative: 'approved' },
  { id: 'SD-24918', vehicleId: 'v2', customer: 'Swagath Bakery', product: 'shared', start: addDays(TODAY, 2), end: addDays(TODAY, 11), amount: 9000, creative: 'design' },
];

export const EARNINGS = {
  week: 38640,
  month: 142800,
  pendingPayout: 38640,
  nextPayout: addDays(TODAY, (8 - new Date().getDay()) % 7 || 7),
  weekly: [21400, 26800, 31200, 29500, 35100, 38640],
  statements: [
    { id: 'PO-1052', period: 'This week', gross: 55200, share: 38640, status: 'scheduled' as const },
    { id: 'PO-1041', period: 'Last week', gross: 50143, share: 35100, status: 'paid' as const },
    { id: 'PO-1033', period: '2 weeks ago', gross: 42143, share: 29500, status: 'paid' as const },
    { id: 'PO-1024', period: '3 weeks ago', gross: 44571, share: 31200, status: 'paid' as const },
  ],
};

export const DRIVERS = [
  { id: 'd1', name: 'Ramesh K', phone: '+91 98480 •• 214', vehicleId: 'v1', onDuty: true },
  { id: 'd2', name: 'Prasad V', phone: '+91 99592 •• 870', vehicleId: 'v2', onDuty: false },
];

export const BACKPACK_ORDERS = [
  { id: 'BP-311', city: 'Nellore', devices: 8, days: 3, start: addDays(TODAY, 5), status: 'dispatched' as const, amount: 48000 },
  { id: 'BP-298', city: 'Visakhapatnam', devices: 6, days: 2, start: addDays(TODAY, -12), status: 'returned' as const, amount: 24000 },
];
