import React, { useCallback, useState } from 'react';
import { Alert, Text, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Screen from '../../../components/common/Screen';
import Card from '../../../components/common/Card';
import TextField from '../../../components/common/TextField';
import PrimaryButton from '../../../components/common/PrimaryButton';
import SectionHeading from '../../../components/common/SectionHeading';
import LoadingState from '../../../components/common/LoadingState';
import SettingsRow from '../components/SettingsRow';
import { api } from '../../../services/api';
import { authService } from '../../../services/auth';
import type { FinancialProfile } from '../../../types/finance';
import { colors } from '../../../theme/colors';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<FinancialProfile>({}); const [email, setEmail] = useState(''); const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { const p = await api.profile(); setProfile(p || {}); const { data } = await authService.getSession(); setEmail(data.session?.user.email || ''); } catch (e) { Alert.alert('Could not load profile', e instanceof Error ? e.message : 'Please try again.'); } finally { setLoading(false); } }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  async function save() { setBusy(true); try { await api.saveProfile({ ...profile, display_name: profile.display_name || '', monthly_income: Number(profile.monthly_income || 0), currency: (profile.currency || 'INR').toUpperCase(), onboarding_completed: true }); Alert.alert('Saved', 'Your profile has been updated.'); } catch (e) { Alert.alert('Could not save', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } }
  async function signOut() { const { error } = await authService.signOut(); if (error) return Alert.alert('Could not sign out', error.message); router.replace('/login'); }
  if (loading) return <LoadingState label="Loading your profile…"/>;
  return <Screen scroll><Text style={styles.eyebrow}>YOUR ACCOUNT</Text><Text style={styles.title}>Profile</Text><Text style={styles.subtitle}>Your details and preferences.</Text>
    <Card style={styles.identity}><View style={styles.avatar}><Text style={{ fontSize: 27 }}>🌱</Text></View><View style={{ flex: 1 }}><Text style={styles.name}>{profile.display_name || 'Nemo member'}</Text><Text style={styles.email}>{email}</Text></View></Card>
    <SectionHeading title="Financial profile"/><Card><TextField label="Display name" value={profile.display_name || ''} onChangeText={v => setProfile(p => ({ ...p, display_name: v }))} placeholder="Your name"/><TextField label="Monthly income" value={String(profile.monthly_income ?? '')} onChangeText={v => setProfile(p => ({ ...p, monthly_income: v }))} keyboardType="decimal-pad" placeholder="0"/><TextField label="Currency code" value={profile.currency || 'INR'} onChangeText={v => setProfile(p => ({ ...p, currency: v.toUpperCase().slice(0, 3) }))} autoCapitalize="characters" maxLength={3} placeholder="INR"/><PrimaryButton title="Save changes" onPress={save} loading={busy} style={{ marginTop: 18 }}/></Card>
    <SectionHeading title="About Nemo"/><Card><SettingsRow icon="🔒" title="Your financial data" detail="Your data is associated with your signed-in account."/><SettingsRow icon="📊" title="Estimates and calculations" detail="Dashboard totals are calculated from information you enter."/><SettingsRow icon="🤝" title="AI companion" detail="Nemo responses are generated using the financial context available to it."/></Card>
    <PrimaryButton title="Sign out" variant="ghost" onPress={signOut} style={{ marginTop: 18 }}/>
  </Screen>;
}
const styles = StyleSheet.create({ eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.1, fontWeight: '900' }, title: { color: colors.text, fontSize: 29, fontWeight: '900', marginTop: 6 }, subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 5, marginBottom: 18 }, identity: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: colors.primarySoft, borderColor: '#D4EAE2' }, avatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#D1EEE5', alignItems: 'center', justifyContent: 'center' }, name: { color: colors.text, fontWeight: '900', fontSize: 16 }, email: { color: colors.textSecondary, fontSize: 11, marginTop: 3 } });
