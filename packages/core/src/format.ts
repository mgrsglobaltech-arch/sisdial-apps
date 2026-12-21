/** ₹3,00,000 style Indian number format. */
export function inr(n: number, opts: { symbol?: boolean; decimals?: boolean } = {}): string {
  const { symbol = true, decimals = false } = opts;
  const neg = n < 0;
  const abs = Math.abs(n);
  const whole = Math.floor(abs);
  const s = String(whole);
  let out: string;
  if (s.length <= 3) out = s;
  else {
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    out = `${rest},${last3}`;
  }
  if (decimals) out += '.' + Math.round((abs - whole) * 100).toString().padStart(2, '0');
  return `${neg ? '−' : ''}${symbol ? '₹' : ''}${out}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function parseDate(d: string): Date {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
}
export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function addDays(d: string, n: number): string {
  const x = parseDate(d);
  x.setDate(x.getDate() + n);
  return toISO(x);
}
export function dayLabel(d: string): string {
  const x = parseDate(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]}`;
}
export function weekday(d: string): string {
  return DAYS[parseDate(d).getDay()];
}
export function monthLabel(y: number, m: number): string {
  return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m]} ${y}`;
}
export function rangeLabel(a: string, b: string): string {
  const x = parseDate(a);
  const y = parseDate(b);
  if (a === b) return dayLabel(a);
  if (x.getMonth() === y.getMonth()) return `${x.getDate()}–${y.getDate()} ${MONTHS[y.getMonth()]}`;
  return `${dayLabel(a)} – ${dayLabel(b)}`;
}
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000) + 1;
}

/** Demo data is generated relative to the real current date. */
export const TODAY = toISO(new Date());
