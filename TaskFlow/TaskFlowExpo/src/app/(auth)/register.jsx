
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
import { getAuthErrorMessage, registerUser } from '@/services/auth';
import { auth, isFirebaseConfigured } from '@/services/firebase';
import { criarUsuario } from '@/services/tasks';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister() {
    setError('');

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      return setError('Preencha todos os campos.');
    }

    if (password.length < 6) {
      return setError('A senha precisa ter pelo menos 6 caracteres.');
    }

    if (password !== confirmPassword) {
      return setError('As senhas não coincidem.');
    }

    setSubmitting(true);

    try {
      // 1. Criar conta no Firebase Authentication
      await registerUser(name.trim(), email.trim(), password);

      // 2. Obter o usuário autenticado
      const usuario = auth.currentUser;

      if (!usuario) {
        throw new Error(
          'Não foi possível identificar o usuário cadastrado.'
        );
      }

      // 3. Salvar os dados no Cloud Firestore
      await criarUsuario(
        usuario.uid,
        name.trim(),
        email.trim()
      );

      // 4. Ir para a página inicial
      router.replace('/');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthScreen>
      <Text style={s.title}>Crie sua conta</Text>

      <Text style={s.subtitle}>
        Cadastre-se gratuitamente para começar a usar o TaskFlow.
      </Text>

      {!isFirebaseConfigured() && (
        <Text style={s.error}>
          Configure as variáveis EXPO_PUBLIC_FIREBASE_* no arquivo .env
          antes de usar o cadastro.
        </Text>
      )}

      <Text style={s.label}>Nome</Text>

      <TextInput
        style={s.input}
        placeholder="Seu nome"
        placeholderTextColor="#98A2B3"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        editable={!submitting}
      />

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
        placeholder="Mínimo de 6 caracteres"
        placeholderTextColor="#98A2B3"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        editable={!submitting}
      />

      <Text style={s.label}>Confirme a senha</Text>

      <TextInput
        style={s.input}
        placeholder="Digite a senha novamente"
        placeholderTextColor="#98A2B3"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        editable={!submitting}
        onSubmitEditing={handleRegister}
      />

      {!!error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}

      <Pressable
        onPress={handleRegister}
        disabled={submitting || !isFirebaseConfigured()}
        style={({ pressed }) => [
          s.button,
          (pressed || submitting || !isFirebaseConfigured()) && s.disabled,
        ]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={s.buttonText}>Criar conta</Text>
        )}
      </Pressable>

      <View style={styles.footerRow}>
        <Text style={s.footer}>Já tem uma conta? </Text>

        <Link href="/login" style={[s.link, styles.link]}>
          Fazer login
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
