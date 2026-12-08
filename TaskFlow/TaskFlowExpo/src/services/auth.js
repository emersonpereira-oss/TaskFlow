
import { getFirebaseAuth } from './firebase';
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

// Cadastrar usuário
export async function registerUser(name, email, password) {
  const auth = getFirebaseAuth();

  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await updateProfile(credential.user, {
    displayName: name.trim(),
  });

  return credential.user;
}

// Fazer login
export async function loginUser(email, password) {
  const auth = getFirebaseAuth();

  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  return credential.user;
}

// Fazer logout
export async function logoutUser() {
  const auth = getFirebaseAuth();

  return signOut(auth);
}

// Traduzir mensagens de erro do Firebase
export function getAuthErrorMessage(error) {
  const code = error?.code;

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este e-mail já está cadastrado.';

    case 'auth/invalid-email':
      return 'Digite um e-mail válido.';

    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';

    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos.';

    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde um pouco e tente novamente.';

    case 'auth/network-request-failed':
      return 'Falha de conexão. Verifique sua internet.';

    default:
      console.error('Erro Firebase Auth:', error);

      return 'Não foi possível concluir a operação. Verifique o console para ver o erro.';
  }
}
