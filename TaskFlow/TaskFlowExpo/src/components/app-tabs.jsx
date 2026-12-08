
import React from 'react';

import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
} from 'expo-router/ui';

import {
  Pressable,
  View,
  StyleSheet,
} from 'react-native';

import { TaskFlowTheme } from '@/constants/taskflow-theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />

      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton label="Início">⌂</TabButton>
          </TabTrigger>

          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton label="Explorar">⌕</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }) {
  const { ref, ...buttonProps } = props;

  return (
    <Pressable
      {...buttonProps}
      style={({ pressed }) => [
        styles.tabButton,
        isFocused && styles.tabButtonActive,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.tabContent}>
        <View style={[
          styles.iconContainer,
          isFocused && styles.iconContainerActive,
        ]}>
          <TextIcon active={isFocused}>
            {children}
          </TextIcon>
        </View>

        <View>
          <TabLabel active={isFocused}>
            {props.label}
          </TabLabel>
        </View>
      </View>
    </Pressable>
  );
}

function TextIcon({ children, active }) {
  const { Text } = require('react-native');

  return (
    <Text style={[
      styles.icon,
      active && styles.iconActive,
    ]}>
      {children}
    </Text>
  );
}

function TabLabel({ children, active }) {
  const { Text } = require('react-native');

  return (
    <Text style={[
      styles.label,
      active && styles.labelActive,
    ]}>
      {children}
    </Text>
  );
}

export function CustomTabList(props) {
  return (
    <View {...props} style={styles.tabListContainer}>
      {props.children}
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    bottom: 18,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: TaskFlowTheme.colors.surface,
    borderWidth: 1,
    borderColor: TaskFlowTheme.colors.border,
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 14,
  },

  tabButtonActive: {
    backgroundColor: TaskFlowTheme.colors.primaryLight,
  },

  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  iconContainer: {
    width: 30,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconContainerActive: {
    backgroundColor: '#204B7D',
    borderRadius: 9,
  },

  icon: {
    fontSize: 23,
    color: TaskFlowTheme.colors.textSecondary,
    fontWeight: '700',
  },

  iconActive: {
    color: '#FFFFFF',
  },

  label: {
    fontSize: 11,
    color: TaskFlowTheme.colors.textSecondary,
    fontWeight: '600',
  },

  labelActive: {
    color: TaskFlowTheme.colors.text,
    fontWeight: '800',
  },

  pressed: {
    opacity: 0.7,
  },
});
