import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../api';
import { inr, orderINR, unitINR } from '../../shared/price';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useCart } from '../context/CartContext';

function useMine(name, field) {
  const [list, setList] = useState(null);
  useEffect(() => onSnapshot(query(collection(db, name), where(field, '==', auth.currentUser.uid)),
    (s) => setList(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setList(false)), [name, field]);
  return list;
}

function Weather() {
  const [city, setCity] = useState(() => localStorage.getItem('onetap_city') || '');
  const [draft, setDraft] = useState(city);
  const [text, setText] = useState('');
  useEffect(() => {
    if (!city) return;
    let live = true;
    setText('Loading…');
    apiGet('weather', { q: city })
      .then(({ data }) => live && setText(`${Math.round(data.main.temp)}°C, ${data.weather[0].description} in ${data.name}`))
      .catch(() => live && setText('Weather not found. Check the city name.'));
    return () => { live = false; };
  }, [city]);
  const save = (e) => { e.preventDefault(); localStorage.setItem('onetap_city', draft.trim()); setCity(draft.trim()); };
  return (
    <div className="x-card">
      <h3>Weather</h3>
      <p>{city ? text : 'Save your city to see it here.'}</p>
      <form onSubmit={save} className="x-row"><input className="grow" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Your city" /><button>Save</button></form>
    </div>
  );
}

export default function Widgets() {
  const todos = useMine('todos', 'uid');
  const orders = useMine('orders', 'userId');
  const { cartItems } = useCart();
  const open = (todos || []).filter((t) => !t.completed).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const total = cartItems.reduce((n, i) => n + unitINR(i) * i.quantity, 0);
  const last = orders && [...orders].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))[0];
  return (
    <div className="x-grid widgets">
      <Link to="/todo" className="x-card"><h3>{todos ? `${open.length} open tasks` : 'Tasks'}</h3>
        {todos === false ? <p>Couldn’t load tasks.</p> : open.slice(0, 3).map((t) => <p key={t.id}>{t.text}{t.due && `, due ${t.due}`}</p>)}</Link>
      <Link to="/store/cart" className="x-card"><h3>Your cart</h3><p>{cartItems.length ? `${cartItems.reduce((n, i) => n + i.quantity, 0)} items, ${inr(total)}` : 'Your cart is empty.'}</p></Link>
      <Link to="/store/orders" className="x-card"><h3>Latest order</h3><p>{orders === false ? 'Couldn’t load orders.' : last ? `${inr(orderINR(last))}, ${last.status}` : 'No orders yet.'}</p></Link>
      <Weather />
    </div>
  );
}
