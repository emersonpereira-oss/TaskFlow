
import { Link, router } from 'expo-router';
import React, { useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AuthScreen, authStyles as s } from '@/components/auth-screen';
import { colors } from '@/constants/theme';
import { getAuthErrorMessage, loginUser } from '@/services/auth';
import { isFirebaseConfigured } from '@/services/firebase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    setError('');

    if (!email.trim() || !password) {
      return setError('Preencha o e-mail e a senha.');
    }

    setSubmitting(true);

    try {
      await loginUser(email, password);
      router.replace('/');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthScreen>
      <Text style={s.title}>Bem-vindo de volta!</Text>

      <Text style={s.subtitle}>
        Entre na sua conta para continuar organizando suas tarefas.
      </Text>

      {!isFirebaseConfigured() && (
        <Text style={s.error}>
          Configure as variáveis EXPO_PUBLIC_FIREBASE_* no arquivo .env
          antes de usar o login.
        </Text>
      )}

      <Text style={s.label}>E-mail</Text>

      <TextInput
        style={s.input}
        placeholder="seu@email.com"
        placeholderTextColor="#98A2B3"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        editable={!submitting}
      />

      <Text style={s.label}>Senha</Text>

      <TextInput
        style={s.input}
        placeholder="Sua senha"
        placeholderTextColor="#98A2B3"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        editable={!submitting}
        onSubmitEditing={handleLogin}
      />

      {!!error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}

      <Pressable
        onPress={handleLogin}
        disabled={submitting || !isFirebaseConfigured()}
        style={({ pressed }) => [
          s.button,
          (pressed || submitting || !isFirebaseConfigured()) && s.disabled,
        ]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={s.buttonText}>Entrar</Text>
        )}
      </Pressable>

      <View style={styles.footerRow}>
        <Text style={s.footer}>Ainda não tem uma conta? </Text>

        <Link href="/register" style={[s.link, styles.link]}>
          Cadastre-se
        </Link>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  link: {
    marginTop: 22,
  },
});
