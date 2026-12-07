
import { db } from './firebase';

import {
  collection,
  doc,
  setDoc,
  addDoc,
  query,
  where,
  getDocs,
  onSnapshot,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

// Criar usuário no Firestore
export async function criarUsuario(
  uid: string,
  nome: string,
  email: string
) {
  await setDoc(doc(db, 'usuarios', uid), {
    nome,
    email,
    criadoEm: serverTimestamp(),
  });
}

// Criar tarefa
export async function criarTarefa(
  uid: string,
  titulo: string,
  descricao: string,
  prioridade: string,
  prazo: string
) {
  await addDoc(collection(db, 'tarefas'), {
    uid,
    titulo,
    descricao,
    prioridade,
    prazo,
    concluida: false,
    criadoEm: serverTimestamp(),
  });
}

// Buscar tarefas de um usuário
export async function buscarTarefas(uid: string) {
  const tarefasRef = collection(db, 'tarefas');

  const consulta = query(
    tarefasRef,
    where('uid', '==', uid)
  );

  const resultado = await getDocs(consulta);

  return resultado.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }));
}

// Atualizar tarefa
export async function atualizarTarefa(
  id: string,
  dados: object
) {
  await updateDoc(doc(db, 'tarefas', id), dados);
}

// Observar tarefas em tempo real
export function observarTarefas(
  uid: string,
  callback: (tarefas: any[]) => void
) {
  const tarefasRef = collection(db, 'tarefas');

  const consulta = query(
    tarefasRef,
    where('uid', '==', uid)
  );

  return onSnapshot(consulta, (resultado) => {
    const tarefas = resultado.docs.map((documento) => ({
      id: documento.id,
      ...documento.data(),
    }));

    callback(tarefas);
  });
}
