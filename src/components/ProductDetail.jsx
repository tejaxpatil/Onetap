import { inr, toINR, unitINR } from '../../shared/price';
import React, { useState } from 'react';
import { FaArrowLeft, FaStar } from 'react-icons/fa';
import { useCart } from '../context/CartContext'; // 1. IMPORT THE CART HOOK
import './ProductDetail.css';

const ProductDetail = ({ product, onBack }) => {
  const [mainImage, setMainImage] = useState(product.thumbnail);
  const { addToCart } = useCart(); // 2. GET THE addToCart FUNCTION

  return (
    <div className="product-detail-container">
      <button onClick={onBack} className="back-button">
        <FaArrowLeft /> Back to Products
      </button>
      <div className="product-detail-card">
        <div className="product-images">
          <div className="main-image-container">
            <img src={mainImage} alt={product.title} className="main-image" />
          </div>
          <div className="thumbnail-gallery">
            {product.images.map((img, index) => (
              <img 
                key={index}
                src={img} 
                alt={`${product.title} thumbnail ${index + 1}`}
                className={mainImage === img ? 'active' : ''}
                onClick={() => setMainImage(img)}
              />
            ))}
          </div>
        </div>
        <div className="product-content">
          <p className="product-brand-detail">{product.brand}</p>
          <h2>{product.title}</h2>
          <p className="product-description">{product.description}</p>
          <div className="product-rating-detail">
            <FaStar color="#F3BF4C" />
            <span>{product.rating}</span>
          </div>
          <div className="product-price-container-detail">
            <p className="product-price-detail">{inr(unitINR(product))}</p>
            <p className="product-price-original-detail">{inr(toINR(product.price))}</p>
            <span className="discount-badge">{product.discountPercentage}% OFF</span>
          </div>
          
          {/* 3. THIS IS THE FIXED BUTTON */}
          <button className="add-to-cart-button" onClick={() => addToCart(product)}>
            Add to Cart
          </button>
          
        </div>
      </div>
      <h3>Reviews</h3>
      {product.reviews?.map((r, n) => <p key={n}><strong>{'★'.repeat(r.rating)}</strong> {r.comment} ({r.reviewerName})</p>)}
    </div>
  );
};

export default ProductDetail;