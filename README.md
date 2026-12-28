# Onetap
**Live demo:** https://onetap-lime.vercel.app

A full-stack everyday-life app: shop, track spending, plan tasks, read the news, check the weather, find recipes and get directions, behind one login.

**Live demo:** _add your Vercel URL here_

## Features
- **Accounts:** email sign-in with a chosen display name
- **Store:** search, categories, sorting, wishlist (saved per browser), reviews, cart, cash-on-delivery checkout in INR, order history
- **Expenses:** categories, monthly budget, charts, CSV export; store orders are counted automatically
- **Dashboard and global search** across pages, products, tasks and past orders
- **To-do:** due dates, priorities and filters, synced live
- **News, weather, recipes and maps** (place search and driving directions)
- Responsive dark theme, animations that respect reduced-motion settings

## Architecture
```mermaid
flowchart LR
  UI[React app] -->|Auth and realtime data| FB[(Firebase Auth and Firestore)]
  UI -->|Bearer ID token| API[Vercel serverless functions]
  API -->|Verify token, write orders| FB
  API --> EXT[MediaStack, OpenWeatherMap, Spoonacular]
  API --> CAT[DummyJSON catalogue]
  UI --> PUB[DummyJSON, OpenStreetMap, Nominatim, OSRM]
```

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Vite, Leaflet |
| Backend | Node serverless functions (`api/`) |
| Database and auth | Cloud Firestore, Firebase Authentication |
| Hosting and CI | Vercel, GitHub Actions |

## Security decisions
- Third-party API keys stay on the server.
- Every API route verifies the Firebase ID token.
- Order prices and totals are recalculated on the server, and clients cannot create orders.
- Firestore rules limit each user to their own data.

## API
| Route | Purpose |
|---|---|
| `GET /api/data?type=news\|weather\|forecast\|recipes\|recipe` | Authenticated proxy to external APIs |
| `POST /api/create-order` | Validates the cart, prices it and saves the order |

## Data model
`users/{uid}` (name, address, budget), `todos`, `expenses` and `orders`, each tied to its owner's user ID.

## Run locally
Requires Node 24.

```bash
git clone https://github.com/tejaxpatil/Onetap.git
cd Onetap
npm install
cp .env.example .env   # fill in your values
npm run dev
```

In Firebase, enable Email/Password sign-in, create a Firestore database and publish `firestore.rules`.
`FIREBASE_SERVICE_ACCOUNT` is your service account JSON, base64 encoded. Never commit it.

## Test and deploy
`npm test` runs the unit tests. Import the repository into Vercel with the **Vite** preset, add the variables from `.env.example`, and authorise your domain in Firebase Authentication.

## Known limitations
- The catalogue is demo data, converted at a fixed rate in `shared/price.js`.
- Order tracking is simulated from the order's age.
- There is no online payment.
- The map relies on public demo services without live traffic.
- Tests cover pricing only; there is no API rate limiting yet.
