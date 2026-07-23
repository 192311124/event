// Firebase initialization module with LocalStorage Demo mode fallback
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let auth = null;
let db = null;
let isDemoMode = true;

// Check if variables exist and have valid values (not empty strings or placeholders)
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
    console.log("VibeCraft Rentals: Connected to live Firebase instance.");
  } catch (error) {
    console.error("VibeCraft Rentals: Firebase initialization failed. Falling back to Demo Mode.", error);
    isDemoMode = true;
  }
} else {
  console.log("VibeCraft Rentals: No valid Firebase config found. Running in LocalStorage Demo Mode.");
  isDemoMode = true;
}

export { auth, db, isDemoMode };
