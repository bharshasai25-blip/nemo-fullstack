import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import Screen from '../../../components/common/Screen';
import Card from '../../../components/common/Card';
import SectionHeading from '../../../components/common/SectionHeading';
import EmptyState from '../../../components/common/EmptyState';
import LoadingState from '../../../components/common/LoadingState';
import PrimaryButton from '../../../components/common/PrimaryButton';
import MetricCard from '../components/MetricCard';
import CategoryBar from '../components/CategoryBar';
import NemoInsightCard from '../components/NemoInsightCard';
import RecentTransaction from '../components/RecentTransaction';
import NemoMascot from '../../chat/components/NemoMascot';
import { api } from '../../../services/api';
import type { FinancialProfile, FinancialSummary } from '../../../types/finance';
import { colors } from '../../../theme/colors';
import { money } from '../../../utils/format';

export default function HomeScreen() {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    try { const [dash, me] = await Promise.all([api.dashboard(), api.profile()]); setSummary(dash); setProfile(me); }
    catch (error) { Alert.alert('Could not load dashboard', error instanceof Error ? error.message : 'Please try again.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  if (loading) return <LoadingState/>;
  const currency = summary?.currency || profile?.currency || 'INR';
  const expenses = Number(summary?.expenses || 0);
  return <Screen scroll contentStyle={{ paddingTop: 14 }}>
    <View style={styles.header}><View><Text style={styles.eyebrow}>YOUR MONEY, MADE SIMPLE</Text><Text style={styles.title}>Hello{profile?.display_name ? `, ${profile.display_name.split(' ')[0]}` : ''} 👋</Text><Text style={styles.subtitle}>Here's your monthly picture.</Text></View><NemoMascot mood="happy" size="small"/></View>
    <Card style={styles.balance}><Text style={styles.balanceLabel}>Money left this month</Text><Text style={styles.balanceValue}>{money(summary?.remaining, currency)}</Text><Text style={styles.balanceNote}>Calculated from your recorded transactions and entered income.</Text></Card>
    <View style={styles.metrics}><MetricCard label="Income" value={money(summary?.income, currency)} icon="↗" tone="green"/><MetricCard label="Expenses" value={money(summary?.expenses, currency)} icon="↘" tone="peach"/></View>
    <NemoInsightCard name={profile?.display_name}/>
    <SectionHeading title="Where your money goes" action="Recorded expenses"/>
    <Card>{summary?.category_breakdown?.length ? summary.category_breakdown.map((item, index) => <CategoryBar key={`${item.category}-${index}`} category={item.category} amount={item.amount} total={expenses} currency={currency}/>) : <EmptyState icon="🧾" title="Your breakdown will appear here" message="Add a few expenses in Activity to see where your money is going."/>}</Card>
    <SectionHeading title="Recent activity" action="Latest transactions"/>
    <Card>{summary?.recent_transactions?.length ? summary.recent_transactions.slice(0, 5).map(item => <RecentTransaction key={item.id} item={item} currency={currency}/>) : <EmptyState icon="✨" title="A fresh start" message="Your transactions will show up here once you add them."/>}</Card>
    <PrimaryButton title="Talk to Nemo" onPress={() => router.push('/(tabs)/nemo')} style={{ marginTop: 16 }}/>
    <Text style={styles.disclaimer}>Your dashboard reflects information you've entered or recorded in Nemo. It is not a live bank balance.</Text>
  </Screen>;
}
const styles = StyleSheet.create({ header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }, eyebrow: { fontSize: 10, color: colors.primary, fontWeight: '900', letterSpacing: 1.2 }, title: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.7, marginTop: 6 }, subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 5 }, avatar: { width: 50, height: 50, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }, balance: { backgroundColor: colors.primarySoft, borderColor: '#D0EAE2', padding: 22 }, balanceLabel: { color: colors.primaryDark, fontSize: 13, fontWeight: '700' }, balanceValue: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -0.8, marginTop: 7 }, balanceNote: { color: colors.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 8 }, metrics: { flexDirection: 'row', gap: 12, marginTop: 12 }, disclaimer: { textAlign: 'center', color: colors.textTertiary, fontSize: 10, lineHeight: 15, marginTop: 18, paddingHorizontal: 10 } });
