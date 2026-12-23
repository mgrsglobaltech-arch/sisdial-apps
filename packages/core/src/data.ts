import type {
  Booking, City, DayAvailability, FranchiseModel, Package, Product, ProductCode, ReadySlot, Tier, Vehicle, WalletEntry,
} from './types';
import { TODAY, addDays, daysBetween, rangeLabel, parseDate, toISO } from './format';

/* ------------------------------------------------------------------ */
/* Settings. Every number here is admin-editable in the real product.  */
/* Values marked SAMPLE are placeholders until the client confirms.    */
/* ------------------------------------------------------------------ */
export const SETTINGS = {
  gstRate: 0.18,
  walletValidityMonths: 3,
  breakdownWindowDays: 30,
  shared: {
    slotsPerVehicle: 10,
    adSeconds: 30,
    playsPerDay: 60,
    dailyPrice: 1000,
    // SAMPLE package prices (client: 10/15/25-day packages, cheaper than ₹1,000/day)
    packages: [
      { days: 10, bonusDays: 0, price: 9000 },
      { days: 15, bonusDays: 0, price: 12750 },
      { days: 25, bonusDays: 0, price: 20000 },
    ] as Package[],
  },
  classified: {
    days: 5,
    bonusDays: 1,
    // SAMPLE per-day price by tier (franchisee sets locally)
    dailyByTier: { 1: 600, 2: 500, 3: 400, 4: 300 } as Record<Tier, number>,
  },
  solo: {
    // Break-even (floor) per vehicle per evening, from the client
    floorByTier: { 1: 6000, 2: 5000, 3: 4000, 4: 3000 } as Record<Tier, number>,
  },
  static: {
    days: 25,
    standardDaily: 1000, // client: standard ₹1,000; franchisee may set ₹500–1,000 (per day vs total TBC)
    minDaily: 500,
  },
  design: { byTier: { 1: 1499, 2: 1499, 3: 999, 4: 999 } as Record<Tier, number> }, // SAMPLE
  ledHours: { 1: '5:00 – 10:00 pm', 2: '5:00 – 10:00 pm', 3: '4:30 – 9:30 pm', 4: '4:30 – 9:30 pm' } as Record<Tier, string>,
  backpack: { dailyPerDevice: 2000, minByTier: { 1: 10, 2: 6, 3: 6, 4: 6 } as Record<Tier, number>, leadDays: 3 },
  proofRetentionDays: 30,
  // Ad creative spec for the holographic LED display. SAMPLE until the client confirms the real size.
  creative: {
    width: 1080,
    height: 1080,
    seconds: 30,
    format: 'MP4',
    maxMB: 50,
    confirmed: false,
    // Sample template video served from the User app's public folder; replace the file with the final one.
    sampleUrl: '/sisdial-sample-ad-template.mp4',
    sampleName: 'sisdial-sample-ad-template.mp4',
  },
  fofoShare: 0.7,
};

export const PRODUCTS: Record<ProductCode, Product> = {
  shared: { code: 'shared', name: 'Shared Ads', slot: 'Evening', tagline: 'Up to 10 brands · 30 s ad · 60 plays a night', picker: 'slots' },
  solo: { code: 'solo', name: 'Solo', slot: 'Evening', tagline: 'Your ad only, all evening · book even 1 day', picker: 'calendar' },
  static: { code: 'static', name: 'Static Banner', slot: 'Daytime', tagline: 'Your banner on the vehicle all day · 25 days', picker: 'calendar' },
  classified: { code: 'classified', name: 'Classifieds', slot: 'Evening', tagline: 'Sell a bike, car, plot or to-let · 5 + 1 days free', picker: 'slots' },
};

