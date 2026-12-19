import React, { useCallback, useState } from 'react';
import { Alert, Text, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Screen from '../../../components/common/Screen';
import Card from '../../../components/common/Card';
import SectionHeading from '../../../components/common/SectionHeading';
import EmptyState from '../../../components/common/EmptyState';
import LoadingState from '../../../components/common/LoadingState';
import Chip from '../../../components/common/Chip';
import TransactionComposer from '../components/TransactionComposer';
import PrimaryButton from '../../../components/common/PrimaryButton';
import TransactionItem from '../components/TransactionItem';
import { api } from '../../../services/api';
import type { Transaction } from '../../../types/finance';
import { colors } from '../../../theme/colors';

export default function ActivityScreen() {
  const [items, setItems] = useState<Transaction[]>([]); const [currency, setCurrency] = useState('INR'); const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all'); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { try { const [rows, profile] = await Promise.all([api.transactions(), api.profile()]); setItems(rows); setCurrency(profile?.currency || 'INR'); } catch (e) { Alert.alert('Could not load activity', e instanceof Error ? e.message : 'Please try again.'); } finally { setLoading(false); } }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  if (loading) return <LoadingState label="Loading your activity…"/>;
  const visible = filter === 'all' ? items : items.filter(item => item.kind === filter);
  return <Screen scroll><Text style={styles.eyebrow}>YOUR MONEY MOVEMENT</Text><Text style={styles.title}>Activity</Text><Text style={styles.subtitle}>Keep track of what comes in and what goes out.</Text>
    <PrimaryButton title="Import bank statement (PDF/CSV)" variant="secondary" onPress={() => router.push('/statements/upload')} style={{ marginBottom: 14 }}/>
    <TransactionComposer onSaved={load}/>
    <SectionHeading title="Transactions" action={`${items.length} recorded`}/>
    <View style={styles.filters}>{(['all', 'expense', 'income'] as const).map(f => <Chip key={f} label={f === 'all' ? 'All' : f === 'expense' ? 'Expenses' : 'Income'} active={filter === f} onPress={() => setFilter(f)}/>)}</View>
    <Card style={{ marginTop: 12 }}>{visible.length ? visible.map(item => <TransactionItem key={item.id} item={item} currency={currency} onChanged={load}/>) : <EmptyState icon="🧾" title="Nothing to show yet" message="Add your first transaction above. Your records will appear here."/>}</Card>
    <Text style={styles.note}>Nemo records the transactions you enter. It does not automatically sync with your bank account.</Text>
  </Screen>;
}
const styles = StyleSheet.create({ eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.1, fontWeight: '900' }, title: { color: colors.text, fontSize: 29, fontWeight: '900', marginTop: 6 }, subtitle: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 18 }, filters: { flexDirection: 'row', gap: 8 }, note: { color: colors.textTertiary, fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 16 } });
