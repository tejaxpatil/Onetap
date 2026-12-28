import { useEffect, useState } from 'react';
import { apiGet } from '../api';

const CITIES = ['Mumbai', 'Delhi', 'London', 'Tokyo', 'New York'];
const icon = (code) => `https://openweathermap.org/img/wn/${code}@2x.png`;

export default function Weather() {
  const [input, setInput] = useState('');
  const [place, setPlace] = useState(() => ({ q: localStorage.getItem('onetap_city') || 'Delhi' }));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setError(''); setData(null);
    Promise.all([apiGet('weather', place), apiGet('forecast', place)])
      .then(([now, next]) => live && setData({ now: now.data, list: next.data.list }))
      .catch(() => live && setError('No weather found. Check the city name and try again.'));
    return () => { live = false; };
  }, [place]);
  const search = (e) => { e.preventDefault(); if (input.trim()) setPlace({ q: input.trim() }); };
  const locate = () => navigator.geolocation.getCurrentPosition(
    (p) => setPlace({ lat: p.coords.latitude, lon: p.coords.longitude }),
    () => setError('Your location isn’t available. Search by city instead.'));
  const local = (t, options) => new Date((t + data.now.timezone) * 1000).toLocaleString('en-IN', { timeZone: 'UTC', ...options });
  const time = (t) => local(t, { hour: 'numeric', minute: '2-digit' });

  const days = data && Object.values(data.list.reduce((all, x) => {
    const key = local(x.dt, { weekday: 'short', day: 'numeric' });
    const d = all[key] || (all[key] = { key, min: 99, max: -99, rain: 0, icon: x.weather[0].icon });
    d.min = Math.min(d.min, x.main.temp_min); d.max = Math.max(d.max, x.main.temp_max); d.rain = Math.max(d.rain, x.pop || 0);
    return all;
  }, {}));

  return (
    <section className="wide">
      <h2>Weather</h2>
      <form className="x-row" onSubmit={search}><input className="grow" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search for a city" /><button>Search</button><button type="button" onClick={locate}>Use my location</button></form>
      <div className="x-row">{CITIES.map((c) => <button key={c} onClick={() => setPlace({ q: c })}>{c}</button>)}</div>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Loading the forecast…</p>}
      {data && <>
        <div className="panel hero">
          <div><h3>{data.now.name}, {data.now.sys.country}</h3><strong>{Math.round(data.now.main.temp)}°C</strong><p>{data.now.weather[0].description}</p></div>
          <img src={icon(data.now.weather[0].icon)} alt="" />
        </div>
        <div className="x-grid stats">
          {[['Feels like', `${Math.round(data.now.main.feels_like)}°C`], ['Humidity', `${data.now.main.humidity}%`], ['Wind', `${Math.round(data.now.wind.speed * 3.6)} km/h`], ['Pressure', `${data.now.main.pressure} hPa`], ['Visibility', `${((data.now.visibility || 0) / 1000).toFixed(1)} km`], ['Sunrise', time(data.now.sys.sunrise)], ['Sunset', time(data.now.sys.sunset)], ['Cloud cover', `${data.now.clouds.all}%`]].map(([label, value]) => <div key={label} className="x-card"><small>{label}</small><h3>{value}</h3></div>)}
        </div>
        <h3>Next 24 hours</h3>
        <div className="strip">{data.list.slice(0, 8).map((x) => <div key={x.dt} className="x-card"><small>{time(x.dt)}</small><img src={icon(x.weather[0].icon)} alt={x.weather[0].description} /><b>{Math.round(x.main.temp)}°</b></div>)}</div>
        <h3>Coming days</h3>
        {days.map((d) => <div key={d.key} className="x-task"><span className="grow">{d.key}<small>{Math.round(d.rain * 100)}% chance of rain</small></span><img src={icon(d.icon)} alt="" width="48" /><b>{Math.round(d.max)}° / {Math.round(d.min)}°</b></div>)}
      </>}
    </section>
  );
}
