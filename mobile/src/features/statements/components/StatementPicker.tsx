import React from 'react';
import { Alert, Pressable, Text, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import Card from '../../../components/common/Card';
import { colors } from '../../../theme/colors';

export interface PickedStatement { uri: string; name: string; mimeType?: string }
type Props = { file: PickedStatement | null; onPicked: (file: PickedStatement | null) => void; onError?: (message: string) => void };
const UNSUPPORTED_MESSAGE = 'This document type is not supported. Please upload a PDF or CSV bank statement.';

export default function StatementPicker({ file, onPicked, onError }: Props) {
  function showError(message: string) {
    if (onError) onError(message);
    else Alert.alert('Unsupported document', message);
  }

  async function choose() {
    try {
      // Allow the user to select any file so Nemo can explain unsupported types.
      // The backend independently validates extensions and document contents.
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true, multiple: false });
      if (result.canceled || !result.assets?.[0]) return;

      const asset = result.assets[0];
      const extension = asset.name.toLowerCase().split('.').pop();
      if (extension !== 'pdf' && extension !== 'csv') {
        onPicked(null);
        showError(UNSUPPORTED_MESSAGE);
        return;
      }

      onError?.('');
      onPicked({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType || (extension === 'csv' ? 'text/csv' : 'application/pdf'),
      });
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Could not select this file. Please try again.');
    }
  }

  return (
    <Card style={styles.card}>
      <Text style={styles.icon}>📄</Text>
      <Text style={styles.title}>Bank statement (optional)</Text>
      <Text style={styles.helper}>Upload a PDF or CSV bank statement. Nemo extracts transactions and lets you review them before importing.</Text>
      <Pressable accessibilityRole="button" onPress={choose} style={styles.button}>
        <Text style={styles.buttonText}>{file ? 'Choose a different file' : 'Choose a file'}</Text>
      </Pressable>
      {file ? <Text style={styles.file}>✓ {file.name}</Text> : <Text style={styles.helper}>PDF and CSV files are supported. Other file types will be rejected.</Text>}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'flex-start' },
  icon: { fontSize: 31, marginBottom: 12 },
  title: { color: colors.text, fontSize: 16, fontWeight: '900' },
  helper: { color: colors.textTertiary, fontSize: 11, lineHeight: 17, marginTop: 10 },
  button: { marginTop: 18, borderRadius: 13, borderWidth: 1, borderColor: '#BBDDD3', backgroundColor: colors.primarySoft, paddingVertical: 13, paddingHorizontal: 16 },
  buttonText: { color: colors.primaryDark, fontWeight: '800', fontSize: 13 },
  file: { color: colors.success, fontWeight: '700', fontSize: 12, marginTop: 13 },
});
