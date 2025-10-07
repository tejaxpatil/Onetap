// src/components/Recipes.js

import React, { useState } from 'react';
import axios from 'axios';
import './Recipes.css';

const Recipes = () => {
  const [query, setQuery] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const apiKey = process.env.REACT_APP_SPOONACULAR_API_KEY; // Make sure your key is here

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    setRecipes([]);
    setError('');

    axios.get(`https://api.spoonacular.com/recipes/complexSearch?query=${query}&number=12&apiKey=${apiKey}`)
      .then(response => {
        if (response.data.results.length === 0) {
          setError('No recipes found. Try another ingredient!');
        } else {
          setRecipes(response.data.results);
        }
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch recipes. Please check your API key and try again.');
        console.error("Error fetching recipe data:", err);
        setLoading(false);
      });
  };

  return (
    <div className="recipes-container">
      <h2>Recipe Finder</h2>
      <form onSubmit={handleSearch} className="search-bar">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., pasta, chicken, or vegan"
        />
        <button type="submit">Search</button>
      </form>

      {loading && <div className="loading">Finding recipes...</div>}
      {error && <div className="error">{error}</div>}
      
      <div className="recipe-grid">
        {recipes.map(recipe => (
          <div key={recipe.id} className="recipe-card">
            <img src={recipe.image} alt={recipe.title} />
            <h4>{recipe.title}</h4>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Recipes;