// Firebase initialization module with LocalStorage Demo mode fallback
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'rental-app-7192c.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'rental-app-7192c',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'rental-app-7192c.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '112407081726059275748',
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let auth = null;
let db = null;
let isDemoMode = true;

// Check if variables exist and have valid values
const hasValidConfig = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'YOUR_FIREBASE_API_KEY' &&
  firebaseConfig.projectId;

if (hasValidConfig) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    isDemoMode = false;
    console.log("VibeCraft Rentals: Connected to live Firebase instance (" + firebaseConfig.projectId + ")");
  } catch (error) {
    console.error("VibeCraft Rentals: Firebase initialization failed. Falling back to Demo Mode.", error);
    isDemoMode = true;
  }
} else {
  console.log("VibeCraft Rentals: Firebase Project configured as '" + firebaseConfig.projectId + "' via Backend Admin SDK.");
  isDemoMode = true;
}

export { auth, db, isDemoMode, firebaseConfig };

