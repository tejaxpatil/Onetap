import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link, Outlet, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { SkeletonTheme } from 'react-loading-skeleton';
import { FaWallet, FaHome, FaStore, FaNewspaper, FaCloudSun, FaUtensils, FaCheckSquare, FaMapMarkedAlt, FaUserCircle, FaSignOutAlt } from 'react-icons/fa';
import { auth, db } from './firebase';
import { CartProvider, useCart } from './context/CartContext';
import Login from './components/Login';
import Home from './components/Home';
const Store = lazy(() => import('./components/Store'));
const Cart = lazy(() => import('./components/Cart'));
const Checkout = lazy(() => import('./components/Checkout'));
const OrderConfirmation = lazy(() => import('./components/OrderConfirmation'));
const Orders = lazy(() => import('./components/Orders'));
const News = lazy(() => import('./components/News'));
const Weather = lazy(() => import('./components/Weather'));
const Recipes = lazy(() => import('./components/Recipes'));
const Todo = lazy(() => import('./components/Todo'));
const MapView = lazy(() => import('./components/Map'));
const Profile = lazy(() => import('./components/Profile'));

import { Guard, NameGate } from './components/Gates';

const Expenses = lazy(() => import('./components/Expenses'));
import Search from './components/Search';

import useDecode from './useDecode';

const NAV = [['/', 'Home', FaHome], ['/store', 'Store', FaStore], ['/expenses', 'Expenses', FaWallet], ['/news', 'News', FaNewspaper], ['/weather', 'Weather', FaCloudSun], ['/recipes', 'Recipes', FaUtensils], ['/todo', 'To-do', FaCheckSquare],
  ['/map', 'Map', FaMapMarkedAlt], ['/profile', 'Profile', FaUserCircle]];

function Shell({ user, onName }) {
  useDecode();
  const go = useNavigate();
  const section = useLocation().pathname.split('/')[1];
  const count = useCart().cartItems.reduce((n, i) => n + i.quantity, 0);
  return (
    <div className="shell">
      <nav className="side">
        <Link to="/" className="brand">Onetap</Link>
        {NAV.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'}><Icon /><span>{label}</span>{to === '/store' && count > 0 && <b>{count}</b>}</NavLink>
        ))}
        <button onClick={() => signOut(auth)}><FaSignOutAlt /><span>Log out</span></button>
      </nav>
      <main>
        <Search pages={NAV} />
        <Guard key={section}><div className="page"><Suspense fallback={<p>Loading…</p>}><Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/store" element={<div><nav className="tabs"><NavLink end to="/store">Shop</NavLink><NavLink to="/store/cart">Cart ({count})</NavLink><NavLink to="/store/orders">Your orders</NavLink></nav><Outlet /></div>}>
            <Route index element={<Store />} />
            <Route path="cart" element={<Cart onCheckout={() => go('/store/checkout')} />} />
            <Route path="checkout" element={<Checkout onOrderPlaced={() => go('/store/confirmation')} onBackToCart={() => go('/store/cart')} />} />
            <Route path="confirmation" element={<OrderConfirmation onGoHome={() => go('/store')} />} />
            <Route path="orders" element={<Orders />} />
          </Route>
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/news" element={<News />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/todo" element={<Todo />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/profile" element={<Profile onName={onName} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes></Suspense></div></Guard>
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined);
  const [name, setName] = useState('');
  useEffect(() => {
    let stop = () => {};
    const off = onAuthStateChanged(auth, (u) => {
      stop();
      if (!u) return setUser(null);
      const base = { uid: u.uid, email: u.email };
      setName(u.displayName || '');
      stop = onSnapshot(doc(db, 'users', u.uid), (s) => setUser({ ...base, ...s.data() }), () => setUser(base));
    });
    return () => { stop(); off(); };
  }, []);
  if (user === undefined) return <p className="boot">Loading Onetap…</p>;
  if (!user) return <Login />;
  const known = name || user.displayName;
  if (!known) return <NameGate onName={setName} />;
  return <CartProvider><SkeletonTheme baseColor="#3a3442" highlightColor="#6B587C"><Shell user={{ ...user, displayName: known }} onName={setName} /></SkeletonTheme></CartProvider>;
}
