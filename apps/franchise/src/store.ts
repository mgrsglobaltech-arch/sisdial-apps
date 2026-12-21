import { create } from 'zustand';
import { DRIVERS, FRANCHISE_BOOKINGS, BACKPACK_ORDERS, readySlots, type ReadySlot } from '@sisdial/core';

type Prices = Record<string, { solo: number; soloOffer?: number; staticDaily: number; classifiedDaily: number }>;
interface State {
  prices: Prices;
  slots: ReadySlot[];
  drivers: typeof DRIVERS;
  bookings: typeof FRANCHISE_BOOKINGS;
  backpacks: typeof BACKPACK_ORDERS;
  breakdowns: { vehicleId: string; date: string; reason: string }[];
  rev: number;
  set: (p: Partial<State>) => void;
  bump: () => void;
}
export const useF = create<State>((set) => ({
  prices: { v1: { solo: 7000, soloOffer: 6000, staticDaily: 1000, classifiedDaily: 500 }, v2: { solo: 7500, staticDaily: 900, classifiedDaily: 500 } },
  slots: [...readySlots('v1', 'shared'), ...readySlots('v2', 'shared').slice(0, 2), ...readySlots('v1', 'classified').slice(0, 1)],
  drivers: DRIVERS,
  bookings: FRANCHISE_BOOKINGS,
  backpacks: BACKPACK_ORDERS,
  breakdowns: [],
  rev: 0,
  set: (p) => set(p),
  bump: () => set((s) => ({ rev: s.rev + 1 })),
}));
