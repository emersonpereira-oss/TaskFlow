import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';

export function AuthScreen({ children }: React.PropsWithChildren) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brand}>
            <View style={styles.logo}><Text style={styles.logoText}>T</Text></View>
            <Text style={styles.brandName}>TaskFlow</Text>
            <Text style={styles.tagline}>Organize suas tarefas. Simplifique seu dia.</Text>
          </View>
          <View style={styles.card}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export const authStyles = StyleSheet.create({
  title: { color: colors.text, fontSize: 26, fontWeight: '800', marginBottom: 7 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginBottom: 24 },
  label: { color: colors.text, fontSize: 14, fontWeight: '700', marginBottom: 7, marginTop: 14 },
  input: {
    backgroundColor: '#F8FAFD', borderColor: colors.border, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    color: colors.text, fontSize: 15,
  },
  button: {
    backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 15,
    alignItems: 'center', justifyContent: 'center', marginTop: 24,
  },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  link: { color: colors.primary, fontWeight: '700' },
  footer: { color: colors.muted, textAlign: 'center', marginTop: 22, fontSize: 14 },
  error: {
    color: colors.red, backgroundColor: '#FFF0F0', borderRadius: 10,
    padding: 11, marginTop: 14, fontSize: 13, lineHeight: 18,
  },
  disabled: { opacity: 0.65 },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 22, paddingVertical: 36 },
  brand: { alignItems: 'center', marginBottom: 28 },
  logo: {
    width: 58, height: 58, borderRadius: 18, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  logoText: { color: colors.white, fontSize: 31, fontWeight: '900' },
  brandName: { color: colors.text, fontSize: 27, fontWeight: '900', letterSpacing: -0.7 },
  tagline: { color: colors.muted, fontSize: 13, marginTop: 5 },
  card: {
    width: '100%', maxWidth: 440, alignSelf: 'center', backgroundColor: colors.white,
    borderRadius: 20, padding: 24, borderWidth: 1, borderColor: colors.border,
  },
});
