import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC6Ufq_WWs4b0Fo2ciKT8Bp2fCzM7dsZ84",
  authDomain: "habitualtracker-63d5f.firebaseapp.com",
  projectId: "habitualtracker-63d5f",
  storageBucket: "habitualtracker-63d5f.firebasestorage.app",
  messagingSenderId: "201756329561",
  appId: "1:201756329561:web:dde430b728ac290a99d348"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
