// src/components/Store.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaStar } from 'react-icons/fa';
import Skeleton from 'react-loading-skeleton'; // 1. Import Skeleton
import './Store.css';

const Store = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('https://dummyjson.com/products')
      .then(response => {
        setProducts(response.data.products);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching the store data:", error);
        setLoading(false);
      });
  }, []);

  // 2. This is our new loading state UI
  if (loading) {
    return (
      <div className="product-grid">
        {Array.from({ length: 12 }).map((_, index) => (
          <div className="product-card" key={index}>
            <Skeleton height={200} />
            <div className="product-info">
              <p className="product-brand"><Skeleton width={80} /></p>
              <h4><Skeleton count={2} /></h4>
              <div className="product-rating"><Skeleton width={100} /></div>
              <div className="product-price-container"><Skeleton width={120} height={30} /></div>
              <Skeleton height={45} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // This is the original UI when loading is false
  return (
    <div className="product-grid">
      {products.map(product => (
        <div key={product.id} className="product-card">
          <img src={product.thumbnail} alt={product.title} />
          <div className="product-info">
            <p className="product-brand">{product.brand}</p>
            <h4>{product.title}</h4>
            <div className="product-rating">
              <FaStar color="#ffc107" />
              <span>{product.rating}</span>
            </div>
            <div className="product-price-container">
              <p className="product-price">${(product.price * (1 - product.discountPercentage / 100)).toFixed(2)}</p>
              <p className="product-price-original">${product.price.toFixed(2)}</p>
            </div>
            <button>Add to Cart</button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Store;