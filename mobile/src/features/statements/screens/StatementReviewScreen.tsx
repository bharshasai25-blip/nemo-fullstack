import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Screen from '../../../components/common/Screen';
import Card from '../../../components/common/Card';
import PrimaryButton from '../../../components/common/PrimaryButton';
import { api, type StatementItem } from '../../../services/api';
import { colors } from '../../../theme/colors';

export default function StatementReviewScreen() {
  const { statementId } = useLocalSearchParams<{ statementId: string }>();
  const [items, setItems] = useState<StatementItem[]>([]);
  const [filename, setFilename] = useState('Bank statement');
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!statementId) {
        setLoading(false);
        Alert.alert('Missing statement', 'No statement ID was provided.');
        return;
      }
      try {
        const result = await api.getStatement(statementId);
        if (!active) return;
        setItems(result.items);
        setFilename(result.statement.original_filename);
        setSelected(result.items.filter(item => item.status === 'pending').map(item => item.id));
      } catch (e) {
        Alert.alert('Could not load statement', e instanceof Error ? e.message : 'Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [statementId]);

  const pending = useMemo(() => items.filter(item => item.status === 'pending'), [items]);
  const selectedItems = useMemo(() => items.filter(item => selected.includes(item.id)), [items, selected]);
  const selectedIncome = selectedItems.filter(item => item.kind === 'income').reduce((sum, item) => sum + Number(item.amount), 0);
  const selectedExpenses = selectedItems.filter(item => item.kind === 'expense').reduce((sum, item) => sum + Number(item.amount), 0);

  function toggle(id: string) {
    setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  }

  async function discardExtracted() {
    if (!statementId) return;
    setBusy(true);
    try {
      await api.ignoreStatement(statementId);
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Could not discard statement rows', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function importSelected() {
    if (!statementId || selected.length === 0) {
      Alert.alert('Select transactions', 'Choose at least one transaction to import.');
      return;
    }
    setBusy(true);
    try {
      const result = await api.confirmStatement(statementId, selected);
      Alert.alert('Import complete', `${result.imported_count} transactions added to Nemo.`);
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Import failed', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Screen style={styles.center}><ActivityIndicator color={colors.primary} size="large"/><Text style={styles.muted}>Reading extracted transactions…</Text></Screen>;

  return (
    <Screen style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>STATEMENT IMPORT</Text>
        <Text style={styles.title}>Review your transactions</Text>
        <Text style={styles.subtitle}>{filename}. Check the extracted details before adding them to your financial records.</Text>
        <Card style={styles.summary}>
          <Text style={styles.summaryLabel}>READY TO IMPORT</Text>
          <Text style={styles.summaryValue}>{selected.length} of {pending.length}</Text>
          <Text style={styles.summaryNote}>Income: ₹{selectedIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · Expenses: ₹{selectedExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
        </Card>
        {items.map(item => {
          const disabled = item.status !== 'pending';
          const checked = selected.includes(item.id);
          return (
            <Pressable key={item.id} onPress={() => !disabled && toggle(item.id)} style={[styles.row, disabled && styles.disabled]}>
              <View style={[styles.check, checked && styles.checked]}><Text style={styles.checkText}>{checked ? '✓' : ''}</Text></View>
              <View style={styles.details}>
                <Text style={styles.description}>{item.description}</Text>
                <Text style={styles.meta}>{item.transaction_date} · {item.category} · {item.kind}</Text>
                {item.balance != null ? <Text style={styles.meta}>Statement balance: ₹{Number(item.balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{item.reference ? ` · Ref: ${item.reference}` : ''}</Text> : item.reference ? <Text style={styles.meta}>Ref: {item.reference}</Text> : null}
                {item.status === 'duplicate' ? <Text style={styles.duplicate}>Already imported · skipped</Text> : item.status === 'imported' ? <Text style={styles.imported}>Already added to Nemo</Text> : null}
              </View>
              <Text style={[styles.amount, item.kind === 'income' && styles.income]}>{item.kind === 'income' ? '+' : '−'}₹{Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
            </Pressable>
          );
        })}
        {items.length === 0 && <Text style={styles.muted}>No transactions were extracted from this file.</Text>}
        <View style={styles.buttons}>
          <PrimaryButton title="Import selected" onPress={importSelected} loading={busy} disabled={selected.length === 0}/>
          <PrimaryButton title="Do not import this statement" variant="ghost" onPress={discardExtracted} />
        </View>
        <Text style={styles.note}>Only selected transactions will be imported. Duplicate entries are excluded. Verify the details against your original statement.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' }, content: { padding: 18, paddingBottom: 36 }, eyebrow: { color: colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.1 }, title: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 7 }, subtitle: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 8, marginBottom: 16 }, summary: { marginBottom: 14 }, summaryLabel: { color: colors.textTertiary, fontSize: 10, fontWeight: '900', letterSpacing: 1 }, summaryValue: { color: colors.text, fontSize: 25, fontWeight: '900', marginTop: 5 }, summaryNote: { color: colors.textSecondary, fontSize: 12, marginTop: 4 }, row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 10 }, disabled: { opacity: 0.58 }, check: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }, checked: { backgroundColor: colors.primary, borderColor: colors.primary }, checkText: { color: colors.white, fontSize: 14, fontWeight: '900' }, details: { flex: 1 }, description: { color: colors.text, fontSize: 13, fontWeight: '800' }, meta: { color: colors.textTertiary, fontSize: 10, marginTop: 4, textTransform: 'capitalize' }, duplicate: { color: colors.warning, fontSize: 10, fontWeight: '700', marginTop: 3 }, imported: { color: colors.success, fontSize: 10, fontWeight: '700', marginTop: 3 }, amount: { color: colors.text, fontSize: 12, fontWeight: '900' }, income: { color: colors.success }, buttons: { gap: 10, marginTop: 22 }, note: { color: colors.textTertiary, fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 15 }, muted: { color: colors.textSecondary, fontSize: 12, marginTop: 12 } });
