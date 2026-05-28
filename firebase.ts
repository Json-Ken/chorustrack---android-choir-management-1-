
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuration for your free Firebase project
const firebaseConfig = {
  apiKey: "AIzaSyAs-Placeholder-Key",
  authDomain: "chorustrack-demo.firebaseapp.com",
  projectId: "chorustrack-demo",
  storageBucket: "chorustrack-demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

const app = initializeApp(firebaseConfig);

// Initialize services immediately to register them with the app instance
export const auth = getAuth(app);
export const db = getFirestore(app);
