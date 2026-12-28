export const RATE = 85; // rupees per dollar of catalogue price
export const toINR = (usd) => Math.round(usd * RATE);
export const unitINR = (p) => toINR(p.price * (1 - p.discountPercentage / 100));
export const inr = (n) => Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const orderINR = (o) => (o.currency === 'INR' ? +o.total : toINR(+o.total));
