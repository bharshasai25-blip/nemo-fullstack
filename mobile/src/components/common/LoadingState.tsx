import React from 'react';
import { ActivityIndicator, Text, View, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
export default function LoadingState({ label = 'Loading your money picture…' }: { label?: string }) {
  return <View style={styles.wrap}><ActivityIndicator size="large" color={colors.primary}/><Text style={styles.text}>{label}</Text></View>;
}
const styles = StyleSheet.create({ wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, backgroundColor: colors.background }, text: { marginTop: 12, color: colors.textSecondary, fontSize: 13 } });
