import { FieldValue } from 'firebase-admin/firestore';
import { handler, store } from './_lib.js';
import { unitINR } from '../shared/price.js';
export default handler('POST', async (req, res, user) => {
  const { items, customer } = req.body || {};
  const fields = ['name', 'address', 'city', 'postalCode'];
  const valid = Array.isArray(items) && items.length > 0 && items.length <= 30 &&
    items.every((i) => Number.isInteger(i.id) && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 20) &&
    fields.every((f) => typeof customer?.[f] === 'string' && customer[f].trim() && customer[f].length <= 200);
  if (!valid) return res.status(400).json({ error: 'Check your details. Each item is limited to 20.' });
  const lines = await Promise.all(items.map(async ({ id, quantity }) => {
    const r = await fetch(`https://dummyjson.com/products/${id}`);
    if (!r.ok) throw new Error('Unknown product');
    const p = await r.json();
    return { id, quantity, title: p.title, price: unitINR(p) };
  }));
  const total = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const clean = Object.fromEntries(fields.map((f) => [f, customer[f].trim()]));
  await store().collection('orders').add({ userId: user.uid, customer: { ...clean, email: user.email }, items: lines, total, currency: 'INR', payment: 'Cash on delivery', status: 'placed', createdAt: FieldValue.serverTimestamp() });
  res.status(200).json({ ok: true });
});
