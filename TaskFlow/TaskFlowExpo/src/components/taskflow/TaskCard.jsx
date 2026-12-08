
import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import {
  TaskFlowTheme,
  TaskFlowPriority,
} from '@/constants/taskflow-theme';

export default function TaskCard({
  titulo,
  descricao,
  prioridade,
  prazo,
  concluida,
  onConcluir,
  onEditar,
  onExcluir,
}) {
  const corPrioridade =
    TaskFlowPriority[prioridade] || TaskFlowPriority['Média'];

  return (
    <View style={[styles.card, concluida && styles.completed]}>
      <View style={styles.top}>
        <View style={styles.titleArea}>
          <Text style={[styles.title, concluida && styles.completedText]}>
            {titulo}
          </Text>

          {!!descricao && (
            <Text style={styles.description}>{descricao}</Text>
          )}
        </View>

        <View
          style={[
            styles.priority,
            { backgroundColor: corPrioridade.background },
          ]}
        >
          <Text style={styles.priorityText}>
            {corPrioridade.label}
          </Text>
        </View>
      </View>

      {!!prazo && (
        <Text style={styles.deadline}>Prazo: {prazo}</Text>
      )}

      <View style={styles.actions}>
        <Pressable
          style={styles.completeButton}
          onPress={onConcluir}
        >
          <Text style={styles.completeText}>
            {concluida ? 'Desmarcar' : 'Concluir'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.editButton}
          onPress={onEditar}
        >
          <Text style={styles.editText}>Editar</Text>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={onExcluir}
        >
          <Text style={styles.deleteText}>Excluir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: TaskFlowTheme.colors.surface,
    borderRadius: TaskFlowTheme.radius.large,
    padding: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: TaskFlowTheme.colors.border,
  },

  completed: {
    opacity: 0.65,
  },

  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },

  titleArea: {
    flex: 1,
  },

  title: {
    fontSize: 16,
    fontWeight: '800',
    color: TaskFlowTheme.colors.text,
  },

  completedText: {
    textDecorationLine: 'line-through',
    color: TaskFlowTheme.colors.textSecondary,
  },

  description: {
    color: TaskFlowTheme.colors.textSecondary,
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },

  priority: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  priorityText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
  },

  deadline: {
    color: TaskFlowTheme.colors.textSecondary,
    fontSize: 12,
    marginTop: 12,
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },

  completeButton: {
    flex: 1,
    backgroundColor: TaskFlowTheme.colors.primaryLight,
    padding: 10,
    borderRadius: 9,
    alignItems: 'center',
  },

  completeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },

  editButton: {
    flex: 1,
    backgroundColor: TaskFlowTheme.colors.warningLight,
    padding: 10,
    borderRadius: 9,
    alignItems: 'center',
  },

  editText: {
    color: TaskFlowTheme.colors.warning,
    fontWeight: '800',
    fontSize: 12,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: TaskFlowTheme.colors.dangerLight,
    padding: 10,
    borderRadius: 9,
    alignItems: 'center',
  },

  deleteText: {
    color: TaskFlowTheme.colors.danger,
    fontWeight: '800',
    fontSize: 12,
  },
});
