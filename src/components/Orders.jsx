import { inr, orderINR } from '../../shared/price';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '../firebase';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getDocs(query(collection(db, 'orders'), where('userId', '==', auth.currentUser.uid)))
      .then((s) => setOrders(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))))
      .catch(() => setError('Your orders couldn’t be loaded. Check your connection and reload.'));
  }, []);
  if (error) return <p>{error}</p>;
  if (!orders) return <p>Loading orders…</p>;
  return (
    <section className="orders">
      <h2>Your orders</h2>
      {!orders.length && <p>No orders yet. Items you buy in the Store will show up here.</p>}
      {orders.map((o) => (
        <article key={o.id}>
          <header><strong>{inr(orderINR(o))}</strong><span>{o.createdAt?.toDate().toLocaleDateString()} · {o.status}</span></header>
          <p className="track">{['Placed', 'Shipped', 'Delivered'].map((step, n) => <span key={step} className={(Date.now() / 1000 - (o.createdAt?.seconds || Date.now() / 1000)) / 86400 >= [0, 1, 3][n] ? 'on' : ''}>{step}</span>)}</p>
          {o.items.map((i) => <p key={i.id}>{i.quantity} × {i.title}</p>)}
        </article>
      ))}
    </section>
  );
}
