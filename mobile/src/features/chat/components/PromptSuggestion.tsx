import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
export default function PromptSuggestion({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.pill}><Text style={styles.text}>{label}</Text></Pressable>;
}
const styles = StyleSheet.create({ pill: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 13, borderRadius: 14, marginRight: 8, marginBottom: 8 }, text: { color: colors.primaryDark, fontWeight: '700', fontSize: 11 } });
