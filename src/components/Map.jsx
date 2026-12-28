import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import icon from 'leaflet/dist/images/marker-icon.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';

const pin = L.icon({ iconUrl: icon, shadowUrl: shadow, iconSize: [25, 41], iconAnchor: [12, 41] });
function Camera({ target, route }) {
  const map = useMap();
  useEffect(() => { if (route) map.fitBounds(route.line, { padding: [40, 40] }); else if (target) map.flyTo(target, 15); }, [target, route, map]);
  return null;
}
export default function MapView() {
  const [me, setMe] = useState(null);
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [place, setPlace] = useState(null);
  const [route, setRoute] = useState(null);
  const [target, setTarget] = useState(null);
  const [sat, setSat] = useState(false);
  const [msg, setMsg] = useState('');

  const locate = (precise = true) => navigator.geolocation.getCurrentPosition(
    (p) => { const at = [p.coords.latitude, p.coords.longitude]; setMe(at); setTarget(at); setRoute(null); setMsg(''); },
    (e) => {
      if (e.code !== 1 && precise) return locate(false);
      setMsg(e.code === 1 ? 'Location is blocked. Allow it from the icon beside the address bar.' : 'Your location isn’t available. Turn on location services in your device settings. Search still works.');
    },
    { enableHighAccuracy: precise, timeout: 15000, maximumAge: 60000 });
  useEffect(() => { locate(); }, []);

  const search = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    try {
      const { data } = await axios.get('https://nominatim.openstreetmap.org/search', { params: { q, format: 'json', limit: 5 } });
      setResults(data); setMsg(data.length ? '' : 'No places found. Try adding the city name.');
    } catch { setMsg('Search failed. Try again in a moment.'); }
  };
  const pick = (r) => { const at = [+r.lat, +r.lon]; setPlace({ at, name: r.display_name }); setTarget(at); setRoute(null); setResults([]); };
  const directions = async () => {
    try {
      const { data } = await axios.get(`https://router.project-osrm.org/route/v1/driving/${me[1]},${me[0]};${place.at[1]},${place.at[0]}?overview=full&geometries=geojson`);
      const r = data.routes[0];
      setRoute({ line: r.geometry.coordinates.map(([x, y]) => [y, x]), km: (r.distance / 1000).toFixed(1), min: Math.round(r.duration / 60) });
    } catch { setMsg('No driving route found.'); }
  };
  return (
    <section>
      <form onSubmit={search} className="x-row">
        <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a place" />
        <button>Search</button>
        <button type="button" onClick={() => locate()}>My location</button>
        <button type="button" onClick={() => setSat(!sat)}>{sat ? 'Street view' : 'Satellite view'}</button>
      </form>
      {msg && <p>{msg}</p>}
      {results.map((r) => <button key={r.place_id} className="x-result" onClick={() => pick(r)}>{r.display_name}</button>)}
      {place && <div className="x-row"><span className="grow">{route ? `${route.km} km, about ${route.min} min by car (without traffic)` : place.name}</span><button disabled={!me} onClick={directions}>{me ? 'Directions' : 'Directions need your location'}</button></div>}
      <MapContainer center={[20.6, 78.9]} zoom={5} className="x-map">
        {sat ? <TileLayer key="s" attribution="Imagery © Esri" url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          : <TileLayer key="m" attribution="© OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />}
        {me && <Marker position={me} icon={pin}><Popup>You are here</Popup></Marker>}
        {place && <Marker position={place.at} icon={pin}><Popup>{place.name}</Popup></Marker>}
        {route && <Polyline positions={route.line} pathOptions={{ color: '#2563eb', weight: 6 }} />}
        <Camera target={target} route={route} />
      </MapContainer>
    </section>
  );
}
