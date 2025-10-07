// src/components/Map.js

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import './Map.css';

const Map = () => {
  // Coordinates for Bengaluru
  const position = [12.9716, 77.5946];

  return (
    <div className="map-wrapper">
      <h2>Map of Bengaluru</h2>
      <MapContainer center={position} zoom={13} className="map-container">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position}>
          <Popup>
            Bengaluru, Karnataka. <br /> The Garden City.
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default Map;