import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCpY8vFKriaARKkB9kAUoUx11sh_hlaZvc',
  authDomain: 'pulse-b15e5.firebaseapp.com',
  projectId: 'pulse-b15e5',
  storageBucket: 'pulse-b15e5.firebasestorage.app',
  messagingSenderId: '11481405940',
  appId: '1:11481405940:web:862be01985167f2d5301a1'
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export async function ensureAnonymousAuth() {
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }
  return auth.currentUser;
}

export { app, auth, db };
