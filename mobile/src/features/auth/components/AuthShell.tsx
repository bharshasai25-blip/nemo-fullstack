import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
    <View style={styles.mascot}><Text style={{ fontSize: 42 }}>🌱</Text></View><Text style={styles.brand}>nemo</Text><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text><View style={styles.form}>{children}</View>
  </ScrollView></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ fill: { flex: 1, backgroundColor: colors.background }, container: { flexGrow: 1, justifyContent: 'center', padding: 26, paddingBottom: 40 }, mascot: { width: 76, height: 76, borderRadius: 25, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }, brand: { textAlign: 'center', fontSize: 16, color: colors.primary, fontWeight: '900', letterSpacing: 2, marginTop: 8, marginBottom: 30 }, title: { color: colors.text, fontSize: 29, fontWeight: '900', textAlign: 'center', letterSpacing: -0.7 }, subtitle: { color: colors.textSecondary, textAlign: 'center', fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 24 }, form: { width: '100%' } });
