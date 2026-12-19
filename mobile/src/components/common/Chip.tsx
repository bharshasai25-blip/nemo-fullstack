import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
export default function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return <Pressable onPress={onPress} style={[styles.chip, active && styles.active]}><Text style={[styles.label, active && styles.activeLabel]}>{label}</Text></Pressable>;
}
const styles = StyleSheet.create({ chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: 'transparent' }, active: { backgroundColor: colors.primarySoft, borderColor: '#B8DED4' }, label: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' }, activeLabel: { color: colors.primaryDark } });
