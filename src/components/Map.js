// // src/components/Map.js

// import React from 'react';
// import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
// import './Map.css';

// const Map = () => {
//   // Coordinates for Bengaluru
//   const position = [12.9716, 77.5946];

//   return (
//     <div className="map-wrapper">
//       <h2>Map of Bengaluru</h2>
//       <MapContainer center={position} zoom={13} className="map-container">
//         <TileLayer
//           attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
//           url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//         />
//         <Marker position={position}>
//           <Popup>
//             Bengaluru, Karnataka. <br /> The Garden City.
//           </Popup>
//         </Marker>
//       </MapContainer>
//     </div>
//   );
// };

// export default Map;





// src/components/Map.js
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import './Map.css';

// --- CUSTOM HELPER COMPONENT ---
// This component forces the map to center on the user every time their location changes.
const LiveTracker = ({ position }) => {
  const map = useMap();
  
  useEffect(() => {
    if (position) {
      map.flyTo(position, 16, { animate: true, duration: 1.5 }); // 16 is a close-up zoom level
    }
  }, [position, map]);

  return position === null ? null : (
    <Marker position={position}>
      <Popup>
        You are here! <br /> (Live Tracking Active)
      </Popup>
    </Marker>
  );
};

// --- MAIN MAP COMPONENT ---
const Map = () => {
  // Default to Bengaluru until GPS connects
  const defaultPosition = [12.9716, 77.5946];
  const [currentPosition, setCurrentPosition] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // 1. Check if browser supports GPS
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    // 2. Start watching the user's location automatically on load
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCurrentPosition([latitude, longitude]);
        setErrorMsg(''); // Clear any previous errors
      },
      (err) => {
        setErrorMsg("Please allow location access to use live tracking.");
        console.error(err);
      },
      {
        enableHighAccuracy: true, // Forces GPS (uses more battery but is exact)
        maximumAge: 0,            // Don't use cached locations
        timeout: 5000             // Update every 5 seconds if possible
      }
    );

    // 3. Cleanup: Stop tracking when the user leaves the Map tab
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  return (
    <div className="map-wrapper">
      <div className="map-header">
        <h2>Live Navigation</h2>
        {errorMsg && <p className="error-text">{errorMsg}</p>}
        {!currentPosition && !errorMsg && <p className="loading-text">Locating you...</p>}
      </div>

      <MapContainer 
        center={defaultPosition} 
        zoom={13} 
        className="map-container"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Our custom component handles the marker and camera movement */}
        <LiveTracker position={currentPosition} />
      </MapContainer>
    </div>
  );
};

export default Map;
