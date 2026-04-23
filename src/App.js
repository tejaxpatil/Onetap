// // src/App.js

// import React, { useState } from 'react';
// import './App.css';

// // 1. Import icons from the library we installed
// import { FaNewspaper, FaStore, FaCloudSun, FaUtensils } from 'react-icons/fa';

// import News from './components/News';
// import Store from './components/Store';
// import Weather from './components/Weather';

// // Placeholder for the last app
// const Recipes = () => <div className="mini-app"><h2>Recipe Finder</h2><p>Recipes will go here...</p></div>;

// function App() {
//   const [activeApp, setActiveApp] = useState('news');

//   const renderActiveApp = () => {
//     switch (activeApp) {
//       case 'store':
//         return <Store />;
//       case 'weather':
//         return <Weather />;
//       case 'recipes':
//         return <Recipes />;
//       default:
//         return <News />; 
//     }
//   };

//   return (
//     <div className="App">
//       <header className="App-header">
//         <h1>SuperApp</h1>
//         <nav>
//           {/* 2. Update the navigation buttons */}
//           <button 
//             className={`nav-button ${activeApp === 'news' ? 'active' : ''}`} 
//             onClick={() => setActiveApp('news')}
//           >
//             <FaNewspaper /> News
//           </button>
//           <button 
//             className={`nav-button ${activeApp === 'store' ? 'active' : ''}`}
//             onClick={() => setActiveApp('store')}
//           >
//             <FaStore /> Store
//           </button>
//           <button 
//             className={`nav-button ${activeApp === 'weather' ? 'active' : ''}`}
//             onClick={() => setActiveApp('weather')}
//           >
//             <FaCloudSun /> Weather
//           </button>
//           <button 
//             className={`nav-button ${activeApp === 'recipes' ? 'active' : ''}`}
//             onClick={() => setActiveApp('recipes')}
//           >
//             <FaUtensils /> Recipes
//           </button>
//         </nav>
//       </header>
//       <main className="App-content">
//         {renderActiveApp()}
//       </main>
//     </div>
//   );
// }

// export default App;









// src/App.js
// import React, { useState, useEffect } from 'react';
// import { auth, db } from './firebase';
// import { onAuthStateChanged, signOut } from "firebase/auth";
// import { doc, getDoc } from "firebase/firestore";

// import './App.css';
// import { SkeletonTheme } from 'react-loading-skeleton';
// import 'react-loading-skeleton/dist/skeleton.css';
// import Login from './components/Login';
// import { FaNewspaper, FaStore, FaCloudSun, FaUtensils, FaSignOutAlt, FaMapMarkedAlt, FaUserCircle, FaHome } from 'react-icons/fa';
// import { FaListCheck } from "react-icons/fa6";

// import { CartProvider } from './context/CartContext';
// import Home from './components/Home';
// import News from './components/News';
// import Store from './components/Store';
// import Weather from './components/Weather';
// import Recipes from './components/Recipes';
// import Todo from './components/Todo';
// import Map from './components/Map';
// import Profile from './components/Profile';

// function App() {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
//       if (currentUser) {
//         const userDocRef = doc(db, 'users', currentUser.uid);
//         const userDoc = await getDoc(userDocRef);
//         const userProfile = userDoc.exists() ? userDoc.data() : { displayName: currentUser.email };
//         setUser({ ...currentUser, ...userProfile });
//       } else {
//         setUser(null);
//       }
//       setLoading(false);
//     });
//     return () => unsubscribe();
//   }, []);

//   if (loading) {
//     return <div className="loading-screen">Loading...</div>;
//   }

//   if (!user) {
//     return <Login />;
//   }

//   return (
//     <CartProvider>
//       <SuperApp user={user} />
//     </CartProvider>
//   );
// }

// const SuperApp = ({ user }) => {
//   const [activeApp, setActiveApp] = useState('home');

//   const handleLogout = () => {
//     signOut(auth).catch((error) => console.error("Logout Error:", error));
//   };

