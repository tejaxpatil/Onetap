import { useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export default function Profile({ onName }) {
  const user = auth.currentUser;
  const [name, setName] = useState(user.displayName || '');
  const [status, setStatus] = useState('');
  const save = async (e) => {
    e.preventDefault();
    const displayName = name.trim();
    if (!displayName) return setStatus('Enter a name first.');
    setStatus('Saving…');
    try {
      await updateProfile(user, { displayName });
      onName(displayName);
      await setDoc(doc(db, 'users', user.uid), { displayName }, { merge: true });
      setStatus('Profile saved.');
    } catch { setStatus('Your profile wasn’t fully saved. Try again.'); }
  };
  return (
    <form className="panel profile" onSubmit={save}>
      <div className="avatar" aria-hidden="true">{(name || user.email)[0].toUpperCase()}</div>
      <h2>Your profile</h2>
      <label>Email address<input value={user.email} disabled /></label>
      <label>Display name<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
      <button className="gold">Save profile</button>
      <p role="status">{status}</p>
    </form>
  );
}
