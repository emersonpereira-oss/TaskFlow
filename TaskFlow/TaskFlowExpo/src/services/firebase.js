
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configurações do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyB9Nz94V96zC6uYmPPRbSq6pMfSU_IXquE",
  authDomain: "trabalho-marcio-e4b14.firebaseapp.com",
  projectId: "trabalho-marcio-e4b14",
  storageBucket: "trabalho-marcio-e4b14.firebasestorage.app",
  messagingSenderId: "880998345143",
  appId: "1:880998345143:web:f4b70e6fe07ebf74636032",
  measurementId: "G-JPS6M16FYW"
};

// Inicialização do Firebase
const app = initializeApp(firebaseConfig);

// Autenticação
export const auth = getAuth(app);

// Disponibilizar autenticação para outros arquivos
export function getFirebaseAuth() {
  return auth;
}

// Verificar se o Firebase está configurado
export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId
  );
}

// Banco de dados
export const db = getFirestore(app);
