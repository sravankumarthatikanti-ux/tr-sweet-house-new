import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Simple check to determine if the user has configured real Firebase variables
const hasConfig = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'your_api_key_here' && 
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== 'your_project_id';

let app = null;
let auth = null;
let db = null;
let storage = null;
let isFirebaseEnabled = false;

if (hasConfig) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    isFirebaseEnabled = true;
    console.log("Firebase initialized successfully in Production Mode.");
  } catch (error) {
    console.error("Error initializing Firebase, falling back to Local Mode:", error);
  }
} else {
  console.log("No Firebase config detected. Running in premium Local Mode (LocalStorage/Memory fallback).");
}

export { auth, db, storage, isFirebaseEnabled };
