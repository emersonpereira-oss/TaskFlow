import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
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
} from '@/services/tasks';

import TaskCard from '@/components/taskflow/TaskCard';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const prioridades = ['Baixa', 'Média', 'Alta'];
const filtrosStatus = ['Todas', 'Pendentes', 'Concluídas'];
const filtrosPrioridade = ['Todas', 'Baixa', 'Média', 'Alta'];

function animarLista() {
  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
}

function validarPrazo(valor) {
  if (!valor.trim()) return true;
  const regexData = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = valor.trim().match(regexData);
  if (!match) return false;

  const dia = Number(match[1]);
  const mes = Number(match[2]);
  const ano = Number(match[3]);

  if (mes < 1 || mes > 12 || dia < 1 || dia > 31 || ano < 2024) return false;

  const data = new Date(ano, mes - 1, dia);
  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  );
}

export default function HomeScreen() {
  const { user } = useAuth();

  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [modalVisivel, setModalVisivel] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [processandoId, setProcessandoId] = useState(null);
  const [editando, setEditando] = useState(null);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prioridade, setPrioridade] = useState('Média');
  const [prazo, setPrazo] = useState('');

  const [filtro, setFiltro] = useState('Todas');
  const [filtroPrioridade, setFiltroPrioridade] = useState('Todas');

  useEffect(() => {
    if (!user?.uid) {
      setTarefas([]);
      setCarregando(false);
      return;
    }

    setCarregando(true);

    const unsubscribe = observarTarefas(
      user.uid,
      (lista) => {
        animarLista();
        setTarefas(lista);
        setCarregando(false);
        setErro('');
      },
      (error) => {
        console.error('Erro ao carregar tarefas:', error);

        setErro(
          'Não foi possível carregar suas tarefas. Verifique sua conexão e as permissões do Firestore.'
        );

        setCarregando(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  const tarefasFiltradas = useMemo(
    () =>
      tarefas.filter((tarefa) => {
        const passaStatus =
          filtro === 'Todas' ||
          (filtro === 'Pendentes' && !tarefa.concluida) ||
          (filtro === 'Concluídas' && tarefa.concluida);

        const passaPrioridade =
          filtroPrioridade === 'Todas' ||
          tarefa.prioridade === filtroPrioridade;

        return passaStatus && passaPrioridade;
      }),
    [tarefas, filtro, filtroPrioridade]
  );

  function abrirNovaTarefa() {
    setEditando(null);
    setTitulo('');
    setDescricao('');
    setPrioridade('Média');
    setPrazo('');
    setErro('');
    setModalVisivel(true);
  }

  function abrirEdicao(tarefa) {
    if (!tarefa?.id) {
      Alert.alert('Operação inválida', 'Não foi possível localizar esta tarefa.');
      return;
    }

    setEditando(tarefa);
    setTitulo(tarefa.titulo);
    setDescricao(tarefa.descricao);
    setPrioridade(tarefa.prioridade);
    setPrazo(tarefa.prazo);
    setErro('');
    setModalVisivel(true);
  }

  async function salvarTarefa() {
    if (salvando) return;

    if (!user?.uid) {
      setErro('Sua sessão expirou. Entre novamente.');
      return;
    }

    if (!titulo.trim()) {
      setErro('Campo obrigatório: digite um título para a tarefa.');
      return;
    }

    if (!prioridades.includes(prioridade)) {
      setErro('Selecione uma prioridade válida: Baixa, Média ou Alta.');
      return;
    }

    if (!validarPrazo(prazo)) {
      setErro('Prazo inválido. Use o formato DD/MM/AAAA (ex.: 15/12/2026).');
      return;
    }

    setSalvando(true);
    setErro('');

    try {
      if (editando) {
        await atualizarTarefa(user.uid, editando.id, {
          titulo: titulo.trim(),
          descricao: descricao.trim(),
          prioridade,
          prazo: prazo.trim(),
        });
      } else {
        await criarTarefa(
          user.uid,
          titulo.trim(),
          descricao.trim(),
          prioridade,
          prazo.trim()
        );
      }

      animarLista();
      setModalVisivel(false);
      setEditando(null);
      setTitulo('');
      setDescricao('');
      setPrazo('');
      setPrioridade('Média');
    } catch (error) {
      console.error('Erro ao salvar tarefa:', error);

      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar a tarefa. Tente novamente.'
      );
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao(tarefa) {
    if (!tarefa?.id || processandoId === tarefa.id) return;

    Alert.alert(
      'Excluir tarefa',
      `Deseja realmente excluir "${tarefa.titulo}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => void removerTarefa(tarefa),
        },
      ]
    );
  }

  async function removerTarefa(tarefa) {
    if (!user?.uid || !tarefa?.id) return;

    setProcessandoId(tarefa.id);
    try {
      animarLista();
      await excluirTarefa(user.uid, tarefa.id);
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível excluir a tarefa.'
      );
    } finally {
      setProcessandoId(null);
    }
  }

  async function alternarConclusao(tarefa) {
    if (!user?.uid || !tarefa?.id || processandoId === tarefa.id) return;

    setProcessandoId(tarefa.id);
    try {
      animarLista();
      await atualizarTarefa(user.uid, tarefa.id, {
        concluida: !tarefa.concluida,
      });
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar a tarefa.'
      );
    } finally {
      setProcessandoId(null);
    }
  }

  async function handleLogout() {
    try {
      await logoutUser();
      router.replace('/login');
    } catch {
      Alert.alert(
        'Erro',
        'Não foi possível sair da conta. Tente novamente.'
      );
    }
  }

  const pendentes = tarefas.filter((t) => !t.concluida).length;
  const concluidas = tarefas.length - pendentes;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>TaskFlow.</Text>
          <Text style={styles.caption}>Sua rotina, em ordem.</Text>
        </View>

        <Pressable onPress={handleLogout} style={styles.logout}>
          <Text style={styles.logoutText}>Sair ↗</Text>
        </Pressable>
      </View>

      <FlatList
        data={tarefasFiltradas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            titulo={item.titulo}
            descricao={item.descricao}
            prioridade={item.prioridade}
            prazo={item.prazo}
            concluida={item.concluida}
            onConcluir={() => void alternarConclusao(item)}
            onEditar={() => abrirEdicao(item)}
            onExcluir={() => confirmarExclusao(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.welcomeArea}>
              <Text style={styles.greeting}>Olá,</Text>

              <Text style={styles.hello}>
                {user?.displayName?.split(' ')[0] || 'vamos organizar?'}
              </Text>

              <Text style={styles.subtitle}>
                Que tal colocar suas ideias em movimento?
              </Text>

              <Pressable
                style={styles.addButton}
                onPress={abrirNovaTarefa}
              >
                <Text style={styles.addButtonText}>
                  ＋ Nova tarefa
                </Text>
              </Pressable>
            </View>

            <View style={styles.statsHeading}>
              <Text style={styles.sectionTitle}>Visão geral</Text>
              <Text style={styles.statsCaption}>Seu progresso</Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statIcon}>▤</Text>
                <Text style={styles.statNumber}>
                  {tarefas.length}
                </Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={[styles.statIcon, { color: colors.orange }]}>
                  ◷
                </Text>

                <Text
                  style={[styles.statNumber, { color: colors.orange }]}
                >
                  {pendentes}
                </Text>

                <Text style={styles.statLabel}>Pendentes</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={[styles.statIcon, { color: colors.green }]}>
                  ✓
                </Text>

                <Text
                  style={[styles.statNumber, { color: colors.green }]}
                >
                  {concluidas}
                </Text>

                <Text style={styles.statLabel}>Concluídas</Text>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Minhas tarefas</Text>

              <Text style={styles.taskCount}>
                {tarefasFiltradas.length} tarefa(s)
              </Text>
            </View>

            {/* Filtro por Status */}
            <Text style={styles.filterGroupLabel}>Status</Text>
            <View style={styles.filterRow}>
              {filtrosStatus.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => {
                    animarLista();
                    setFiltro(item);
                  }}
                  style={[
                    styles.filterButton,
                    filtro === item && styles.filterActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      filtro === item && styles.filterTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Filtro por Prioridade */}
            <Text style={styles.filterGroupLabel}>Prioridade</Text>
            <View style={styles.filterRow}>
              {filtrosPrioridade.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => {
                    animarLista();
                    setFiltroPrioridade(item);
                  }}
                  style={[
                    styles.filterButton,
                    filtroPrioridade === item && styles.filterActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      filtroPrioridade === item && styles.filterTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            {!!erro && !modalVisivel && (
              <Text style={styles.errorText}>{erro}</Text>
            )}

            {carregando && (
              <ActivityIndicator
                color={colors.primary}
                style={{ marginVertical: 24 }}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          !carregando ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>✓</Text>

              <Text style={styles.emptyTitle}>
                Nenhuma tarefa por aqui
              </Text>

              <Text style={styles.emptyText}>
                {filtro === 'Todas' && filtroPrioridade === 'Todas'
                  ? 'Crie sua primeira tarefa para começar a se organizar.'
                  : 'Não há tarefas com os filtros selecionados.'}
              </Text>
            </View>
          ) : null
        }
      />

      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent
        onRequestClose={() =>
          !salvando && setModalVisivel(false)
        }
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalEyebrow}>TASKFLOW</Text>

                  <Text style={styles.modalTitle}>
                    {editando ? 'Editar tarefa' : 'Nova tarefa'}
                  </Text>
                </View>

                <Pressable
                  onPress={() =>
                    !salvando && setModalVisivel(false)
                  }
                >
                  <Text style={styles.closeText}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Título *</Text>

              <TextInput
                style={styles.input}
                value={titulo}
                onChangeText={(texto) => {
                  setTitulo(texto);
                  if (erro) setErro('');
                }}
                placeholder="Ex.: Estudar para a prova"
                placeholderTextColor="#98A2B3"
                maxLength={100}
                editable={!salvando}
              />

              <Text style={styles.label}>Descrição</Text>

              <TextInput
                style={[styles.input, styles.multiline]}
                value={descricao}
                onChangeText={setDescricao}
                placeholder="Adicione detalhes (opcional)"
                placeholderTextColor="#98A2B3"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                editable={!salvando}
              />

              <Text style={styles.label}>Prioridade</Text>

              <View style={styles.priorityOptions}>
                {prioridades.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setPrioridade(item)}
                    style={[
                      styles.priorityOption,
                      prioridade === item && styles.prioritySelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityOptionText,
                        prioridade === item &&
                          styles.prioritySelectedText,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Prazo</Text>

              <TextInput
                style={styles.input}
                value={prazo}
                onChangeText={(texto) => {
                  setPrazo(texto);
                  if (erro) setErro('');
                }}
                placeholder="DD/MM/AAAA (opcional)"
                placeholderTextColor="#98A2B3"
                keyboardType="numeric"
                maxLength={10}
                editable={!salvando}
              />

              {!!erro && (
                <Text style={styles.errorText}>{erro}</Text>
              )}

              <Pressable
                onPress={() => void salvarTarefa()}
                disabled={salvando}
                style={[
                  styles.saveButton,
                  salvando && { opacity: 0.7 },
                ]}
              >
                {salvando ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editando ? 'Salvar alterações' : 'Criar tarefa'}
                  </Text>
                )}
              </Pressable>

              <Pressable
                onPress={() =>
                  !salvando && setModalVisivel(false)
                }
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    paddingHorizontal: 22,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },

  brand: {
    color: colors.primary,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -1,
  },

  caption: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 2,
  },

  logout: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 12,
  },

  logoutText: {
    color: colors.primary,
    fontWeight: '700',
  },

  listContent: {
    padding: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },

  welcomeArea: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 22,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: colors.border,
  },

  greeting: {
    color: colors.muted,
    fontSize: 15,
  },

  hello: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '900',
    marginTop: 2,
  },

  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 7,
    lineHeight: 19,
  },

  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 20,
  },

  addButtonText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
  },

  statsHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },

  statsCaption: {
    color: colors.muted,
    fontSize: 11,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 27,
  },

  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
  },

  statIcon: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8,
  },

  statNumber: {
    fontSize: 25,
    fontWeight: '900',
    color: colors.text,
  },

  statLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  taskCount: {
    color: colors.muted,
    fontSize: 11,
  },

  filterGroupLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },

  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },

  filterActive: {
    backgroundColor: colors.blueLight,
    borderColor: colors.primary,
  },

  filterText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },

  filterTextActive: {
    color: colors.primary,
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 42,
    paddingHorizontal: 20,
  },

  emptyIcon: {
    width: 55,
    height: 55,
    lineHeight: 55,
    textAlign: 'center',
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: colors.blueLight,
    color: colors.primary,
    fontSize: 27,
    fontWeight: '900',
    marginBottom: 14,
  },

  emptyTitle: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 16,
  },

  emptyText: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 31, 54, 0.48)',
    justifyContent: 'flex-end',
  },

  modalCard: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 22,
    maxHeight: '92%',
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  modalEyebrow: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },

  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 4,
  },

  closeText: {
    color: colors.muted,
    fontSize: 20,
    padding: 5,
  },

  label: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 13,
  },

  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 13,
    color: colors.text,
    fontSize: 14,
    marginTop: 7,
  },

  multiline: {
    minHeight: 92,
  },

  priorityOptions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },

  priorityOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    backgroundColor: colors.white,
  },

  prioritySelected: {
    borderColor: colors.primary,
    backgroundColor: colors.blueLight,
  },

  priorityOptionText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },

  prioritySelectedText: {
    color: colors.primary,
  },

  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 13,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 22,
  },

  saveButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '900',
  },

  cancelButton: {
    alignItems: 'center',
    paddingVertical: 14,
    marginBottom: 8,
  },

  cancelText: {
    color: colors.muted,
    fontWeight: '700',
  },

  errorText: {
    color: colors.red,
    fontSize: 12,
    marginTop: 10,
    lineHeight: 17,
  },
});
