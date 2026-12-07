import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/auth-context';
import { colors } from '@/constants/theme';
import { logoutUser } from '@/services/auth';
import {
  atualizarTarefa,
  criarTarefa,
  excluirTarefa,
  observarTarefas,
  type PrioridadeTarefa,
  type Tarefa,
} from '@/services/tasks';

const prioridades: PrioridadeTarefa[] = ['Baixa', 'Média', 'Alta'];
type Filtro = 'Todas' | 'Pendentes' | 'Concluídas';

export default function HomeScreen() {
  const { user } = useAuth();
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [modalVisivel, setModalVisivel] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [editando, setEditando] = useState<Tarefa | null>(null);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prioridade, setPrioridade] = useState<PrioridadeTarefa>('Média');
  const [prazo, setPrazo] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('Todas');

  useEffect(() => {
    if (!user?.uid) {
      setTarefas([]);
      setCarregando(false);
      return;
    }
    setCarregando(true);
    const unsubscribe = observarTarefas(user.uid, (lista) => {
      setTarefas(lista);
      setCarregando(false);
      setErro('');
    }, (error) => {
      console.error('Erro ao carregar tarefas:', error);
      setErro('Não foi possível carregar suas tarefas. Verifique sua conexão e as permissões do Firestore.');
      setCarregando(false);
    });
    return unsubscribe;
  }, [user?.uid]);

  const tarefasFiltradas = useMemo(() => tarefas.filter((tarefa) => {
    if (filtro === 'Pendentes') return !tarefa.concluida;
    if (filtro === 'Concluídas') return tarefa.concluida;
    return true;
  }), [tarefas, filtro]);

  function abrirNovaTarefa() {
    setEditando(null);
    setTitulo(''); setDescricao(''); setPrioridade('Média'); setPrazo('');
    setErro(''); setModalVisivel(true);
  }

  function abrirEdicao(tarefa: Tarefa) {
    setEditando(tarefa);
    setTitulo(tarefa.titulo);
    setDescricao(tarefa.descricao);
    setPrioridade(tarefa.prioridade);
    setPrazo(tarefa.prazo);
    setErro(''); setModalVisivel(true);
  }

  async function salvarTarefa() {
    if (!user?.uid) {
      setErro('Sua sessão expirou. Entre novamente.');
      return;
    }
    if (!titulo.trim()) {
      setErro('Digite um título para a tarefa.');
      return;
    }
    setSalvando(true); setErro('');
    try {
      if (editando) {
        await atualizarTarefa(user.uid, editando.id, {
          titulo: titulo.trim(), descricao: descricao.trim(), prioridade, prazo: prazo.trim(),
        });
      } else {
        await criarTarefa(user.uid, titulo, descricao, prioridade, prazo);
      }
      setModalVisivel(false);
      setEditando(null);
      setTitulo(''); setDescricao(''); setPrazo(''); setPrioridade('Média');
    } catch (error) {
      console.error('Erro ao salvar tarefa:', error);
      setErro(error instanceof Error ? error.message : 'Não foi possível salvar a tarefa. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao(tarefa: Tarefa) {
    Alert.alert('Excluir tarefa', `Deseja realmente excluir "${tarefa.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => void removerTarefa(tarefa) },
    ]);
  }

  async function removerTarefa(tarefa: Tarefa) {
    if (!user?.uid) return;
    try {
      await excluirTarefa(user.uid, tarefa.id);
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível excluir a tarefa.');
    }
  }

  async function alternarConclusao(tarefa: Tarefa) {
    if (!user?.uid) return;
    try {
      await atualizarTarefa(user.uid, tarefa.id, { concluida: !tarefa.concluida });
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Não foi possível atualizar a tarefa.');
    }
  }

  async function handleLogout() {
    try {
      await logoutUser();
      router.replace('/login');
    } catch {
      Alert.alert('Erro', 'Não foi possível sair da conta. Tente novamente.');
    }
  }

  const pendentes = tarefas.filter((t) => !t.concluida).length;
  const concluidas = tarefas.length - pendentes;

  function renderTarefa({ item }: { item: Tarefa }) {
    const prioridadeCor = item.prioridade === 'Alta' ? colors.red : item.prioridade === 'Baixa' ? colors.green : colors.orange;
    return (
      <View style={[styles.taskCard, item.concluida && styles.taskDone]}>
        <Pressable onPress={() => void alternarConclusao(item)} style={styles.checkButton} accessibilityRole="checkbox" accessibilityState={{ checked: item.concluida }}>
          <View style={[styles.checkbox, item.concluida && styles.checkboxChecked]}>
            {item.concluida && <Text style={styles.checkMark}>✓</Text>}
          </View>
        </Pressable>
        <View style={styles.taskBody}>
          <Text style={[styles.taskTitle, item.concluida && styles.doneText]}>{item.titulo}</Text>
          {!!item.descricao && <Text style={styles.taskDescription}>{item.descricao}</Text>}
          <View style={styles.metaRow}>
            <Text style={[styles.priority, { color: prioridadeCor, backgroundColor: `${prioridadeCor}18` }]}>{item.prioridade}</Text>
            {!!item.prazo && <Text style={styles.deadline}>Prazo: {item.prazo}</Text>}
          </View>
        </View>
        <View style={styles.taskActions}>
          <Pressable onPress={() => abrirEdicao(item)} style={styles.actionButton} accessibilityLabel="Editar tarefa"><Text style={styles.actionText}>Editar</Text></Pressable>
          <Pressable onPress={() => confirmarExclusao(item)} style={styles.actionButton} accessibilityLabel="Excluir tarefa"><Text style={[styles.actionText, { color: colors.red }]}>Excluir</Text></Pressable>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View><Text style={styles.brand}>TaskFlow</Text><Text style={styles.caption}>Sua rotina, em ordem.</Text></View>
        <Pressable onPress={handleLogout} style={styles.logout}><Text style={styles.logoutText}>Sair</Text></Pressable>
      </View>

      <FlatList
        data={tarefasFiltradas}
        keyExtractor={(item) => item.id}
        renderItem={renderTarefa}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={(
          <View>
            <View style={styles.welcomeRow}>
              <View style={styles.welcomeText}><Text style={styles.hello}>Olá, {user?.displayName?.split(' ')[0] || 'vamos organizar?'}</Text><Text style={styles.subtitle}>Aqui estão suas tarefas.</Text></View>
              <Pressable style={styles.addButton} onPress={abrirNovaTarefa}><Text style={styles.addButtonText}>+ Nova tarefa</Text></Pressable>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statCard}><Text style={styles.statNumber}>{tarefas.length}</Text><Text style={styles.statLabel}>Total</Text></View>
              <View style={styles.statCard}><Text style={[styles.statNumber, { color: colors.orange }]}>{pendentes}</Text><Text style={styles.statLabel}>Pendentes</Text></View>
              <View style={styles.statCard}><Text style={[styles.statNumber, { color: colors.green }]}>{concluidas}</Text><Text style={styles.statLabel}>Concluídas</Text></View>
            </View>
            <View style={styles.filterRow}>{(['Todas', 'Pendentes', 'Concluídas'] as Filtro[]).map((item) => (
              <Pressable key={item} onPress={() => setFiltro(item)} style={[styles.filterButton, filtro === item && styles.filterActive]}><Text style={[styles.filterText, filtro === item && styles.filterTextActive]}>{item}</Text></Pressable>
            ))}</View>
            <Text style={styles.sectionTitle}>Minhas tarefas</Text>
            {!!erro && !modalVisivel && <Text style={styles.errorText}>{erro}</Text>}
            {carregando && <ActivityIndicator color={colors.primary} style={{ marginVertical: 24 }} />}
          </View>
        )}
        ListEmptyComponent={!carregando ? (
          <View style={styles.empty}><Text style={styles.emptyIcon}>✓</Text><Text style={styles.emptyTitle}>Nenhuma tarefa por aqui</Text><Text style={styles.emptyText}>{filtro === 'Todas' ? 'Crie sua primeira tarefa para começar a se organizar.' : 'Não há tarefas neste filtro.'}</Text></View>
        ) : null}
      />

      <Modal visible={modalVisivel} animationType="slide" transparent onRequestClose={() => !salvando && setModalVisivel(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}><Text style={styles.modalTitle}>{editando ? 'Editar tarefa' : 'Nova tarefa'}</Text><Pressable onPress={() => !salvando && setModalVisivel(false)}><Text style={styles.closeText}>✕</Text></Pressable></View>
              <Text style={styles.label}>Título *</Text>
              <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Ex.: Estudar para a prova" placeholderTextColor="#98A2B3" maxLength={100} editable={!salvando} />
              <Text style={styles.label}>Descrição</Text>
              <TextInput style={[styles.input, styles.multiline]} value={descricao} onChangeText={setDescricao} placeholder="Adicione detalhes (opcional)" placeholderTextColor="#98A2B3" multiline numberOfLines={4} textAlignVertical="top" editable={!salvando} />
              <Text style={styles.label}>Prioridade</Text>
              <View style={styles.priorityOptions}>{prioridades.map((item) => (
                <Pressable key={item} onPress={() => setPrioridade(item)} style={[styles.priorityOption, prioridade === item && styles.prioritySelected]}><Text style={[styles.priorityOptionText, prioridade === item && styles.prioritySelectedText]}>{item}</Text></Pressable>
              ))}</View>
              <Text style={styles.label}>Prazo</Text>
              <TextInput style={styles.input} value={prazo} onChangeText={setPrazo} placeholder="DD/MM/AAAA (opcional)" placeholderTextColor="#98A2B3" editable={!salvando} />
              {!!erro && <Text style={styles.errorText}>{erro}</Text>}
              <Pressable onPress={() => void salvarTarefa()} disabled={salvando} style={[styles.saveButton, salvando && { opacity: 0.7 }]}>
                {salvando ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveButtonText}>{editando ? 'Salvar alterações' : 'Criar tarefa'}</Text>}
              </Pressable>
              <Pressable onPress={() => !salvando && setModalVisivel(false)} style={styles.cancelButton}><Text style={styles.cancelText}>Cancelar</Text></Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 22, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.white },
  brand: { color: colors.text, fontSize: 22, fontWeight: '900' }, caption: { color: colors.muted, fontSize: 12, marginTop: 2 },
  logout: { borderWidth: 1, borderColor: colors.border, paddingHorizontal: 17, paddingVertical: 9, borderRadius: 10 }, logoutText: { color: colors.primary, fontWeight: '700' },
  listContent: { padding: 20, paddingBottom: 40, flexGrow: 1 },
  welcomeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20 }, welcomeText: { flex: 1 }, hello: { color: colors.text, fontSize: 22, fontWeight: '900' }, subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  addButton: { backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 11 }, addButtonText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 }, statCard: { flex: 1, backgroundColor: colors.white, padding: 15, borderRadius: 14, borderWidth: 1, borderColor: colors.border }, statNumber: { fontSize: 24, fontWeight: '900', color: colors.text }, statLabel: { color: colors.muted, fontSize: 12, marginTop: 3 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 20 }, filterButton: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }, filterActive: { backgroundColor: colors.blueLight, borderColor: colors.primary }, filterText: { color: colors.muted, fontSize: 12, fontWeight: '700' }, filterTextActive: { color: colors.primary },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '900', marginBottom: 12 },
  taskCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'flex-start' }, taskDone: { opacity: 0.72 }, checkButton: { paddingTop: 2, paddingRight: 11 }, checkbox: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: '#AAB8C8', alignItems: 'center', justifyContent: 'center' }, checkboxChecked: { backgroundColor: colors.green, borderColor: colors.green }, checkMark: { color: colors.white, fontWeight: '900', fontSize: 14 },
  taskBody: { flex: 1 }, taskTitle: { color: colors.text, fontSize: 15, fontWeight: '800' }, doneText: { textDecorationLine: 'line-through', color: colors.muted }, taskDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 }, metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 9 }, priority: { fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' }, deadline: { color: colors.muted, fontSize: 10 }, taskActions: { marginLeft: 8, alignItems: 'flex-end', gap: 9 }, actionButton: { paddingVertical: 2, paddingHorizontal: 3 }, actionText: { color: colors.primary, fontSize: 11, fontWeight: '800' },
  empty: { alignItems: 'center', paddingVertical: 42, paddingHorizontal: 20 }, emptyIcon: { width: 52, height: 52, lineHeight: 52, textAlign: 'center', borderRadius: 18, overflow: 'hidden', backgroundColor: colors.blueLight, color: colors.primary, fontSize: 27, fontWeight: '900', marginBottom: 14 }, emptyTitle: { color: colors.text, fontWeight: '900', fontSize: 16 }, emptyText: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 19, marginTop: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 31, 54, 0.48)', justifyContent: 'flex-end' }, modalCard: { backgroundColor: colors.background, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 22, maxHeight: '92%' }, modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }, modalTitle: { color: colors.text, fontSize: 21, fontWeight: '900' }, closeText: { color: colors.muted, fontSize: 20, padding: 5 }, label: { color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 13 }, input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 12, color: colors.text, fontSize: 14, marginTop: 7 }, multiline: { minHeight: 92 }, priorityOptions: { flexDirection: 'row', gap: 8, marginTop: 8 }, priorityOption: { flex: 1, alignItems: 'center', paddingVertical: 11, borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.white }, prioritySelected: { borderColor: colors.primary, backgroundColor: colors.blueLight }, priorityOptionText: { color: colors.muted, fontSize: 12, fontWeight: '700' }, prioritySelectedText: { color: colors.primary },
  saveButton: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 22 }, saveButtonText: { color: colors.white, fontSize: 14, fontWeight: '900' }, cancelButton: { alignItems: 'center', paddingVertical: 13, marginBottom: 8 }, cancelText: { color: colors.muted, fontWeight: '700' }, errorText: { color: colors.red, fontSize: 12, marginTop: 10, lineHeight: 17 },
});