//   const renderActiveApp = () => {
//     switch (activeApp) {
//       case 'news': return <News />;
//       case 'store': return <Store />;
//       case 'weather': return <Weather />;
//       case 'recipes': return <Recipes />;
//       case 'todo': return <Todo />;
//       case 'map': return <Map />;
//       case 'profile': return <Profile />;
//       default: return <Home user={user} />;
//     }
//   };

//   return (
//     <div className="App">
//       <header className="App-header">
//         <h1>Onetap</h1>
//         <nav>
//           <button className={`nav-button ${activeApp === 'home' ? 'active' : ''}`} onClick={() => setActiveApp('home')}><FaHome /> Home</button>
//           <button className={`nav-button ${activeApp === 'news' ? 'active' : ''}`} onClick={() => setActiveApp('news')}><FaNewspaper /> News</button>
//           <button className={`nav-button ${activeApp === 'store' ? 'active' : ''}`} onClick={() => setActiveApp('store')}><FaStore /> Store</button>
//           <button className={`nav-button ${activeApp === 'weather' ? 'active' : ''}`} onClick={() => setActiveApp('weather')}><FaCloudSun /> Weather</button>
//           <button className={`nav-button ${activeApp === 'recipes' ? 'active' : ''}`} onClick={() => setActiveApp('recipes')}><FaUtensils /> Recipes</button>
//           <button className={`nav-button ${activeApp === 'todo' ? 'active' : ''}`} onClick={() => setActiveApp('todo')}><FaListCheck /> To-Do</button>
//           <button className={`nav-button ${activeApp === 'map' ? 'active' : ''}`} onClick={() => setActiveApp('map')}><FaMapMarkedAlt /> Map</button>
//           <button className={`nav-button ${activeApp === 'profile' ? 'active' : ''}`} onClick={() => setActiveApp('profile')}><FaUserCircle /> Profile</button>
//           <button className="nav-button logout-button" onClick={handleLogout}><FaSignOutAlt /> Logout</button>
//         </nav>
//       </header>
//       <SkeletonTheme baseColor="#282A2D" highlightColor="#3C4043">
//         <main className="App-content">
//           {renderActiveApp()}
//         </main>
//       </SkeletonTheme>
//     </div>
//   );
// };

// export default App;






// // src/App.js

// import { CartProvider } from './context/CartContext';
// import React, { useState, useEffect } from 'react';
// import { auth, db } from './firebase';
// import { onAuthStateChanged, signOut } from "firebase/auth";
// import { doc, getDoc } from "firebase/firestore";
// import './App.css';
// import { SkeletonTheme } from 'react-loading-skeleton';
// import 'react-loading-skeleton/dist/skeleton.css';
// import Login from './components/Login';
// // import { FaNewspaper, FaStore, FaCloudSun, FaUtensils, FaSignOutAlt, FaListCheck, FaMapMarkedAlt, FaUserCircle, FaHome, FaShoppingCart } from 'react-icons/fa';
// import { FaNewspaper, FaStore, FaCloudSun, FaUtensils, FaSignOutAlt, FaMapMarkedAlt, FaUserCircle, FaHome, FaShoppingCart } from 'react-icons/fa';
// import { FaListCheck } from 'react-icons/fa6';
// import Home from './components/Home';
// import News from './components/News';
// import Store from './components/Store';
// import Weather from './components/Weather';
// import Recipes from './components/Recipes';
// import Todo from './components/Todo';
// import Map from './components/Map';
// import Profile from './components/Profile';
// import Cart from './components/Cart';
// import Checkout from './components/Checkout'; // 1. Import Checkout
// import OrderConfirmation from './components/OrderConfirmation'; // 2. Import OrderConfirmation

// function App() {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
  
//   if (loading) {
//         return <div className="loading-screen">Loading...</div>;
//       }

//       if (!user) {
//         return <Login />;
//       }

//       return (
//         <CartProvider>
//           <SuperApp user={user} />
//         </CartProvider>
//       );

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
//       if (currentUser) {
//         const userDocRef = doc(db, 'users', currentUser.uid);
//         const userDoc = await getDoc(userDocRef);
//         const userProfile = userDoc.exists() ? userDoc.data() : { displayName: currentUser.email };
//         setUser({ ...currentUser, ...userProfile });
//       } else {
//         setUser(null);
//       }
//       setLoading(false);
//     });
//     return () => unsubscribe();
//   }, []);

//   if (loading) {
//     return <div className="loading-screen">Loading...</div>;
//   }

//   if (!user) {
//     return <Login />;
//   }

//   return (
//     <CartProvider>
//       <SuperApp user={user} />
//     </CartProvider>
//   );
// }

// const SuperApp = ({ user }) => {
//   const [activeApp, setActiveApp] = useState('home');
//   const { cartItems } = useCart();

//   const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

//   const handleLogout = () => {
//     signOut(auth).catch((error) => console.error("Logout Error:", error));
//   };

//   // 3. This function now handles the complete e-commerce flow
//   const renderActiveApp = () => {
//     switch (activeApp) {
//       case 'news': return <News />;
//       case 'store': return <Store />;
//       case 'weather': return <Weather />;
//       case 'recipes': return <Recipes />;
//       case 'todo': return <Todo />;
//       case 'map': return <Map />;
//       case 'profile': return <Profile />;
//       case 'cart': 
//         return <Cart onCheckout={() => setActiveApp('checkout')} />;
//       case 'checkout': 
//         return <Checkout 
//                   onOrderPlaced={() => setActiveApp('confirmation')} 
//                   onBackToCart={() => setActiveApp('cart')} 
//                />;
//       case 'confirmation': 
//         return <OrderConfirmation onGoHome={() => setActiveApp('home')} />;
//       default: 
//         return <Home user={user} />;
//     }
//   };

//   return (
//     <div className="App">
//       <header className="App-header">
//         <h1>Onetap</h1>
//         <nav>
//           <button className={`nav-button ${activeApp === 'home' ? 'active' : ''}`} onClick={() => setActiveApp('home')}><FaHome /> Home</button>
//           <button className={`nav-button ${activeApp === 'store' ? 'active' : ''}`} onClick={() => setActiveApp('store')}><FaStore /> Store</button>
//           <button className={`nav-button cart-nav-button ${activeApp === 'cart' || activeApp === 'checkout' ? 'active' : ''}`} onClick={() => setActiveApp('cart')}>
//             <FaShoppingCart /> Cart
//             {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
//           </button>
//           <button className={`nav-button ${activeApp === 'news' ? 'active' : ''}`} onClick={() => setActiveApp('news')}><FaNewspaper /> News</button>
//           <button className={`nav-button ${activeApp === 'weather' ? 'active' : ''}`} onClick={() => setActiveApp('weather')}><FaCloudSun /> Weather</button>
//           <button className={`nav-button ${activeApp === 'recipes' ? 'active' : ''}`} onClick={() => setActiveApp('recipes')}><FaUtensils /> Recipes</button>
//           <button className={`nav-button ${activeApp === 'todo' ? 'active' : ''}`} onClick={() => setActiveApp('todo')}><FaListCheck /> To-Do</button>
//           <button className={`nav-button ${activeApp === 'map' ? 'active' : ''}`} onClick={() => setActiveApp('map')}><FaMapMarkedAlt /> Map</button>
//           <button className={`nav-button ${activeApp === 'profile' ? 'active' : ''}`} onClick={() => setActiveApp('profile')}><FaUserCircle /> Profile</button>
//           <button className="nav-button logout-button" onClick={handleLogout}><FaSignOutAlt /> Logout</button>
//         </nav>
//       </header>
//       <SkeletonTheme baseColor="#282A2D" highlightColor="#3C4043">
//         <main className="App-content">
//           {renderActiveApp()}
//         </main>
//       </SkeletonTheme>
//     </div>
//   );
// };

// export default App;







// src/App.js

