import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { FaStore, FaWallet, FaCheckSquare, FaNewspaper, FaMapMarkedAlt, FaCloudSun, FaUtensils } from 'react-icons/fa';
import Widgets from './Widgets';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&';

function Decode({ text }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (still()) return setOut(text);
    let step = 0;
    const id = setInterval(() => {
      step += Math.max(1, text.length / 28);
      setOut([...text].map((c, i) => (i < step || c === ' ' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
      if (step >= text.length) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [text]);
  return <span aria-label={text}><span aria-hidden="true">{out}</span></span>;
}

const SERVICES = [['store', 'Store', 'Shop and track your orders'], ['expenses', 'Expenses', 'Track spending and budgets'], ['todo', 'To-do', 'Plan your day by priority'], ['news', 'News', 'Stories by topic'], ['map', 'Map', 'Search places and get directions'], ['weather', 'Weather', 'Conditions in any city'], ['recipes', 'Recipes', 'Cook with what you have']];

const ICONS = { store: FaStore, expenses: FaWallet, todo: FaCheckSquare, news: FaNewspaper, map: FaMapMarkedAlt, weather: FaCloudSun, recipes: FaUtensils };

export default function Home({ user }) {
  const go = useNavigate();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const start = useRef(null);
  const n = SERVICES.length;
  const turn = (d) => setActive((a) => (a + d + n) % n);
  useEffect(() => {
    if (paused || still()) return;
    const id = setInterval(() => turn(1), 4000);
    return () => clearInterval(id);
  }, [paused, active]);
  return (
    <section className="home">
      <h1><Decode text={`Hello, ${user.displayName}`} /></h1>
      <p><Decode text="Everything you need, one tap away." /></p>
      <div className="stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}
        onPointerDown={(e) => { start.current = e.clientX; }}
        onPointerUp={(e) => { const d = e.clientX - start.current; if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1); }}>
        {SERVICES.map(([to, title, about], i) => {
          let o = (i - active + n) % n;
          if (o > n / 2) o -= n;
          const Icon = ICONS[to];
          return (
            <button key={to} className="slide" aria-current={!o} onClick={() => (o ? setActive(i) : go('/' + to))}
              style={{ transform: `translateX(${o * 62}%) translateZ(${-Math.abs(o) * 170}px) rotateY(${-o * 24}deg)`, opacity: Math.abs(o) > 2 ? 0 : 1 - Math.abs(o) * 0.28, zIndex: 10 - Math.abs(o) }}>
              <Icon className="slide-icon" aria-hidden="true" />
              <strong><Decode text={title} /></strong>
              <span><Decode text={about} /></span>
            </button>
          );
        })}
      </div>
      <div className="arrows"><button onClick={() => turn(-1)}>Previous</button><Link to={'/' + SERVICES[active][0]}>Open {SERVICES[active][1]}</Link><button onClick={() => turn(1)}>Next</button></div>
      <Widgets />
    </section>
  );
}
