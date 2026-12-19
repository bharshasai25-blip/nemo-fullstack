import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import type { Transaction } from '../../../types/finance';
import { colors } from '../../../theme/colors';
import { money } from '../../../utils/format';
export default function RecentTransaction({ item, currency }: { item: Transaction; currency: string }) {
  const income = item.kind === 'income';
  return <View style={styles.row}><View style={[styles.icon, income && styles.incomeIcon]}><Text>{income ? '↗' : '↘'}</Text></View><View style={styles.detail}><Text style={styles.category}>{item.category}</Text><Text style={styles.date}>{item.description || item.transaction_date}</Text></View><Text style={[styles.amount, income && styles.income]}>{income ? '+' : '−'}{money(item.amount, currency)}</Text></View>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }, icon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.peach }, incomeIcon: { backgroundColor: colors.successSoft }, detail: { flex: 1, marginLeft: 11 }, category: { color: colors.text, fontSize: 13, fontWeight: '800' }, date: { color: colors.textTertiary, fontSize: 11, marginTop: 3 }, amount: { color: colors.text, fontWeight: '900', fontSize: 13 }, income: { color: colors.success } });