import { CartProvider, useCart } from './context/CartContext'; // FIX: Imported useCart here
import React, { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import './App.css';
import { SkeletonTheme } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import Login from './components/Login';
import { FaNewspaper, FaStore, FaCloudSun, FaUtensils, FaSignOutAlt, FaMapMarkedAlt, FaUserCircle, FaHome, FaShoppingCart } from 'react-icons/fa';
import { FaListCheck } from 'react-icons/fa6';
import Home from './components/Home';
import News from './components/News';
import Store from './components/Store';
import Weather from './components/Weather';
import Recipes from './components/Recipes';
import Todo from './components/Todo';
import Map from './components/Map';
import Profile from './components/Profile';
import Cart from './components/Cart';
import Checkout from './components/Checkout'; 
import OrderConfirmation from './components/OrderConfirmation'; 

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // FIX: Removed the duplicate premature 'return' statements from here so the hook runs correctly.

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        const userProfile = userDoc.exists() ? userDoc.data() : { displayName: currentUser.email };
        setUser({ ...currentUser, ...userProfile });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <CartProvider>
      <SuperApp user={user} />
    </CartProvider>
  );
}

const SuperApp = ({ user }) => {
  const [activeApp, setActiveApp] = useState('home');
  const { cartItems } = useCart(); // This now works because it is imported!

  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const handleLogout = () => {
    signOut(auth).catch((error) => console.error("Logout Error:", error));
  };

  const renderActiveApp = () => {
    switch (activeApp) {
      case 'news': return <News />;
      case 'store': return <Store />;
      case 'weather': return <Weather />;
      case 'recipes': return <Recipes />;
      case 'todo': return <Todo />;
      case 'map': return <Map />;
      case 'profile': return <Profile />;
      case 'cart': 
        return <Cart onCheckout={() => setActiveApp('checkout')} />;
      case 'checkout': 
        return <Checkout 
                  onOrderPlaced={() => setActiveApp('confirmation')} 
                  onBackToCart={() => setActiveApp('cart')} 
               />;
      case 'confirmation': 
        return <OrderConfirmation onGoHome={() => setActiveApp('home')} />;
      default: 
        return <Home user={user} />;
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Onetap</h1>
        <nav>
          <button className={`nav-button ${activeApp === 'home' ? 'active' : ''}`} onClick={() => setActiveApp('home')}><FaHome /> Home</button>
          <button className={`nav-button ${activeApp === 'store' ? 'active' : ''}`} onClick={() => setActiveApp('store')}><FaStore /> Store</button>
          <button className={`nav-button cart-nav-button ${activeApp === 'cart' || activeApp === 'checkout' ? 'active' : ''}`} onClick={() => setActiveApp('cart')}>
            <FaShoppingCart /> Cart
            {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
          </button>
          <button className={`nav-button ${activeApp === 'news' ? 'active' : ''}`} onClick={() => setActiveApp('news')}><FaNewspaper /> News</button>
          <button className={`nav-button ${activeApp === 'weather' ? 'active' : ''}`} onClick={() => setActiveApp('weather')}><FaCloudSun /> Weather</button>
          <button className={`nav-button ${activeApp === 'recipes' ? 'active' : ''}`} onClick={() => setActiveApp('recipes')}><FaUtensils /> Recipes</button>
          <button className={`nav-button ${activeApp === 'todo' ? 'active' : ''}`} onClick={() => setActiveApp('todo')}><FaListCheck /> To-Do</button>
          <button className={`nav-button ${activeApp === 'map' ? 'active' : ''}`} onClick={() => setActiveApp('map')}><FaMapMarkedAlt /> Map</button>
          <button className={`nav-button ${activeApp === 'profile' ? 'active' : ''}`} onClick={() => setActiveApp('profile')}><FaUserCircle /> Profile</button>
          <button className="nav-button logout-button" onClick={handleLogout}><FaSignOutAlt /> Logout</button>
        </nav>
      </header>
      <SkeletonTheme baseColor="#282A2D" highlightColor="#3C4043">
        <main className="App-content">
          {renderActiveApp()}
        </main>
      </SkeletonTheme>
    </div>
  );
};

export default App;