export const CITIES: City[] = [
  { id: 'vsp', name: 'Visakhapatnam', state: 'Andhra Pradesh', tier: 2, centre: [83.305, 17.712], zoom: 12.6 },
  { id: 'hyd', name: 'Hyderabad', state: 'Telangana', tier: 1, centre: [78.455, 17.43], zoom: 12 },
  { id: 'tpt', name: 'Tirupati', state: 'Andhra Pradesh', tier: 3, centre: [79.42, 13.63], zoom: 13 },
  { id: 'kdd', name: 'Kodad', state: 'Telangana', tier: 4, centre: [79.965, 16.998], zoom: 13.5 },
];

function ring(c: [number, number], rx: number, ry: number, n = 10, seed = 1): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const wob = 0.82 + 0.3 * Math.abs(Math.sin(a * 3 + seed));
    pts.push([c[0] + Math.cos(a) * rx * wob, c[1] + Math.sin(a) * ry * wob]);
  }
  pts.push(pts[0]);
  return pts;
}

// Vehicle names and areas: brief (Jagadamba areas) + SAMPLE values elsewhere.
export const VEHICLES: Vehicle[] = [
  {
    id: 'v1', code: 'SD-VSP-01', name: 'Jagadamba', cityId: 'vsp', model: 'FOFO', franchisee: 'Sri Sai Ads', driver: 'Ramesh K',
    coord: [83.2995, 17.712], zone: ring([83.297, 17.713], 0.017, 0.013, 10, 1),
    areas: ['Jagadamba Jn', 'Dwaraka Nagar', 'RTC Complex', 'Daba Gardens', 'Asilmetta'],
    products: ['shared', 'solo', 'static', 'classified'], live: true,
  },
  {
    id: 'v2', code: 'SD-VSP-02', name: 'RK Beach', cityId: 'vsp', model: 'FOFO', franchisee: 'Sri Sai Ads', driver: 'Prasad V',
    coord: [83.323, 17.7145], zone: ring([83.322, 17.718], 0.012, 0.018, 10, 2),
    areas: ['RK Beach Road', 'Kursura Submarine', 'Pandurangapuram', 'Siripuram', 'VUDA Park'],
    products: ['shared', 'solo', 'static', 'classified'], live: true,
  },
  {
    id: 'v3', code: 'SD-HYD-01', name: 'Ameerpet', cityId: 'hyd', model: 'FOCO', franchisee: 'Sisdial (company)', driver: 'Naresh B',
    coord: [78.4483, 17.4375], zone: ring([78.447, 17.436], 0.03, 0.024, 10, 3),
    areas: ['Ameerpet', 'SR Nagar', 'Punjagutta', 'Begumpet', 'Kukatpally Rd'],
    products: ['shared', 'solo', 'static', 'classified'], live: true,
  },
  {
    id: 'v4', code: 'SD-TPT-01', name: 'Tirupati Central', cityId: 'tpt', model: 'FOCO', franchisee: 'Sisdial (company)', driver: 'Venkatesh M',
    coord: [79.421, 13.628], zone: ring([79.42, 13.631], 0.016, 0.015, 10, 4),
    areas: ['RTC Bus Stand', 'Alipiri Rd', 'Balaji Colony', 'Tilak Rd', 'Leela Mahal Circle'],
    products: ['shared', 'solo', 'static', 'classified'], live: true,
  },
  {
    id: 'v5', code: 'SD-KDD-01', name: 'Kodad Town', cityId: 'kdd', model: 'FOFO', franchisee: 'Lakshmi Media', driver: 'Srinu P',
    coord: [79.9653, 16.9978], zone: ring([79.965, 16.999], 0.011, 0.01, 10, 5),
    areas: ['Kodad Bus Stand', 'Main Bazar', 'Huzurnagar Rd', 'Khammam X Rd'],
    products: ['shared', 'solo', 'static', 'classified'], live: true,
  },
];

export const vehicleById = (id: string) => VEHICLES.find((v) => v.id === id)!;
export const cityById = (id: string) => CITIES.find((c) => c.id === id)!;
export const vehiclesIn = (cityId: string) => VEHICLES.filter((v) => v.cityId === cityId);
export const tierOf = (vehicleId: string): Tier => cityById(vehicleById(vehicleId).cityId).tier;

