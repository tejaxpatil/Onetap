import axios from 'axios';
import { auth } from './firebase';
const headers = async () => ({ Authorization: `Bearer ${await auth.currentUser.getIdToken()}` });
export const apiGet = async (type, params) => axios.get('/api/data', { params: { type, ...params }, headers: await headers() });
export const apiPost = async (path, body) => (await axios.post('/api/' + path, body, { headers: await headers() })).data;
