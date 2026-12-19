import React, { useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import { Link, router } from 'expo-router';
import AuthShell from '../components/AuthShell';
import TextField from '../../../components/common/TextField';
import PrimaryButton from '../../../components/common/PrimaryButton';
import { authService } from '../../../services/auth';
import { api } from '../../../services/api';
import { colors } from '../../../theme/colors';

export default function LoginScreen() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false);
  async function submit() {
    if (!email.trim() || !password) return Alert.alert('Missing details', 'Enter your email and password.');
    setBusy(true);
    try {
      const { error } = await authService.signIn(email, password);
      if (error) throw error;
      try { const profile = await api.profile(); router.replace(profile?.onboarding_completed ? '/(tabs)' : '/onboarding'); }
      catch { router.replace('/(tabs)'); }
    } catch (e) { Alert.alert('Could not sign in', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Welcome back" subtitle="A calmer, clearer view of your money starts here.">
    <TextField label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
    <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Your password" />
    <PrimaryButton title="Sign in" onPress={submit} loading={busy} style={{ marginTop: 22 }} />
    <View style={styles.footer}><Text style={styles.copy}>New to Nemo? </Text><Link href="/signup" style={styles.link}>Create an account</Link></View>
  </AuthShell>;
}
const styles = StyleSheet.create({ footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 }, copy: { color: colors.textSecondary }, link: { color: colors.primary, fontWeight: '800' } });
