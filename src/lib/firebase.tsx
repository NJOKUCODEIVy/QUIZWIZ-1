import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCnRgQA-CWVUHes8SinmN_T9e_kV0vGLYY",
  authDomain: "quizwiz-1fe1e.firebaseapp.com",
  projectId: "quizwiz-1fe1e",
  storageBucket: "quizwiz-1fe1e.firebasestorage.app",
  messagingSenderId: "629257328032",
  appId: "1:629257328032:web:6c2d33eb9b32b675cd40c5",
  measurementId: "G-7HHDSJ9EV0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
