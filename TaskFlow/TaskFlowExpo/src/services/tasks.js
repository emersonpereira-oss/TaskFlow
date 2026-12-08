
import { db } from './firebase';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

// Valida os dados da tarefa.
function validarTarefa(titulo, prioridade) {
  if (!titulo.trim()) {
    throw new Error('Informe um título para a tarefa.');
  }

  if (!['Baixa', 'Média', 'Alta'].includes(prioridade)) {
    throw new Error('Selecione uma prioridade válida.');
  }
}

// Cria o perfil do usuário sem apagar campos existentes.
export async function criarUsuario(uid, nome, email) {
  await setDoc(
    doc(db, 'usuarios', uid),
    {
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      criadoEm: serverTimestamp(),
    },
    { merge: true }
  );
}

// Cria uma tarefa no Firebase.
export async function criarTarefa(
  uid,
  titulo,
  descricao,
  prioridade,
  prazo
) {
  validarTarefa(titulo, prioridade);

  if (!uid) {
    throw new Error('Usuário não autenticado. Entre novamente.');
  }

  const resultado = await addDoc(collection(db, 'tarefas'), {
    uid,
    titulo: titulo.trim(),
    descricao: descricao.trim(),
    prioridade,
    prazo: prazo.trim(),
    concluida: false,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });

  return resultado.id;
}

// Atualiza os dados de uma tarefa.
export async function atualizarTarefa(uid, id, dados) {
  if (!uid || !id) {
    throw new Error('Não foi possível identificar a tarefa.');
  }

  if (dados.titulo !== undefined && !dados.titulo.trim()) {
    throw new Error('O título da tarefa não pode ficar vazio.');
  }

  if (
    dados.prioridade !== undefined &&
    !['Baixa', 'Média', 'Alta'].includes(dados.prioridade)
  ) {
    throw new Error('Selecione uma prioridade válida.');
  }

  const referencia = doc(db, 'tarefas', id);
  const existente = await getDoc(referencia);

  if (!existente.exists() || existente.data().uid !== uid) {
    throw new Error(
      'Tarefa não encontrada ou sem permissão para alterá-la.'
    );
  }

  await updateDoc(referencia, {
    ...dados,
    atualizadoEm: serverTimestamp(),
  });
}

// Exclui uma tarefa.
export async function excluirTarefa(uid, id) {
  if (!uid || !id) {
    throw new Error('Não foi possível identificar a tarefa.');
  }

  const referencia = doc(db, 'tarefas', id);
  const existente = await getDoc(referencia);

  if (!existente.exists() || existente.data().uid !== uid) {
    throw new Error(
      'Tarefa não encontrada ou sem permissão para excluí-la.'
    );
  }

  await deleteDoc(referencia);
}

// Observa as tarefas em tempo real.
export function observarTarefas(uid, callback, onError) {
  const consulta = query(
    collection(db, 'tarefas'),
    where('uid', '==', uid)
  );

  return onSnapshot(
    consulta,
    (resultado) => {
      const tarefas = resultado.docs.map((documento) => {
        const dados = documento.data();

        return {
          id: documento.id,
          uid: String(dados.uid ?? ''),
          titulo: String(dados.titulo ?? ''),
          descricao: String(dados.descricao ?? ''),
          prioridade: dados.prioridade ?? 'Média',
          prazo: String(dados.prazo ?? ''),
          concluida: Boolean(dados.concluida),
          criadoEm: dados.criadoEm,
        };
      });

      tarefas.sort((a, b) => {
        const aTime = a.criadoEm?.seconds ?? 0;
        const bTime = b.criadoEm?.seconds ?? 0;

        return bTime - aTime;
      });

      callback(tarefas);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}
