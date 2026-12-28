import { useEffect, useState } from 'react';
import { collection, addDoc, onSnapshot, query, where, deleteDoc, updateDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';

const RANK = { High: 0, Medium: 1, Low: 2 };
export default function Todo() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [view, setView] = useState('Open');
  useEffect(() => onSnapshot(query(collection(db, 'todos'), where('uid', '==', auth.currentUser.uid)),
    (s) => setTodos(s.docs.map((d) => ({ ...d.data(), id: d.id })))), []);
  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addDoc(collection(db, 'todos'), { text: text.trim(), due, priority, completed: false, uid: auth.currentUser.uid });
    setText(''); setDue('');
  };
  const done = todos.filter((t) => t.completed).length;
  const list = todos.filter((t) => view === 'All' || t.completed === (view === 'Done'))
    .sort((a, b) => RANK[a.priority || 'Medium'] - RANK[b.priority || 'Medium'] || (a.due || '9').localeCompare(b.due || '9'));
  return (
    <section className="x-narrow">
      <h2>To-do</h2>
      <p>{done} of {todos.length} done</p>
      <progress value={done} max={todos.length || 1} />
      <form onSubmit={add} className="x-row">
        <input className="grow" value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs doing?" />
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">{Object.keys(RANK).map((p) => <option key={p}>{p}</option>)}</select>
        <button>Add task</button>
      </form>
      <div className="x-row">{['Open', 'Done', 'All'].map((v) => <button key={v} className={v === view ? 'on' : ''} onClick={() => setView(v)}>{v}</button>)}</div>
      {!list.length && <p>Nothing here yet.</p>}
      {list.map((t) => (
        <div key={t.id} className={'x-task ' + (t.priority || 'Medium')}>
          <input type="checkbox" checked={t.completed} onChange={() => updateDoc(doc(db, 'todos', t.id), { completed: !t.completed })} />
          <div className="grow"><span className={t.completed ? 'struck' : ''}>{t.text}</span><small>{t.priority || 'Medium'} priority{t.due && `, due ${t.due}`}</small></div>
          <button onClick={() => deleteDoc(doc(db, 'todos', t.id))}>Delete</button>
        </div>
      ))}
    </section>
  );
}
