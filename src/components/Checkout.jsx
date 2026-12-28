import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useCart } from '../context/CartContext';
import { apiPost } from '../api';
import { inr, unitINR } from '../../shared/price';
import './Checkout.css';

const FIELDS = [['name', 'Full name'], ['address', 'Address'], ['city', 'City'], ['postalCode', 'PIN code']];

export default function Checkout({ onOrderPlaced, onBackToCart }) {
  const { cartItems, clearCart } = useCart();
  const [customer, setCustomer] = useState({ name: '', address: '', city: '', postalCode: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const total = cartItems.reduce((n, i) => n + unitINR(i) * i.quantity, 0);
  const stop = (message) => { setError(message); setBusy(false); };

  useEffect(() => {
    getDoc(doc(db, 'users', auth.currentUser.uid)).then((s) => s.data()?.address && setCustomer(s.data().address)).catch(console.warn);
  }, []);

  const pay = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await apiPost('create-order', { customer, items: cartItems.map(({ id, quantity }) => ({ id, quantity })) });
      setDoc(doc(db, 'users', auth.currentUser.uid), { address: customer }, { merge: true }).catch(console.warn);
      clearCart(); onOrderPlaced();
    } catch (err) { stop(err.response?.data?.error || 'Your order wasn’t placed. Try again.'); }
  };

  if (!cartItems.length) return <p>Your cart is empty. <button onClick={onBackToCart}>Back to cart</button></p>;
  return (
    <div className="checkout-container">
      <button onClick={onBackToCart} className="back-button">Back to cart</button>
      <div className="checkout-content">
        <form onSubmit={pay} className="checkout-form">
          <h2>Shipping details</h2>
          {FIELDS.map(([key, label]) => (
            <div className="form-group" key={key}><label htmlFor={key}>{label}</label>
              <input id={key} required maxLength={200} value={customer[key]} onChange={(e) => setCustomer({ ...customer, [key]: e.target.value })} /></div>
          ))}
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="place-order-button" disabled={busy}>{busy ? 'Placing order…' : `Place order, ${inr(total)} cash on delivery`}</button>
        </form>
        <div className="order-summary">
          <h3>Order summary</h3>
          {cartItems.map((i) => <div key={i.id} className="summary-item"><span>{i.title} (x{i.quantity})</span><span>{inr(unitINR(i) * i.quantity)}</span></div>)}
          <div className="summary-total"><strong>Total</strong><strong>{inr(total)}</strong></div>
        </div>
      </div>
    </div>
  );
}
