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
  type DocumentData,
  type Unsubscribe,
} from 'firebase/firestore';

export type PrioridadeTarefa = 'Baixa' | 'Média' | 'Alta';

export type Tarefa = {
  id: string;
  uid: string;
  titulo: string;
  descricao: string;
  prioridade: PrioridadeTarefa;
  prazo: string;
  concluida: boolean;
  criadoEm?: unknown;
};

function validarTarefa(titulo: string, prioridade: string) {
  if (!titulo.trim()) throw new Error('Informe um título para a tarefa.');
  if (!['Baixa', 'Média', 'Alta'].includes(prioridade)) {
    throw new Error('Selecione uma prioridade válida.');
  }
}

// Cria o perfil do usuário sem apagar campos já existentes.
export async function criarUsuario(uid: string, nome: string, email: string) {
  await setDoc(doc(db, 'usuarios', uid), {
    nome: nome.trim(),
    email: email.trim().toLowerCase(),
    criadoEm: serverTimestamp(),
  }, { merge: true });
}

// Salva cada tarefa na coleção do Firestore vinculada ao usuário autenticado.
export async function criarTarefa(
  uid: string,
  titulo: string,
  descricao: string,
  prioridade: PrioridadeTarefa,
  prazo: string
): Promise<string> {
  validarTarefa(titulo, prioridade);
  if (!uid) throw new Error('Usuário não autenticado. Entre novamente.');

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

// Atualiza somente os campos enviados, sempre verificando o proprietário.
export async function atualizarTarefa(
  uid: string,
  id: string,
  dados: Partial<Pick<Tarefa, 'titulo' | 'descricao' | 'prioridade' | 'prazo' | 'concluida'>>
): Promise<void> {
  if (!uid || !id) throw new Error('Não foi possível identificar a tarefa.');
  if (dados.titulo !== undefined && !dados.titulo.trim()) {
    throw new Error('O título da tarefa não pode ficar vazio.');
  }
  if (dados.prioridade !== undefined && !['Baixa', 'Média', 'Alta'].includes(dados.prioridade)) {
    throw new Error('Selecione uma prioridade válida.');
  }

  const referencia = doc(db, 'tarefas', id);
  const existente = await getDoc(referencia);
  if (!existente.exists() || existente.data().uid !== uid) {
    throw new Error('Tarefa não encontrada ou sem permissão para alterá-la.');
  }
  await updateDoc(referencia, { ...dados, atualizadoEm: serverTimestamp() });
}

export async function excluirTarefa(uid: string, id: string): Promise<void> {
  if (!uid || !id) throw new Error('Não foi possível identificar a tarefa.');
  const referencia = doc(db, 'tarefas', id);
  const existente = await getDoc(referencia);
  if (!existente.exists() || existente.data().uid !== uid) {
    throw new Error('Tarefa não encontrada ou sem permissão para excluí-la.');
  }
  await deleteDoc(referencia);
}

// Observa em tempo real e devolve também erros de leitura para a tela.
export function observarTarefas(
  uid: string,
  callback: (tarefas: Tarefa[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const consulta = query(collection(db, 'tarefas'), where('uid', '==', uid));
  return onSnapshot(consulta, (resultado) => {
    const tarefas = resultado.docs.map((documento) => {
      const dados = documento.data() as DocumentData;
      return {
        id: documento.id,
        uid: String(dados.uid ?? ''),
        titulo: String(dados.titulo ?? ''),
        descricao: String(dados.descricao ?? ''),
        prioridade: (dados.prioridade ?? 'Média') as PrioridadeTarefa,
        prazo: String(dados.prazo ?? ''),
        concluida: Boolean(dados.concluida),
        criadoEm: dados.criadoEm,
      };
    });
    tarefas.sort((a, b) => {
      const aTime = (a.criadoEm as { seconds?: number } | undefined)?.seconds ?? 0;
      const bTime = (b.criadoEm as { seconds?: number } | undefined)?.seconds ?? 0;
      return bTime - aTime;
    });
    callback(tarefas);
  }, (error) => onError?.(error));
}
