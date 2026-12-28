import { Component, useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p>This screen couldn’t load. <button onClick={() => location.reload()}>Reload</button></p> : this.props.children;
  }
}

export function NameGate({ onName }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const save = async (e) => {
    e.preventDefault();
    const displayName = value.trim();
    if (!displayName) return;
    try {
      await updateProfile(auth.currentUser, { displayName });
      onName(displayName);
      setDoc(doc(db, 'users', auth.currentUser.uid), { displayName }, { merge: true }).catch(console.warn);
    } catch { setError('Your name couldn’t be saved. Check your connection and try again.'); }
  };
  return (
    <form onSubmit={save} className="gate">
      <h1>What should we call you?</h1>
      <input autoFocus maxLength={40} value={value} onChange={(e) => setValue(e.target.value)} aria-label="Your name" />
      <button>Continue</button>
      {error && <p>{error}</p>}
    </form>
  );
}
