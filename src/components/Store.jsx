import { inr, toINR, unitINR } from '../../shared/price';
import { useSearchParams } from 'react-router-dom';
import { auth } from '../firebase';
import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { FaStar } from 'react-icons/fa';
import Skeleton from 'react-loading-skeleton';
import './Store.css';
import ProductDetail from './ProductDetail';
import { useCart } from '../context/CartContext'; // 1. IMPORT THE CART HOOK

const Store = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sort, setSort] = useState('');
  const [params] = useSearchParams();
  useEffect(() => { setSearchTerm(params.get('q') || ''); setSelectedCategory('all'); setSelectedProduct(null); }, [params]);
  const wishKey = 'onetap_wish_' + auth.currentUser.uid;
  const [wish, setWish] = useState(() => JSON.parse(localStorage.getItem(wishKey) || '[]'));
  const [savedOnly, setSavedOnly] = useState(false);
  const toggleWish = (id) => { const next = wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id]; setWish(next); localStorage.setItem(wishKey, JSON.stringify(next)); };
  const { addToCart } = useCart(); // 2. GET THE addToCart FUNCTION

  useEffect(() => {
    const fetchProductsAndCategories = async () => {
      setLoading(true);
      try {
        const productsPromise = axios.get('https://dummyjson.com/products?limit=100');
        const categoriesPromise = axios.get('https://dummyjson.com/products/categories');
        
        const [productsResponse, categoriesResponse] = await Promise.all([productsPromise, categoriesPromise]);

        setAllProducts(productsResponse.data.products);
        setCategories([{ slug: 'all', name: 'All' }, ...categoriesResponse.data]);
      } catch (error) {
        console.error("Error fetching store data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsAndCategories();
  }, []);

  const filteredProducts = useMemo(() => {
    return allProducts.filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [allProducts, searchTerm, selectedCategory]);

  const cost = p => p.price * (1 - p.discountPercentage / 100);
  const shown = [...filteredProducts].sort((a, b) => sort === 'low' ? cost(a) - cost(b) : sort === 'high' ? cost(b) - cost(a) : sort === 'rating' ? b.rating - a.rating : 0);

  if (selectedProduct) {
    return <ProductDetail product={selectedProduct} onBack={() => setSelectedProduct(null)} />;
  }

  if (loading) {
    return (
        <div className="store-container">
          <div className="store-filters">
            <Skeleton height={45} width={300} />
          </div>
          <div className="product-grid">
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} height={280} />)}
          </div>
        </div>
    );
  }

  return (
    <div className="store-container">
      <div className="store-filters">
        <input type="text" className="search-bar" placeholder="Search for a product..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <select aria-label="Category" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
          {categories.map(c => <option key={c.slug} value={c.slug}>{c.slug === 'all' ? 'All categories' : c.name}</option>)}
        </select>
        <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select>
        <button className="category-button" onClick={() => setSavedOnly(!savedOnly)}>{savedOnly ? 'Show all' : `Wishlist (${wish.length})`}</button>
      </div>

      <div className="product-grid">
        {shown.filter((p) => !savedOnly || wish.includes(p.id)).map(product => (
          <div key={product.id} className="product-card" onClick={() => setSelectedProduct(product)}>
            <img src={product.thumbnail} alt={product.title} />
            <button onClick={(e) => { e.stopPropagation(); toggleWish(product.id); }}>{wish.includes(product.id) ? '♥ Saved' : '♡ Save'}</button>
            <div className="product-info">
              <p className="product-brand">{product.brand}</p>
              <h4>{product.title}</h4>
              <div className="product-rating">
                <FaStar color="#F3BF4C" />
                <span>{product.rating}</span>
              </div>
              <div className="product-price-container">
                <p className="product-price">{inr(unitINR(product))}</p>
                <p className="product-price-original">{inr(toINR(product.price))}</p>
              </div>
              
              {/* 3. THIS IS THE FIXED BUTTON */}
              <button onClick={(e) => {
                e.stopPropagation(); // Stops the card click from firing
                addToCart(product);
              }}>
                Add to Cart
              </button>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Store;;