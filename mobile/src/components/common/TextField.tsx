import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '../../theme/colors';
import { radius, spacing } from '../../theme/spacing';
interface Props extends TextInputProps { label?: string; hint?: string }
export default function TextField({ label, hint, style, ...props }: Props) {
  return <View style={styles.wrap}>{label ? <Text style={styles.label}>{label}</Text> : null}<TextInput placeholderTextColor={colors.textTertiary} style={[styles.input, style]} {...props}/>{hint ? <Text style={styles.hint}>{hint}</Text> : null}</View>;
}
const styles = StyleSheet.create({ wrap: { marginTop: spacing.md }, label: { color: colors.text, fontWeight: '700', fontSize: 13, marginBottom: 7 }, input: { minHeight: 50, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 15 }, hint: { color: colors.textTertiary, marginTop: 5, fontSize: 11 } });
