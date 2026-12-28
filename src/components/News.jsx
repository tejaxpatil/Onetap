import { useEffect, useState } from 'react';
import { apiGet } from '../api';

const TOPICS = ['general', 'business', 'technology', 'sports', 'entertainment', 'health', 'science'];
export default function News() {
  const [topic, setTopic] = useState('general');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setItems(null); setError('');
    apiGet('news', { topic })
      .then((r) => live && setItems([...new Map(r.data.data.map((a) => [a.title, a])).values()]))
      .catch(() => live && setError('News couldn’t be loaded. Your MediaStack request limit may be used up.'));
    return () => { live = false; };
  }, [topic]);
  return (
    <section>
      <div className="x-row">{TOPICS.map((t) => <button key={t} className={t === topic ? 'on' : ''} onClick={() => setTopic(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
      {error || (!items && <p>Loading stories…</p>)}
      <div className="x-grid">
        {items?.map((a, i) => (
          <a key={a.url} href={a.url} target="_blank" rel="noreferrer" className={'x-card' + (i === 0 ? ' lead' : '')}>
            {a.image && <img src={a.image} alt="" onError={(e) => e.target.remove()} />}
            <h3>{a.title}</h3>
            <p>{a.description?.slice(0, 160)}</p>
            <small>{a.source}, {new Date(a.published_at).toLocaleDateString()}</small>
          </a>
        ))}
      </div>
    </section>
  );
}
