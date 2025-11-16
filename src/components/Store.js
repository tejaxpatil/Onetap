// // src/components/Store.js

// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { FaStar } from 'react-icons/fa';
// import Skeleton from 'react-loading-skeleton'; // 1. Import Skeleton
// import './Store.css';

// const Store = () => {
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     axios.get('https://dummyjson.com/products')
//       .then(response => {
//         setProducts(response.data.products);
//         setLoading(false);
//       })
//       .catch(error => {
//         console.error("Error fetching the store data:", error);
//         setLoading(false);
//       });
//   }, []);

//   // 2. This is our new loading state UI
//   if (loading) {
//     return (
//       <div className="product-grid">
//         {Array.from({ length: 12 }).map((_, index) => (
//           <div className="product-card" key={index}>
//             <Skeleton height={200} />
//             <div className="product-info">
//               <p className="product-brand"><Skeleton width={80} /></p>
//               <h4><Skeleton count={2} /></h4>
//               <div className="product-rating"><Skeleton width={100} /></div>
//               <div className="product-price-container"><Skeleton width={120} height={30} /></div>
//               <Skeleton height={45} />
//             </div>
//           </div>
//         ))}
//       </div>
//     );
//   }

//   // This is the original UI when loading is false
//   return (
//     <div className="product-grid">
//       {products.map(product => (
//         <div key={product.id} className="product-card">
//           <img src={product.thumbnail} alt={product.title} />
//           <div className="product-info">
//             <p className="product-brand">{product.brand}</p>
//             <h4>{product.title}</h4>
//             <div className="product-rating">
//               <FaStar color="#ffc107" />
//               <span>{product.rating}</span>
//             </div>
//             <div className="product-price-container">
//               <p className="product-price">${(product.price * (1 - product.discountPercentage / 100)).toFixed(2)}</p>
//               <p className="product-price-original">${product.price.toFixed(2)}</p>
//             </div>
//             <button>Add to Cart</button>
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// };

// export default Store;




// src/components/Store.js

// src/components/Store.js

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { FaStar } from 'react-icons/fa';
import Skeleton from 'react-loading-skeleton';
import ProductDetail from './ProductDetail';
import { useCart } from '../context/CartContext'; // 1. IMPORT THE CART HOOK

const Store = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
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

  if (selectedProduct) {
    return <ProductDetail product={selectedProduct} onBack={() => setSelectedProduct(null)} />;
  }

  if (loading) {
    return (
        <div className="store-container">
          <div className="store-filters">
            <Skeleton height={45} width={300} />
            <div className="category-filters">
              <Skeleton count={5} height={40} width={100} inline={true} style={{ marginRight: '10px' }} />
            </div>
          </div>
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
        </div>
      );
  }

  return (
    <div className="store-container">
      <div className="store-filters">
        <input 
          type="text"
          className="search-bar"
          placeholder="Search for a product..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="category-filters">
          {categories.map(category => (
            <button 
              key={category.slug}
              className={`category-button ${selectedCategory === category.slug ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.slug)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>
      
      <div className="product-grid">
        {filteredProducts.map(product => (
          <div key={product.id} className="product-card" onClick={() => setSelectedProduct(product)}>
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