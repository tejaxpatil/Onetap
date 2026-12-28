import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '../firebase';

const mine = (name, field) => getDocs(query(collection(db, name), where(field, '==', auth.currentUser.uid))).then((s) => s.docs.map((d) => ({ id: d.id, ...d.data() })));

export default function Search({ pages }) {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState([]);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const { pathname, search } = useLocation();
  useEffect(() => setQ(''), [pathname, search]);
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current.focus(); }
      if (e.key === 'Escape') setQ('');
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    const term = q.trim().toLowerCase();
    setHits([]);
    if (term.length < 2) return setBusy(false);
    let live = true;
    setBusy(true);
    const timer = setTimeout(async () => {
      const has = (s) => s?.toLowerCase().includes(term);
      const found = await Promise.allSettled([
        axios.get('https://dummyjson.com/products/search', { params: { q: term, limit: 5 } }).then((r) => r.data.products.map((p) => ['Product', p.title, '/store?q=' + encodeURIComponent(p.title)])),
        mine('todos', 'uid').then((l) => l.filter((t) => has(t.text)).slice(0, 5).map((t) => ['Task', t.text, '/todo'])),
        mine('orders', 'userId').then((l) => l.flatMap((o) => o.items).filter((i) => has(i.title)).slice(0, 5).map((i) => ['Ordered', i.title, '/store/orders'])),
      ]);
      if (!live) return;
      setHits([...pages.filter(([, label]) => has(label)).map(([to, label]) => ['Page', label, to]), ...found.flatMap((f) => f.value || [])]);
      setBusy(false);
    }, 350);
    return () => { live = false; clearTimeout(timer); };
  }, [q]);
  return (
    <div className="find">
      <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, tasks, orders and pages (Ctrl+K)" aria-label="Search Onetap" />
      {q.trim().length > 1 && (
        <div className="find-list">
          {hits.map(([kind, label, to], i) => <Link key={i} to={to} onClick={() => setQ('')}><span>{label}</span><small>{kind}</small></Link>)}
          {!hits.length && <p>{busy ? 'Searching…' : 'No matches. Try a shorter word.'}</p>}
        </div>
      )}
    </div>
  );
}
