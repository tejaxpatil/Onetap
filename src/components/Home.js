// src/components/Home.js

import React from 'react';
import './Home.css';

const Home = ({ user }) => {
  return (
    <div className="home-container">
      <h1 className="home-greeting">
        Hello, <span className="gradient-text">{user.displayName || user.email}</span>
      </h1>
      <p className="home-subtext">Welcome back to Onetap!</p>
    </div>
  );
};

export default Home;