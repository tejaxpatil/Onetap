import { useCart } from '../context/CartContext';
import { inr, unitINR } from '../../shared/price';
import './Cart.css';

export default function Cart({ onCheckout }) {
  const { cartItems, removeFromCart, updateQuantity } = useCart();
  if (!cartItems.length) return <div className="cart-container empty-cart"><h2>Your cart is empty</h2><p>Add something from the Shop tab.</p></div>;
  return (
    <div className="cart-container">
      <h2>Your cart</h2>
      <div className="cart-items">
        {cartItems.map((item) => (
          <div key={item.id} className="cart-item">
            <img src={item.thumbnail} alt={item.title} />
            <div className="item-details"><h4>{item.title}</h4><p>{inr(unitINR(item))}</p></div>
            <div className="item-quantity">
              <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
              <span>{item.quantity}</span>
              <button disabled={item.quantity >= 20} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
            </div>
            <div className="item-total">{inr(unitINR(item) * item.quantity)}</div>
            <button onClick={() => removeFromCart(item.id)} className="remove-item">Remove</button>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <h3>Total: {inr(cartItems.reduce((n, i) => n + unitINR(i) * i.quantity, 0))}</h3>
        <button className="checkout-button" onClick={onCheckout}>Proceed to checkout</button>
      </div>
    </div>
  );
}
