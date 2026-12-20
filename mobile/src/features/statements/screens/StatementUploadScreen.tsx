import React, { useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Screen from '../../../components/common/Screen';
import PrimaryButton from '../../../components/common/PrimaryButton';
import StatementPicker, { type PickedStatement } from '../components/StatementPicker';
import { api } from '../../../services/api';
import { colors } from '../../../theme/colors';

export default function StatementUploadScreen() {
  const [file, setFile] = useState<PickedStatement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload() {
    if (!file) {
      setError('Choose a PDF or CSV bank statement first.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await api.uploadStatement(file.uri, file.name, file.mimeType);
      router.push(`/statements/review?statementId=${encodeURIComponent(result.statement.id)}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not process the statement. Please check the file and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <Text style={styles.eyebrow}>IMPORT FINANCIAL DATA</Text>
      <Text style={styles.title}>Upload a bank statement</Text>
      <Text style={styles.subtitle}>Choose a PDF or CSV file. Nemo will extract transactions, identify likely duplicates and show you a review before importing anything.</Text>
      <StatementPicker file={file} onPicked={setFile} onError={setError}/>
      {error ? <View accessibilityRole="alert" style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
      <PrimaryButton title="Extract and review transactions" onPress={upload} loading={busy} disabled={!file || busy} style={styles.button}/>
      <PrimaryButton title="Cancel" variant="ghost" onPress={() => router.back()}/>
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Important: PDF upload requirements</Text>
        <Text style={styles.infoText}>
          PDF uploads work with supported text-based bank statements. Scanned PDFs and some bank formats may not work. For better compatibility, upload a CSV file.
        </Text>
        <Text style={styles.infoReminder}>
          Always review extracted transactions against your original statement before importing.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 18 },
  eyebrow: { color: colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.1 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900', marginTop: 7 },
  subtitle: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: 18 },
  errorBox: { backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: colors.danger, borderRadius: 12, padding: 12, marginTop: 14 },
  errorText: { color: colors.danger, fontSize: 12, lineHeight: 18, fontWeight: '600' },
  button: { marginTop: 20, marginBottom: 10 },
  infoBox: {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 12,
  padding: 14,
  marginTop: 18,
  marginBottom: 12,},
  infoTitle: {
   color: colors.text,
   fontSize: 13,
   fontWeight: '800',
   marginBottom: 7,} ,
  infoText: {
   color: colors.textSecondary,
   fontSize: 12,
   lineHeight: 19,},
  infoReminder: {
   color: colors.text,
   fontSize: 12,
   lineHeight: 19,
   fontWeight: '600',
   marginTop: 9,},
});
