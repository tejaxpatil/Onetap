// src/components/News.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Skeleton from 'react-loading-skeleton'; // 1. Import Skeleton
import './News.css';

const News = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const apiKey = process.env.REACT_APP_GNEWS_API_KEY; // Make sure your GNews key is here

  useEffect(() => {
    const apiUrl = `https://gnews.io/api/v4/top-headlines?lang=en&country=in&token=${apiKey}`;

    axios.get(apiUrl)
      .then(response => {
        if (response.data.articles) {
          setArticles(response.data.articles);
        } else {
          setError("Could not fetch news articles.");
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching the news data:", err);
        setError(err.response?.data?.errors[0] || "An error occurred.");
        setLoading(false);
      });
  }, [apiKey]);

  // 2. This is our new loading state UI
  if (loading) {
    return (
      <div className="news-container">
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="article" key={index}>
            <Skeleton height={200} />
            <h3><Skeleton /></h3>
            <p><Skeleton count={3} /></p>
            <Skeleton width={100} />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  // This is the original UI for when loading is false
  return (
    <div className="news-container">
      {articles.map(article => (
        <div key={article.url} className="article">
          {article.image && <img src={article.image} alt={article.title} />}
          <h3>{article.title}</h3>
          <p>{article.description}</p>
          <a href={article.url} target="_blank" rel="noopener noreferrer">Read more</a>
        </div>
      ))}
    </div>
  );
};

export default News;