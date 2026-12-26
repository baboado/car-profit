// All the money math. No screens here, so it is easy to test.
export const COSTS = ['repair', 'auction', 'transport', 'selling'];

// Reads what he typed. Empty gives null, something that is not a number gives NaN.
// Accepts Arabic digits, "$12,000", "12.000" and "45,99".
export function readMoney(text) {
  let s = String(text ?? '')
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0)
    .replace(/٬/g, ',').replace(/٫/g, '.')
    .replace(/[\s$\u200e\u200f]/g, '');
  if (!s) return null;
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, '');  // 12,000 or 12.000
  else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');         // 45,99
  else if (/^\d{1,3}(,\d{3})+\.\d*$/.test(s)) s = s.replace(/,/g, ''); // 1,234.50
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? cents(Number(s)) : NaN;
}

const cents = (n) => Math.round(n * 100) / 100;
export const sum = (list) => cents(list.reduce((total, n) => total + (n || 0), 0));

export function showMoney(n) {
  const digits = Number.isInteger(n) ? 0 : 2;
  return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// Safe = lowest sale - all costs - profit. Highest = highest sale - all costs - profit.
// A bid is null when it cannot be worked out yet. "missing" lists what he left empty.
export function bids(price) {
  const parts = [...COSTS, 'profit'];
  const unreadable = parts.some((k) => Number.isNaN(price[k]));
  const takeOff = sum(parts.map((k) => price[k]));
  const bid = (sale) => (sale == null || Number.isNaN(sale) || unreadable ? null : cents(sale - takeOff));
  return { safe: bid(price.low), highest: bid(price.high), missing: parts.filter((k) => price[k] == null) };
}

export const totalSpent = (car) => sum([car.paid, ...(car.costs ?? []).map((c) => c.amount)]);

// Profit = sale price - selling fees - total spent. Null while the car is not sold.
export const profit = (car) => (car.status === 'sold' && car.sale ? cents(car.sale.price - (car.sale.fees || 0) - totalSpent(car)) : null);

// Everything the Money tab shows. A sale counts in the year of its date ("2026-12-26").
export function summary(cars) {
  const years = {};
  for (const car of cars) {
    const made = profit(car);
    if (made === null) continue;
    const year = car.sale.date.slice(0, 4);
    years[year] = cents((years[year] ?? 0) + made);
  }
  const unsold = cars.filter((car) => car.paid != null && ['won', 'fixing', 'forSale'].includes(car.status));
  return { years, unsold, inCars: sum(unsold.map(totalSpent)) };
}

// Selling for less than this loses money: everything spent plus the selling fees he expects.
export const breakEven = (car) => sum([totalSpent(car), car.price?.selling]);

// What he really spent on fixing, to put next to his repair guess.
export const repairSpent = (car) => sum((car.costs ?? []).filter((c) => ['parts', 'labor', 'paint'].includes(c.type)).map((c) => c.amount));

const dayNumber = (date) => Date.parse(date + 'T00:00:00Z') / 864e5;
export const daysBetween = (from, to) => dayNumber(to) - dayNumber(from);
export const daysOwned = (car, today) => (car.bought ? Math.max(0, daysBetween(car.bought, car.sale?.date ?? today)) : null);