/* -------------------------- vehicle prices -------------------------- */
// SAMPLE: FOFO franchisees set their own prices above the floor; FOCO = admin price.
const VEHICLE_PRICES: Record<string, { solo: number; soloOffer?: number; staticDaily: number; classifiedDaily: number }> = {
  v1: { solo: 7000, soloOffer: 6000, staticDaily: 1000, classifiedDaily: 500 },
  v2: { solo: 7500, staticDaily: 900, classifiedDaily: 500 },
  v3: { solo: 8000, staticDaily: 1000, classifiedDaily: 600 },
  v4: { solo: 5000, staticDaily: 700, classifiedDaily: 400 },
  v5: { solo: 4000, soloOffer: 3500, staticDaily: 600, classifiedDaily: 300 },
};

export function priceFor(vehicleId: string, product: ProductCode, days = 1): { price: number; mrp?: number; unit: string } {
  const p = VEHICLE_PRICES[vehicleId];
  switch (product) {
    case 'solo':
      return p.soloOffer
        ? { price: p.soloOffer * days, mrp: p.solo * days, unit: '/evening' }
        : { price: p.solo * days, unit: '/evening' };
    case 'static':
      return { price: p.staticDaily * SETTINGS.static.days, unit: `/${SETTINGS.static.days} days` };
    case 'classified':
      return { price: p.classifiedDaily * SETTINGS.classified.days, unit: '/5+1 days' };
    case 'shared':
    default:
      return { price: SETTINGS.shared.dailyPrice * days, unit: '/day' };
  }
}

export function startingPrice(vehicleId: string): number {
  return Math.min(VEHICLE_PRICES[vehicleId].classifiedDaily * 5, SETTINGS.shared.packages[0].price);
}

/* --------------------------- availability --------------------------- */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // avalanche so similar keys (consecutive dates) give unrelated values
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

const overrides: Record<string, Partial<DayAvailability>> = {};
export function setAvailability(vehicleId: string, date: string, patch: Partial<DayAvailability>) {
  const k = `${vehicleId}:${date}`;
  overrides[k] = { ...overrides[k], ...patch };
}

export function availability(vehicleId: string, date: string): DayAvailability {
  const r = hash(vehicleId + date);
  const r2 = hash(date + vehicleId + 'x');
  const offset = daysBetween(TODAY, date) - 1;
  const busy = offset < 7 ? 0.8 : offset < 30 ? 0.5 : 0.25;
  const soloBooked = r2 < 0.06 && offset > 1;
  const quiet = hash(vehicleId + date + 'q') < 0.38; // evenings with no Shared ads yet (Solo possible)
  const sharedBooked = soloBooked || quiet ? 0 : Math.max(1, Math.min(10, Math.floor(r * 10 * busy)));
  const blocked = r2 > 0.985;
  const base: DayAvailability = {
    date,
    blocked,
    sharedOpen: !blocked,
    soloOpen: !blocked,
    staticOpen: !blocked,
    sharedBooked,
    soloBooked,
    staticBooked: hash(vehicleId + 'static' + Math.floor(offset / 25)) < 0.5,
  };
  return { ...base, ...overrides[`${vehicleId}:${date}`] };
}

export function canBook(vehicleId: string, product: ProductCode, date: string): boolean {
  if (date < TODAY) return false;
  const a = availability(vehicleId, date);
  if (a.blocked) return false;
  if (product === 'solo') return a.soloOpen && !a.soloBooked && a.sharedBooked === 0;
  if (product === 'static') return a.staticOpen && !a.staticBooked;
  return a.sharedOpen && !a.soloBooked && a.sharedBooked < SETTINGS.shared.slotsPerVehicle;
}

