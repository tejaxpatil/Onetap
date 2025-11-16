// src/components/Checkout.js

import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import './Checkout.css';

// This is a prop we will pass from App.js
const Checkout = ({ onOrderPlaced, onBackToCart }) => {
  const { cartItems, clearCart } = useCart();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.price * (1 - item.discountPercentage / 100);
      return total + price * item.quantity;
    }, 0).toFixed(2);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setIsPlacingOrder(true);

    const user = auth.currentUser;
    if (!user) {
      setIsPlacingOrder(false);
      return; // Should not happen if user is on this page
    }

    // 1. Create the order object
    const orderDetails = {
      userId: user.uid,
      customer: {
        name,
        address,
        city,
        postalCode,
        email: user.email,
      },
      items: cartItems.map(item => ({
        id: item.id,
        title: item.title,
        quantity: item.quantity,
        price: (item.price * (1 - item.discountPercentage / 100)).toFixed(2),
      })),
      total: calculateTotal(),
      createdAt: serverTimestamp(),
      status: 'pending',
    };

    try {
      // 2. Save the order to Firestore
      await addDoc(collection(db, 'orders'), orderDetails);
      
      // 3. Clear the cart
      clearCart();

      // 4. Tell the App component to show the confirmation page
      onOrderPlaced();

    } catch (error) {
      console.error("Error placing order: ", error);
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="checkout-container">
      <button onClick={onBackToCart} className="back-button">
        &larr; Back to Cart
      </button>
      <div className="checkout-content">
        <form onSubmit={handlePlaceOrder} className="checkout-form">
          <h2>Shipping Details</h2>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              type="text"
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
          <div className="form-group-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="postalCode">Postal Code</label>
              <input
                type="text"
                id="postalCode"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
              />
            </div>
          </div>
          <button type="submit" className="place-order-button" disabled={isPlacingOrder}>
            {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>

        <div className="order-summary">
          <h3>Order Summary</h3>
          {cartItems.map(item => (
            <div key={item.id} className="summary-item">
              <span className="summary-item-name">{item.title} (x{item.quantity})</span>
              <span className="summary-item-price">
                ${((item.price * (1 - item.discountPercentage / 100)) * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
          <div className="summary-total">
            <strong>Total</strong>
            <strong>${calculateTotal()}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;