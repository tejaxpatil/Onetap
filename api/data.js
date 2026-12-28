import { handler } from './_lib.js';
const TOPICS = ['general', 'business', 'technology', 'sports', 'entertainment', 'health', 'science'];
export default handler('GET', async (req, res) => {
  const { type, q = '', topic, lat, lon, id } = req.query;
  const e = process.env;
  const text = String(q).slice(0, 80);
  const where = lat && lon ? { lat: Number(lat) || 0, lon: Number(lon) || 0 } : { q: text };
  const urls = {
    news: ['http://api.mediastack.com/v1/news', { access_key: e.MEDIASTACK_API_KEY, countries: 'in', categories: TOPICS.includes(topic) ? topic : 'general', limit: 25, sort: 'published_desc' }],
    forecast: ['https://api.openweathermap.org/data/2.5/forecast', { ...where, units: 'metric', appid: e.OPENWEATHERMAP_API_KEY }],
    recipe: [`https://api.spoonacular.com/recipes/${parseInt(id, 10) || 0}/information`, { apiKey: e.SPOONACULAR_API_KEY }],
    weather: ['https://api.openweathermap.org/data/2.5/weather', { ...where, units: 'metric', appid: e.OPENWEATHERMAP_API_KEY }],
    recipes: ['https://api.spoonacular.com/recipes/complexSearch', { query: text, number: 12, apiKey: e.SPOONACULAR_API_KEY }],
  };
  if (!Object.hasOwn(urls, type)) return res.status(400).json({ error: 'Unknown type' });
  const [url, params] = urls[type];
  const r = await fetch(`${url}?${new URLSearchParams(params)}`);
  res.status(r.status).json(await r.json());
});
