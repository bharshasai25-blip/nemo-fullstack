import React, { useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import { Link, router } from 'expo-router';
import AuthShell from '../components/AuthShell';
import TextField from '../../../components/common/TextField';
import PrimaryButton from '../../../components/common/PrimaryButton';
import { authService } from '../../../services/auth';
import { colors } from '../../../theme/colors';

export default function SignupScreen() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [busy, setBusy] = useState(false);
  async function submit() {
    if (!email.trim() || password.length < 8) return Alert.alert('Check your details', 'Enter an email and a password with at least 8 characters.');
    if (password !== confirm) return Alert.alert('Passwords do not match', 'Please enter the same password twice.');
    setBusy(true);
    try {
      const { data, error } = await authService.signUp(email, password);
      if (error) throw error;
      if (data.session) router.replace('/onboarding');
      else Alert.alert('Check your email', 'Confirm your email address, then sign in to continue.');
    } catch (e) { Alert.alert('Could not create account', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Let's get started" subtitle="Create your secure account. You can add your financial details at your own pace.">
    <TextField label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
    <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 8 characters" />
    <TextField label="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry placeholder="Enter password again" />
    <PrimaryButton title="Create account" onPress={submit} loading={busy} style={{ marginTop: 22 }} />
    <View style={styles.footer}><Text style={styles.copy}>Already have an account? </Text><Link href="/login" style={styles.link}>Sign in</Link></View>
  </AuthShell>;
}
const styles = StyleSheet.create({ footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 }, copy: { color: colors.textSecondary }, link: { color: colors.primary, fontWeight: '800' } });
