import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import Card from '../../../components/common/Card';
import ProgressBar from '../../../components/common/ProgressBar';
import { colors } from '../../../theme/colors';
import { money, percentage } from '../../../utils/format';
import type { SavingsGoal } from '../../../types/finance';
export default function SavingsGoalCard({ item, currency = 'INR' }: { item: SavingsGoal; currency?: string }) {
  const target = Number(item.target_amount || 0), saved = Number(item.saved_amount || 0), pct = percentage(saved, target);
  return <Card style={styles.card}><View style={styles.row}><View style={styles.icon}><Text>🎯</Text></View><View style={{ flex: 1 }}><Text style={styles.name}>{item.name}</Text><Text style={styles.subtitle}>{money(saved, currency)} saved of {money(target, currency)}</Text></View><Text style={styles.pct}>{pct}%</Text></View><ProgressBar value={pct}/>{item.target_date ? <Text style={styles.date}>Target date: {item.target_date}</Text> : null}</Card>;
}
const styles = StyleSheet.create({ card: { marginBottom: 10 }, row: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 }, icon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center', marginRight: 10 }, name: { color: colors.text, fontWeight: '800' }, subtitle: { color: colors.textSecondary, fontSize: 11, marginTop: 3 }, pct: { color: colors.primary, fontWeight: '900' }, date: { color: colors.textTertiary, fontSize: 10, marginTop: 7 } });
