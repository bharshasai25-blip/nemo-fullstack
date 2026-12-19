import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
export default function StepIndicator({ current, total }: { current: number; total: number }) {
  return <View style={styles.row}>{Array.from({ length: total }, (_, i) => <View key={i} style={[styles.step, i <= current && styles.active, i === current && styles.current]}/>)}</View>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 7, marginBottom: 28 }, step: { flex: 1, height: 5, borderRadius: 5, backgroundColor: colors.border }, active: { backgroundColor: colors.primary }, current: { height: 7, marginTop: -1 } });
