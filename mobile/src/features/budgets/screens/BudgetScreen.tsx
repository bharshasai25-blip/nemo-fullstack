import React, { useCallback, useState } from 'react';
import { Alert, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Screen from '../../../components/common/Screen';
import Card from '../../../components/common/Card';
import TextField from '../../../components/common/TextField';
import PrimaryButton from '../../../components/common/PrimaryButton';
import SectionHeading from '../../../components/common/SectionHeading';
import EmptyState from '../../../components/common/EmptyState';
import LoadingState from '../../../components/common/LoadingState';
import BudgetCard from '../components/BudgetCard';
import SavingsGoalCard from '../../savings/components/SavingsGoalCard';
import { api } from '../../../services/api';
import type { Budget, SavingsGoal } from '../../../types/finance';
import { colors } from '../../../theme/colors';
import { currentMonthISO } from '../../../utils/date';

export default function BudgetScreen() {
  const [budgets, setBudgets] = useState<Budget[]>([]); const [goals, setGoals] = useState<SavingsGoal[]>([]); const [currency, setCurrency] = useState('INR'); const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Groceries'); const [limit, setLimit] = useState(''); const [goalName, setGoalName] = useState(''); const [target, setTarget] = useState(''); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { const [b, g, profile] = await Promise.all([api.budgets(), api.goals(), api.profile()]); setBudgets(b); setGoals(g); setCurrency(profile?.currency || 'INR'); } catch (e) { Alert.alert('Could not load your plan', e instanceof Error ? e.message : 'Please try again.'); } finally { setLoading(false); } }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  async function saveBudget() { if (!category.trim() || Number(limit) <= 0) return Alert.alert('Check budget details', 'Enter a category and a monthly limit greater than zero.'); setBusy(true); try { await api.addBudget({ category: category.trim(), monthly_limit: Number(limit), month: currentMonthISO() }); setLimit(''); await load(); Alert.alert('Budget saved', 'Your monthly limit has been added.'); } catch (e) { Alert.alert('Could not save budget', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } }
  async function saveGoal() { if (!goalName.trim() || Number(target) <= 0) return Alert.alert('Check goal details', 'Enter a goal name and target greater than zero.'); setBusy(true); try { await api.addGoal({ name: goalName.trim(), target_amount: Number(target), saved_amount: 0 }); setGoalName(''); setTarget(''); await load(); } catch (e) { Alert.alert('Could not save goal', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } }
  if (loading) return <LoadingState label="Loading your plan…"/>;
  return <Screen scroll><Text style={styles.eyebrow}>PLAN WITH PURPOSE</Text><Text style={styles.title}>Your plan</Text><Text style={styles.subtitle}>Give your money a direction, one small step at a time.</Text>
    <Card><Text style={styles.formTitle}>Set a monthly budget</Text><TextField label="Category" value={category} onChangeText={setCategory} placeholder="e.g. Groceries"/><TextField label="Monthly limit" value={limit} onChangeText={setLimit} keyboardType="decimal-pad" placeholder="0.00"/><PrimaryButton title="Save budget" onPress={saveBudget} loading={busy} style={{ marginTop: 17 }}/></Card>
    <SectionHeading title="Your budgets" action={`${budgets.length} set`}/>{budgets.length ? budgets.map(b => <BudgetCard key={b.id} item={b} currency={currency}/>) : <EmptyState icon="🪴" title="No budgets yet" message="Set a monthly limit for a category to start planning."/>}
    <SectionHeading title="Savings goals" action={`${goals.length} goals`}/><Card><Text style={styles.formTitle}>Create a savings goal</Text><TextField label="Goal name" value={goalName} onChangeText={setGoalName} placeholder="Emergency fund, trip, laptop…"/><TextField label="Target amount" value={target} onChangeText={setTarget} keyboardType="decimal-pad" placeholder="0.00"/><PrimaryButton title="Create goal" onPress={saveGoal} loading={busy} style={{ marginTop: 17 }}/></Card>
    {goals.length ? goals.map(g => <SavingsGoalCard key={g.id} item={g} currency={currency}/>) : <EmptyState icon="🎯" title="Start with a goal" message="Give something you're saving for a name and a target amount."/>}
  </Screen>;
}
const styles = StyleSheet.create({ eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.1, fontWeight: '900' }, title: { color: colors.text, fontSize: 29, fontWeight: '900', marginTop: 6 }, subtitle: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 18 }, formTitle: { color: colors.text, fontWeight: '900', fontSize: 16 } });
