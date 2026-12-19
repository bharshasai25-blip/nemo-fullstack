import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import Card from '../../../components/common/Card';
import { colors } from '../../../theme/colors';
export default function MetricCard({ label, value, icon, tone = 'default' }: { label: string; value: string; icon: string; tone?: 'default' | 'green' | 'peach' }) {
  return <Card style={[styles.card, tone === 'green' && styles.green, tone === 'peach' && styles.peach]}><View style={styles.top}><Text style={styles.icon}>{icon}</Text><Text style={styles.label}>{label}</Text></View><Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>{value}</Text></Card>;
}
const styles = StyleSheet.create({ card: { flex: 1, padding: 14, minHeight: 104 }, green: { backgroundColor: colors.primarySoft, borderColor: '#D3EDE5' }, peach: { backgroundColor: colors.peach, borderColor: '#F5E5DC' }, top: { flexDirection: 'row', alignItems: 'center', gap: 7 }, icon: { fontSize: 15 }, label: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' }, value: { color: colors.text, fontSize: 19, fontWeight: '900', marginTop: 13 } });