export function rangeOpen(vehicleId: string, product: ProductCode, start: string, days: number): boolean {
  for (let i = 0; i < days; i++) if (!canBook(vehicleId, product, addDays(start, i))) return false;
  return true;
}

export function sharedLeft(vehicleId: string, start: string, days: number): number {
  let min = 10;
  for (let i = 0; i < days; i++) min = Math.min(min, 10 - availability(vehicleId, addDays(start, i)).sharedBooked);
  return min;
}

/** Ready slots that a franchisee has published (generated for the demo). */
export function readySlots(vehicleId: string, product: 'shared' | 'classified'): ReadySlot[] {
  const out: ReadySlot[] = [];
  const t = parseDate(TODAY);
  const toMon = (8 - t.getDay()) % 7 || 7;
  const firstMon = toISO(new Date(t.getFullYear(), t.getMonth(), t.getDate() + toMon));
  if (product === 'shared') {
    SETTINGS.shared.packages.forEach((pk, i) => {
      for (let w = 0; w < 8; w++) {
        const start = addDays(firstMon, w * 7 + i * 2);
        const end = addDays(start, pk.days - 1);
        if (!rangeOpen(vehicleId, 'shared', start, pk.days)) continue;
        out.push({
          id: `${vehicleId}-sh-${pk.days}-${w}`, vehicleId, product, start, end, days: pk.days, bonusDays: 0,
          price: pk.price, mrp: SETTINGS.shared.dailyPrice * pk.days, label: `${pk.days}-day package`,
        });
        break;
      }
    });
  } else {
    const daily = VEHICLE_PRICES[vehicleId].classifiedDaily;
    for (let w = 0; w < 6 && out.length < 3; w++) {
      const start = addDays(TODAY, 1 + w * 3);
      const total = SETTINGS.classified.days + SETTINGS.classified.bonusDays;
      if (!rangeOpen(vehicleId, 'classified', start, total)) continue;
      out.push({
        id: `${vehicleId}-cl-${w}`, vehicleId, product, start, end: addDays(start, total - 1), days: SETTINGS.classified.days,
        bonusDays: SETTINGS.classified.bonusDays, price: daily * SETTINGS.classified.days, label: '5 + 1 days',
      });
    }
  }
  return out;
}

export const slotTitle = (s: ReadySlot) => `${PRODUCTS[s.product].name} · ${rangeLabel(s.start, s.end)}`;

/* ----------------------------- bookings ----------------------------- */
function proofs(vehicleId: string, start: string, count: number) {
  const v = vehicleById(vehicleId);
  return Array.from({ length: count }, (_, i) => {
    const d = addDays(start, i);
    const r = hash(d + v.id);
    return {
      id: `${v.id}-p${i}`,
      date: d,
      time: `${6 + Math.floor(r * 3)}:${String(Math.floor(r * 59)).padStart(2, '0')} pm`,
      lat: v.coord[1] + (r - 0.5) * 0.006,
      lng: v.coord[0] + (r - 0.5) * 0.006,
      vehicleCode: v.code,
      area: v.areas[Math.floor(r * v.areas.length)],
      seconds: 24 + Math.floor(r * 30),
    };
  }).reverse();
}

