import { orderINR } from '../../shared/price';
import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { auth, db } from '../firebase';

const CATS = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Fun', 'Other'];
const inr = (n) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function Expenses() {
  const uid = auth.currentUser.uid;
  const [own, setOwn] = useState([]);
  const [orders, setOrders] = useState([]);
  const [budget, setBudget] = useState(0);
  const [draft, setDraft] = useState('');
  const [month, setMonth] = useState(day(new Date()).slice(0, 7));
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', date: day(new Date()) });
  const [error, setError] = useState('');

  useEffect(() => {
    const fail = () => setError('Some data couldn’t be loaded. Check that the new Firestore rules are published.');
    const watch = (name, field, set) => onSnapshot(query(collection(db, name), where(field, '==', uid)), (s) => set(s.docs.map((d) => ({ id: d.id, ...d.data() }))), fail);
    const stops = [watch('expenses', 'uid', setOwn), watch('orders', 'userId', setOrders),
      onSnapshot(doc(db, 'users', uid), (s) => setBudget(s.data()?.budget || 0), fail)];
    return () => stops.forEach((stop) => stop());
  }, [uid]);

  const all = [...own, ...orders.map((o) => ({ id: o.id, order: true, title: 'Store order', category: 'Shopping', amount: orderINR(o), date: day(o.createdAt?.toDate() || new Date()) }))];
  const rows = all.filter((e) => e.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const sum = (list) => list.reduce((n, e) => n + e.amount, 0);
  const spent = sum(rows);
  const byCat = CATS.map((c) => [c, sum(rows.filter((e) => e.category === c))]).filter(([, v]) => v > 0);
  const [y, m] = month.split('-').map(Number);
  const trend = [5, 4, 3, 2, 1, 0].map((back) => {
    const d = new Date(y, m - 1 - back, 1);
    return [d.toLocaleString('en', { month: 'short' }), sum(all.filter((e) => e.date.startsWith(day(d).slice(0, 7))))];
  });
  const bars = (list) => {
    const top = Math.max(1, ...list.map(([, v]) => v));
    return list.map(([label, v]) => <div key={label} className="bar"><span>{label}</span><i style={{ width: `${(v / top) * 100}%` }} /><small>{inr(v)}</small></div>);
  };
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }), required: true, 'aria-label': k });
  const add = (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!(amount > 0) || !form.title.trim()) return;
    addDoc(collection(db, 'expenses'), { ...form, title: form.title.trim(), amount, uid }).catch(() => setError('That expense wasn’t saved. Check that the new Firestore rules are published.'));
    setForm({ ...form, title: '', amount: '' });
  };
  const saveBudget = (e) => {
    e.preventDefault();
    setDoc(doc(db, 'users', uid), { budget: Math.max(0, Number(draft) || 0) }, { merge: true }).catch(() => setError('The budget wasn’t saved.'));
    setDraft('');
  };
  const download = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const csv = [['Date', 'Title', 'Category', 'INR'], ...rows.map((e) => [e.date, e.title, e.category, e.amount.toFixed(2)])].map((r) => r.map(cell).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `onetap-${month}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="x-narrow">
      <h2>Expenses</h2>
      {error && <p role="alert">{error}</p>}
      <div className="x-row"><input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label="Month" /><button onClick={download} disabled={!rows.length}>Download CSV</button></div>
      <h1>{inr(spent)}</h1>
      {budget > 0 ? <><p>{spent > budget ? `${inr(spent - budget)} over` : `${inr(budget - spent)} left of`} your {inr(budget)} budget</p><progress value={Math.min(spent, budget)} max={budget} /></> : <p>Set a monthly budget to see what’s left.</p>}
      <form className="x-row" onSubmit={saveBudget}><input type="number" min="0" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Monthly budget (₹)" required /><button>Set budget</button></form>
      <form className="x-row" onSubmit={add}>
        <input className="grow" placeholder="What did you spend on?" {...field('title')} />
        <input type="number" min="0.01" step="0.01" placeholder="Amount (₹)" {...field('amount')} />
        <select {...field('category')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="date" {...field('date')} />
        <button>Add expense</button>
      </form>
      {byCat.length > 0 && <><h3>By category</h3>{bars(byCat)}</>}
      <h3>Last six months</h3>{bars(trend)}
      <h3>Entries</h3>
      {!rows.length && <p>No spending recorded this month.</p>}
      {rows.map((e) => (
        <div key={e.id} className="x-task">
          <div className="grow">{e.title}<small>{e.category}, {e.date}</small></div>
          <strong>{inr(e.amount)}</strong>
          {!e.order && <button onClick={() => deleteDoc(doc(db, 'expenses', e.id)).catch(() => setError('That entry wasn’t deleted.'))}>Delete</button>}
        </div>
      ))}
    </section>
  );
}
