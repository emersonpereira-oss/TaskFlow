// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB9Nz94V96zC6uYmPPRbSq6pMfSU_IXquE",
  authDomain: "trabalho-marcio-e4b14.firebaseapp.com",
  projectId: "trabalho-marcio-e4b14",
  storageBucket: "trabalho-marcio-e4b14.firebasestorage.app",
  messagingSenderId: "880998345143",
  appId: "1:880998345143:web:f4b70e6fe07ebf74636032",
  measurementId: "G-JPS6M16FYW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);