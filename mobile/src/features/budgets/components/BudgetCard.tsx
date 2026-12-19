import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import Card from '../../../components/common/Card';
import { colors } from '../../../theme/colors';
import { money } from '../../../utils/format';
import type { Budget } from '../../../types/finance';
export default function BudgetCard({ item, currency = 'INR' }: { item: Budget; currency?: string }) {
  const limit = Number(item.monthly_limit || 0);
  return <Card style={styles.card}><View style={styles.row}><Text style={styles.name}>{item.category}</Text><Text style={styles.limit}>{money(limit, currency)}</Text></View><Text style={styles.helper}>Monthly limit · Spending usage will appear when budget tracking is connected to category totals.</Text></Card>;
}
const styles = StyleSheet.create({ card: { marginBottom: 10 }, row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }, name: { color: colors.text, fontWeight: '800' }, limit: { color: colors.text, fontWeight: '900' }, helper: { color: colors.textTertiary, fontSize: 10, lineHeight: 15, marginTop: 8 } });
