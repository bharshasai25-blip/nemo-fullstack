import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/spacing';
interface Props { title: string; onPress: () => void; loading?: boolean; disabled?: boolean; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; style?: ViewStyle }
export default function PrimaryButton({ title, onPress, loading = false, disabled = false, variant = 'primary', style }: Props) {
  const muted = disabled || loading;
  return <Pressable accessibilityRole="button" onPress={onPress} disabled={muted} style={({ pressed }) => [styles.base, styles[variant], muted && styles.disabled, pressed && !muted && styles.pressed, style]}>
    {loading ? <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? colors.white : colors.primary} /> : <Text style={[styles.label, (variant === 'secondary' || variant === 'ghost') && styles.secondaryLabel]}>{title}</Text>}
  </Pressable>;
}
const styles = StyleSheet.create({ base: { minHeight: 50, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 13 }, primary: { backgroundColor: colors.primary }, secondary: { backgroundColor: colors.primarySoft }, ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border }, danger: { backgroundColor: colors.danger }, label: { color: colors.white, fontSize: 15, fontWeight: '800' }, secondaryLabel: { color: colors.primaryDark }, disabled: { opacity: 0.55 }, pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] } });
