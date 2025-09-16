// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAIGcBQcwj62-5DOomSg7qKzEqdIc5IDEs",
  authDomain: "sikkimmonastery.firebaseapp.com",
  projectId: "sikkimmonastery",
  storageBucket: "sikkimmonastery.firebasestorage.app",
  messagingSenderId: "195204716384",
  appId: "1:195204716384:web:3aa069d02fa58dbfcbf005"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore Database
export const db = getFirestore(app);

// Initialize Firebase Storage
export const storage = getStorage(app);

// Initialize Firebase Authentication
export const auth = getAuth(app);

export default app;