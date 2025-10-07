// src/components/Login.js

import React, { useState } from 'react';
import { auth } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from "firebase/auth";
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoginView, setIsLoginView] = useState(true);

  const handleAuthAction = (e) => {
    e.preventDefault();
    setError(''); // Reset error message

    if (isLoginView) {
      // Handle Login
      signInWithEmailAndPassword(auth, email, password)
        .catch((error) => {
          setError(error.message);
        });
    } else {
      // Handle Sign Up
      createUserWithEmailAndPassword(auth, email, password)
        .catch((error) => {
          setError(error.message);
        });
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>{isLoginView ? 'Login' : 'Sign Up'}</h2>
        <form onSubmit={handleAuthAction}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input 
              type="email" 
              id="email"
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          {error && <p className="error-message">{error}</p>}
          <button type="submit" className="auth-button">
            {isLoginView ? 'Login' : 'Sign Up'}
          </button>
        </form>
        <button 
          onClick={() => setIsLoginView(!isLoginView)} 
          className="toggle-button"
        >
          {isLoginView ? 'Need an account? Sign Up' : 'Have an account? Login'}
        </button>
      </div>
    </div>
  );
};

export default Login;