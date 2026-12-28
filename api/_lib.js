import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
const app = () => getApps()[0] || initializeApp({ credential: cert(JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT, 'base64').toString())) });
export const store = () => getFirestore(app());
export const handler = (method, run) => async (req, res) => {
  if (req.method !== method) return res.status(405).json({ error: 'Method not allowed' });
  let uid, email;
  try {
    ({ uid, email } = await getAuth(app()).verifyIdToken((req.headers.authorization || '').slice(7)));
  } catch (e) { console.error(e.message); return res.status(401).json({ error: 'Sign in again' }); }
  try { await run(req, res, { uid, email }); }
  catch (e) { console.error(e.message); res.status(500).json({ error: 'Request failed' }); }
};
