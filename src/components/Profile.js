// src/components/Profile.js

import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import './Profile.css';

const Profile = () => {
  const [displayName, setDisplayName] = useState('');
  const [notification, setNotification] = useState('');
  const user = auth.currentUser;

  // Fetch the user's display name when the component loads
  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setDisplayName(userDoc.data().displayName);
        }
      }
    };
    fetchProfile();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (user && displayName.trim() !== '') {
      const userDocRef = doc(db, 'users', user.uid);
      try {
        await setDoc(userDocRef, { displayName: displayName }, { merge: true });
        setNotification('Profile saved successfully!');
        setTimeout(() => setNotification(''), 3000); // Clear notification after 3s
      } catch (error) {
        console.error("Error saving profile: ", error);
        setNotification('Failed to save profile.');
        setTimeout(() => setNotification(''), 3000);
      }
    }
  };

  if (!user) {
    return <div>Please log in to see your profile.</div>;
  }

  return (
    <div className="profile-container">
      <h2>Your Profile</h2>
      <form onSubmit={handleSave} className="profile-form">
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" value={user.email} disabled />
        </div>
        <div className="form-group">
          <label htmlFor="displayName">Display Name</label>
          <input 
            type="text"
            id="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="How should we call you?"
          />
        </div>
        <button type="submit">Save Profile</button>
      </form>
      {notification && <div className="notification">{notification}</div>}
    </div>
  );
};

export default Profile;