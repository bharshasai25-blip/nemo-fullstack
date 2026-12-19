import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
export default function ProgressBar({ value, trackColor = colors.surfaceMuted }: { value: number; trackColor?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return <View style={[styles.track, { backgroundColor: trackColor }]}><View style={[styles.fill, { width: `${pct}%` }]} /></View>;
}
const styles = StyleSheet.create({ track: { height: 8, borderRadius: 8, overflow: 'hidden' }, fill: { height: 8, backgroundColor: colors.primary, borderRadius: 8 } });
