import { create } from 'zustand';
import { SAMPLE_BOOKINGS, walletBalance, type Booking, type CartItem } from '@sisdial/core';

interface State {
  onboarded: boolean;
  profile: { name: string; business: string; gstin: string; city: string; phone: string };
  selected: string[];
  cart: CartItem[];
  coupon: string | null;
  useWallet: boolean;
  wallet: number;
  bookings: Booking[];
  referrer: boolean;
  lastOrder: string[];
  toggleVehicle: (id: string) => void;
  clearSelection: () => void;
  addToCart: (i: CartItem) => void;
  removeFromCart: (id: string) => void;
  setCreative: (id: string, c: CartItem['creative']) => void;
  set: (p: Partial<State>) => void;
  placeOrder: () => void;
}

export const useApp = create<State>((set, get) => ({
  onboarded: false,
  profile: { name: 'Anusha', business: 'Green Leaf Café', gstin: '', city: 'Visakhapatnam', phone: '' },
  selected: [],
  cart: [],
  coupon: null,
  useWallet: false,
  wallet: walletBalance(),
  bookings: SAMPLE_BOOKINGS,
  referrer: false,
  lastOrder: [],
  toggleVehicle: (id) => set((s) => ({ selected: s.selected.includes(id) ? s.selected.filter((x) => x !== id) : [...s.selected, id] })),
  clearSelection: () => set({ selected: [] }),
  addToCart: (i) => set((s) => ({ cart: [...s.cart.filter((c) => !(c.vehicleId === i.vehicleId && c.product === i.product)), i] })),
  removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((c) => c.id !== id) })),
  setCreative: (id, c) => set((s) => ({ cart: s.cart.map((x) => (x.id === id ? { ...x, creative: c } : x)) })),
  set: (p) => set(p),
  placeOrder: () => {
    const s = get();
    const ids = s.cart.map((_, i) => `SD-${25010 + i * 7 + Math.floor(Math.random() * 5)}`);
    const nb: Booking[] = s.cart.map((c, i) => ({
      id: ids[i], vehicleId: c.vehicleId, product: c.product, start: c.start, end: c.end, days: c.days + c.bonusDays, amount: c.price,
      status: 'paid', creativeStatus: c.creative === 'design' ? 'design' : c.creative === 'upload' ? 'review' : 'pending', proofs: [],
    }));
    set({ bookings: [...nb, ...s.bookings], cart: [], selected: [], coupon: null, useWallet: false, lastOrder: ids });
  },
}));
