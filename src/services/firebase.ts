import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCPforKHlNd3ZeAhBvH3totmjYi24iYOmk",
  authDomain: "immobilier-app-33304.firebaseapp.com",
  projectId: "immobilier-app-33304",
  storageBucket: "immobilier-app-33304.firebasestorage.app",
  messagingSenderId: "1013327561454",
  appId: "1:1013327561454:web:db9e48d5e69dbac85f69ff",
  measurementId: "G-3DP103BFTN"
};

const app = initializeApp(firebaseConfig);

// Exports
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;