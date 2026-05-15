import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '';

const firebaseConfig = {
  apiKey,
  authDomain:        process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN        || '',
  projectId:         process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID         || '',
  storageBucket:     process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET     || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId:             process.env.EXPO_PUBLIC_FIREBASE_APP_ID             || '',
};

export let firebaseReady = false;

let _app:     FirebaseApp     | null = null;
let _auth:    Auth            | null = null;
let _db:      Firestore       | null = null;
let _storage: FirebaseStorage | null = null;

if (apiKey) {
  try {
    _app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

    try {
      _auth = initializeAuth(_app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch {
      _auth = getAuth(_app);
    }

    _db      = getFirestore(_app);
    _storage = getStorage(_app);
    firebaseReady = true;
  } catch (e) {
    console.warn('Firebase init failed:', e);
  }
} else {
  console.warn('Firebase not configured — add FIREBASE_* environment secrets in Replit.');
}

export const app     = _app!;
export const auth    = _auth!;
export const db      = _db!;
export const storage = _storage!;
export default app;
