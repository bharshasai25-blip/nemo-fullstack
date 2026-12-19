import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import ProgressBar from '../../../components/common/ProgressBar';
import { colors } from '../../../theme/colors';
import { money, percentage } from '../../../utils/format';
export default function CategoryBar({ category, amount, total, currency }: { category: string; amount: number | string; total: number; currency: string }) {
  const pct = percentage(Number(amount), total);
  return <View style={styles.wrap}><View style={styles.row}><Text style={styles.name}>{category}</Text><Text style={styles.amount}>{money(amount, currency)}</Text></View><ProgressBar value={pct}/><Text style={styles.pct}>{pct}% of recorded expenses</Text></View>;
}
const styles = StyleSheet.create({ wrap: { marginTop: 15 }, row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }, name: { color: colors.text, fontWeight: '700', fontSize: 13 }, amount: { color: colors.text, fontWeight: '800', fontSize: 13 }, pct: { color: colors.textTertiary, fontSize: 10, marginTop: 5 } });
