import React, { useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import Card from '../../../components/common/Card';
import TextField from '../../../components/common/TextField';
import PrimaryButton from '../../../components/common/PrimaryButton';
import Chip from '../../../components/common/Chip';
import { colors } from '../../../theme/colors';
import { expenseCategories, incomeCategories } from '../../../constants/categories';
import type { TransactionKind } from '../../../types/finance';
import { todayISO } from '../../../utils/date';
import { api } from '../../../services/api';

export default function TransactionComposer({ onSaved }: { onSaved: () => void }) {
  const [kind, setKind] = useState<TransactionKind>('expense'); const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries'); const [description, setDescription] = useState(''); const [busy, setBusy] = useState(false);
  const categories = kind === 'expense' ? expenseCategories : incomeCategories;
  async function save() {
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) return Alert.alert('Enter a valid amount', 'The amount must be greater than zero.');
    if (!category.trim()) return Alert.alert('Choose a category', 'A category is required.');
    setBusy(true);
    try { await api.addTransaction({ kind, amount: numeric, category, description: description.trim() || undefined, transaction_date: todayISO() }); setAmount(''); setDescription(''); onSaved(); Alert.alert('Saved', 'Your transaction has been added.'); }
    catch (e) { Alert.alert('Could not save', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <Card><Text style={styles.heading}>Add a transaction</Text><Text style={styles.sub}>Record money coming in or going out.</Text>
    <View style={styles.switch}>{(['expense', 'income'] as const).map(item => <View key={item} style={{ flex: 1 }}><Chip label={item === 'expense' ? 'Expense' : 'Income'} active={kind === item} onPress={() => { setKind(item); setCategory(item === 'expense' ? 'Groceries' : 'Salary'); }}/></View>)}</View>
    <TextField label="Amount" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00"/>
    <Text style={styles.label}>Category</Text><View style={styles.categories}>{categories.map(item => <Chip key={item} label={item} active={category === item} onPress={() => setCategory(item)}/>)}</View>
    <TextField label="Description (optional)" value={description} onChangeText={setDescription} placeholder="What was this for?"/>
    <PrimaryButton title="Save transaction" onPress={save} loading={busy} style={{ marginTop: 18 }}/>
  </Card>;
}
const styles = StyleSheet.create({ heading: { color: colors.text, fontSize: 17, fontWeight: '900' }, sub: { color: colors.textSecondary, fontSize: 12, marginTop: 4 }, switch: { flexDirection: 'row', gap: 10, marginTop: 17 }, label: { color: colors.text, fontWeight: '700', fontSize: 13, marginTop: 16, marginBottom: 9 }, categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });
