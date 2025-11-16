// src/components/OrderConfirmation.js

import React from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import './OrderConfirmation.css';

const OrderConfirmation = ({ onGoHome }) => {
  return (
    <div className="confirmation-container">
      <div className="confirmation-box">
        <FaCheckCircle className="success-icon" />
        <h2>Thank You For Your Order!</h2>
        <p>Your order has been placed successfully.</p>
        <p>We'll send a confirmation email shortly.</p>
        <button onClick={onGoHome} className="home-button">
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmation;