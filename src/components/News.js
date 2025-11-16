// src/components/News.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Skeleton from 'react-loading-skeleton';
import './News.css';

const News = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const apiKey = process.env.REACT_APP_MEDIASTACK_API_KEY;

  useEffect(() => {
    // MediaStack API URL. Note: Free plan is HTTP only.
    const apiUrl = `http://api.mediastack.com/v1/news?access_key=${apiKey}&countries=in&limit=20`;

    axios.get(apiUrl)
      .then(response => {
        if (response.data && response.data.data) {
          // Filter out articles without images
          const filteredArticles = response.data.data.filter(article => article.image);
          setArticles(filteredArticles);
        } else {
          setError("Could not fetch news articles.");
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching the news data:", err);
        setError(err.response?.data?.error?.message || "An error occurred.");
        setLoading(false);
      });
  }, [apiKey]);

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