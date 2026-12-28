import { useEffect, useRef, useState } from 'react';
import { apiGet } from '../api';

export default function Recipes() {
  const [q, setQ] = useState('');
  const [list, setList] = useState([]);
  const [status, setStatus] = useState('Search for a dish or an ingredient.');
  const [open, setOpen] = useState(null);
  const box = useRef(null);
  const wanted = useRef(null);
  useEffect(() => { if (open && !box.current.open) box.current.showModal(); }, [open]);
  const search = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    setStatus('Searching…'); setList([]);
    try {
      const { data } = await apiGet('recipes', { q: q.trim() });
      setList(data.results);
      setStatus(data.results.length ? '' : 'No recipes found. Try another word.');
    } catch { setStatus('Recipes couldn’t be loaded. The daily request limit may be used up.'); }
  };
  const show = async (r) => {
    wanted.current = r.id;
    setOpen(r);
    try {
      const { data } = await apiGet('recipe', { id: r.id });
      if (wanted.current === r.id) setOpen({ ...r, full: data });
    } catch { if (wanted.current === r.id) setOpen({ ...r, failed: true }); }
  };
  const steps = open?.full?.analyzedInstructions?.[0]?.steps || [];
  return (
    <section className="wide">
      <h2>Recipe finder</h2>
      <form className="x-row" onSubmit={search}><input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try paneer, pasta or chicken" /><button>Search</button></form>
      {status && <p>{status}</p>}
      <div className="x-grid">{list.map((r) => <button key={r.id} className="x-card recipe" onClick={() => show(r)}><img src={r.image} alt="" /><h3>{r.title}</h3></button>)}</div>
      <dialog ref={box} className="panel" onClose={() => { wanted.current = null; setOpen(null); }}>
        {open && <>
          <button onClick={() => box.current.close()}>Close</button>
          <h2>{open.title}</h2>
          <img src={open.image} alt="" />
          {!open.full && <p>{open.failed ? 'This recipe couldn’t be loaded. Try again later.' : 'Loading the recipe…'}</p>}
          {open.full && <>
            <p>Ready in {open.full.readyInMinutes} minutes, serves {open.full.servings}</p>
            <h3>Ingredients</h3>
            <ul>{open.full.extendedIngredients?.map((i, n) => <li key={n}>{i.original}</li>)}</ul>
            <h3>Method</h3>
            {steps.length ? <ol>{steps.map((s) => <li key={s.number}>{s.step}</li>)}</ol> : <p>No step-by-step method is listed for this one.</p>}
            {/^https?:/.test(open.full.sourceUrl) && <a href={open.full.sourceUrl} target="_blank" rel="noreferrer">View the original recipe</a>}
          </>}
        </>}
      </dialog>
    </section>
  );
}
