// src/components/Weather.js

import React, { useState } from 'react';
import axios from 'axios';
import './Weather.css';

const Weather = () => {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const apiKey = process.env.REACT_APP_OPENWEATHERMAP_API_KEY; // Make sure your key is here

  const handleSearch = () => {
    if (!city) return;
    setLoading(true);
    setWeatherData(null);
    setError('');

    axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)
      .then(response => {
        setWeatherData(response.data);
        setLoading(false);
      })
      .catch(err => {
        setError('City not found. Please try again.');
        console.error("Error fetching weather data:", err);
        setLoading(false);
      });
  };

  return (
    <div className="weather-card">
      <div className="search-bar">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city name"
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {loading && <div className="loading">Loading...</div>}
      {error && <div className="error">{error}</div>}
      
      {weatherData && (
        <div className="weather-info">
          <h3>{weatherData.name}, {weatherData.sys.country}</h3>
          <div className="weather-details">
            <img 
              src={`http://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`} 
              alt={weatherData.weather[0].description}
            />
            <p className="temperature">{Math.round(weatherData.main.temp)}°C</p>
          </div>
          <p className="description">{weatherData.weather[0].main}</p>
          <div className="extra-details">
            <p>Humidity: {weatherData.main.humidity}%</p>
            <p>Wind: {weatherData.wind.speed} m/s</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;