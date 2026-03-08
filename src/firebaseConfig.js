import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCFsin-aXHpldYAhBWorD4aJosXu0MHBRM",
    authDomain: "react-project-2d8f1.firebaseapp.com",
    projectId: "react-project-2d8f1",
    storageBucket: "react-project-2d8f1.firebasestorage.app",
    messagingSenderId: "175488608850",
    appId: "1:175488608850:web:7a3f0ce9c11eeffbfdcd8b",
    measurementId: "G-WRCMX9HPMY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