const liveStart = addDays(TODAY, -9);
export const SAMPLE_BOOKINGS: Booking[] = [
  { id: 'SD-24871', vehicleId: 'v1', product: 'shared', start: liveStart, end: addDays(liveStart, 24), days: 25, amount: 20000, status: 'live', creativeStatus: 'approved', proofs: proofs('v1', liveStart, 9), breakdownDate: addDays(TODAY, -3) },
  { id: 'SD-24877', vehicleId: 'v2', product: 'static', start: addDays(TODAY, -5), end: addDays(TODAY, 19), days: 25, amount: 22500, status: 'live', creativeStatus: 'approved', proofs: proofs('v2', addDays(TODAY, -5), 5) },
  { id: 'SD-24896', vehicleId: 'v3', product: 'solo', start: TODAY, end: TODAY, days: 1, amount: 8000, status: 'live', creativeStatus: 'approved', proofs: proofs('v3', TODAY, 1) },
  { id: 'SD-24899', vehicleId: 'v4', product: 'classified', start: addDays(TODAY, -2), end: addDays(TODAY, 3), days: 6, amount: 2000, status: 'live', creativeStatus: 'approved', proofs: proofs('v4', addDays(TODAY, -2), 2) },
  { id: 'SD-24902', vehicleId: 'v2', product: 'solo', start: addDays(TODAY, 4), end: addDays(TODAY, 4), days: 1, amount: 7500, status: 'paid', creativeStatus: 'review', proofs: [] },
  { id: 'SD-24915', vehicleId: 'v3', product: 'static', start: addDays(TODAY, 6), end: addDays(TODAY, 30), days: 25, amount: 25000, status: 'creative', creativeStatus: 'design', proofs: [] },
  { id: 'SD-24610', vehicleId: 'v5', product: 'classified', start: addDays(TODAY, -20), end: addDays(TODAY, -15), days: 6, amount: 1500, status: 'completed', creativeStatus: 'approved', proofs: proofs('v5', addDays(TODAY, -20), 6) },
];

export const WALLET: WalletEntry[] = [
  { id: 'w1', date: addDays(TODAY, -2), label: 'Breakdown credit · SD-24871', amount: 800, expires: addDays(TODAY, 88) },
  { id: 'w2', date: addDays(TODAY, -9), label: 'Used on order SD-24871', amount: -2000 },
  { id: 'w3', date: addDays(TODAY, -15), label: 'Added money (UPI)', amount: 5000, expires: addDays(TODAY, 75) },
  { id: 'w4', date: addDays(TODAY, -40), label: 'Cancellation credit · SD-24433', amount: 3000, expires: addDays(TODAY, 50) },
  { id: 'w5', date: addDays(TODAY, -41), label: 'Used on order SD-24433', amount: -3000 },
];
export const walletBalance = () => WALLET.reduce((s, w) => s + w.amount, 0);

export const NOTIFICATIONS = [
  { id: 'n1', title: 'Proof video ready', body: 'Jagadamba · today 7:42 pm · Dwaraka Nagar', when: '12 min ago', kind: 'proof' },
  { id: 'n2', title: 'Creative approved', body: 'Your Solo ad for RK Beach is approved', when: '2 h ago', kind: 'approved' },
  { id: 'n3', title: 'Breakdown on one day', body: 'Choose a new date or take ₹800 wallet credit', when: 'Yesterday', kind: 'breakdown' },
  { id: 'n4', title: 'Wallet credit expiring', body: '₹3,000 expires in 7 days', when: '2 days ago', kind: 'wallet' },
];

export const REFERRAL = {
  code: 'SIS-ANU25',
  link: 'https://sisdial.com/r/SIS-ANU25',
  leads: 14,
  bookings: 6,
  earned: 6500,
  pending: 1500,
  history: [
    { id: 'r1', name: 'Sri Lakshmi Jewellers', product: 'shared' as ProductCode, margin: 1000, status: 'paid' },
    { id: 'r2', name: 'Vizag Fitness Hub', product: 'solo' as ProductCode, margin: 1000, status: 'paid' },
    { id: 'r3', name: 'Ravi Motors (Classifieds)', product: 'classified' as ProductCode, margin: 500, status: 'pending' },
    { id: 'r4', name: 'Green Leaf Café', product: 'shared' as ProductCode, margin: 1000, status: 'pending' },
  ],
  monthly: [1500, 2500, 1000, 3500, 2000, 4500],
};

export const MODEL_INFO: Record<FranchiseModel, string> = {
  FOFO: 'Franchise owned, franchise operated',
  FOCO: 'Franchise owned, company operated',
  FICO: 'Franchise invested, company operated',
};

