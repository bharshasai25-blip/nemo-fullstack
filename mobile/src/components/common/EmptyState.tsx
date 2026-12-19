import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
export default function EmptyState({ icon = '🌱', title, message }: { icon?: string; title: string; message: string }) {
  return <View style={styles.wrap}><Text style={styles.icon}>{icon}</Text><Text style={styles.title}>{title}</Text><Text style={styles.message}>{message}</Text></View>;
}
const styles = StyleSheet.create({ wrap: { alignItems: 'center', padding: 24, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border }, icon: { fontSize: 30, marginBottom: 8 }, title: { color: colors.text, fontWeight: '800', fontSize: 15 }, message: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 6 } });
