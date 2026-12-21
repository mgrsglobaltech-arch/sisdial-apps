export type Tier = 1 | 2 | 3 | 4;
export type FranchiseModel = 'FOFO' | 'FOCO' | 'FICO';
export type ProductCode = 'shared' | 'solo' | 'static' | 'classified';

export interface City {
  id: string;
  name: string;
  state: 'Andhra Pradesh' | 'Telangana';
  tier: Tier;
  centre: [number, number]; // [lng, lat]
  zoom: number;
}

export interface Vehicle {
  id: string;
  code: string;
  name: string; // location name, e.g. Jagadamba
  cityId: string;
  model: FranchiseModel;
  franchisee: string;
  driver: string;
  coord: [number, number]; // [lng, lat]
  zone: [number, number][]; // polygon ring, [lng, lat]
  areas: string[];
  products: ProductCode[];
  live: boolean;
}

export interface Product {
  code: ProductCode;
  name: string;
  slot: 'Daytime' | 'Evening';
  tagline: string;
  picker: 'slots' | 'calendar';
}

export interface Package {
  days: number;
  bonusDays: number;
  price: number;
}

export interface DayAvailability {
  date: string; // yyyy-mm-dd
  sharedOpen: boolean;
  soloOpen: boolean;
  staticOpen: boolean;
  blocked: boolean;
  sharedBooked: number; // 0..10
  soloBooked: boolean;
  staticBooked: boolean;
}

export interface ReadySlot {
  id: string;
  vehicleId: string;
  product: ProductCode;
  start: string;
  end: string;
  days: number;
  bonusDays: number;
  price: number;
  mrp?: number;
  label: string;
}

export interface CartItem {
  id: string;
  vehicleId: string;
  product: ProductCode;
  start: string;
  end: string;
  dates: string[];
  days: number;
  bonusDays: number;
  price: number;
  mrp?: number;
  creative?: 'upload' | 'design' | null;
}

export type BookingStatus = 'paid' | 'creative' | 'live' | 'completed' | 'cancelled';

export interface Proof {
  id: string;
  date: string;
  time: string;
  lat: number;
  lng: number;
  vehicleCode: string;
  area: string;
  seconds: number;
}

export interface Booking {
  id: string;
  vehicleId: string;
  product: ProductCode;
  start: string;
  end: string;
  days: number;
  amount: number;
  status: BookingStatus;
  creativeStatus: 'pending' | 'review' | 'approved' | 'design';
  proofs: Proof[];
  breakdownDate?: string;
}

export interface WalletEntry {
  id: string;
  date: string;
  label: string;
  amount: number;
  expires?: string;
}
