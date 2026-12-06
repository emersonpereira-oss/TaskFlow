import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/auth-context';
import { colors } from '@/constants/theme';
import { logoutUser } from '@/services/auth';

export default function HomeScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    setLoading(true);
    setError('');
    try {
      await logoutUser();
      router.replace('/login');
    } catch {
      setError('Não foi possível sair da conta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>TaskFlow</Text>
          <Text style={styles.caption}>Sua rotina, em ordem.</Text>
        </View>
        <Pressable onPress={handleLogout} disabled={loading} style={styles.logout}>
          {loading ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.logoutText}>Sair</Text>}
        </Pressable>
      </View>
      <View style={styles.content}>
        <View style={styles.icon}><Text style={styles.iconText}>✓</Text></View>
        <Text style={styles.title}>Login realizado!</Text>
        <Text style={styles.description}>Você está conectado ao TaskFlow.</Text>
        <View style={styles.userCard}>
          <Text style={styles.cardLabel}>USUÁRIO CONECTADO</Text>
          <Text style={styles.name}>{user?.displayName || 'Usuário'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.uid}>UID: {user?.uid}</Text>
        </View>
        <Text style={styles.note}>A sessão será restaurada automaticamente quando você abrir o aplicativo novamente.</Text>
        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 22, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.white },
  brand: { color: colors.text, fontSize: 22, fontWeight: '900' },
  caption: { color: colors.muted, fontSize: 12, marginTop: 2 },
  logout: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, paddingHorizontal: 17, paddingVertical: 9, borderRadius: 10, minWidth: 62, alignItems: 'center' },
  logoutText: { color: colors.primary, fontWeight: '700' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  icon: { width: 66, height: 66, borderRadius: 22, backgroundColor: '#E4F7EF', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  iconText: { color: colors.green, fontSize: 34, fontWeight: '800' },
  title: { color: colors.text, fontSize: 27, fontWeight: '900' },
  description: { color: colors.muted, fontSize: 15, marginTop: 7, marginBottom: 26 },
  userCard: { width: '100%', maxWidth: 440, padding: 20, borderRadius: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  cardLabel: { color: colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  name: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 12 },
  email: { color: colors.muted, fontSize: 14, marginTop: 4 },
  uid: { color: colors.muted, fontSize: 11, marginTop: 14 },
  note: { color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 20, marginTop: 22, maxWidth: 360 },
  error: { color: colors.red, marginTop: 16 },
});
