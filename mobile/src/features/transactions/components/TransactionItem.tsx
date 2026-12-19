import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View, StyleSheet } from 'react-native';
import type { Transaction } from '../../../types/finance';
import { colors } from '../../../theme/colors';
import { money } from '../../../utils/format';
import { api } from '../../../services/api';

export default function TransactionItem({ item, currency, onChanged }: { item: Transaction; currency: string; onChanged: () => void }) {
  const income = item.kind === 'income';
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const result = await api.deleteTransaction(item.id);
      if (!result?.deleted) throw new Error('The transaction was not deleted. Refresh the activity list and try again.');
      setConfirmVisible(false);
      onChanged();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete this transaction. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <View style={styles.row}>
        <View style={[styles.icon, income && styles.incomeIcon]}><Text style={styles.iconText}>{income ? '↗' : '↘'}</Text></View>
        <View style={styles.main}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.description}>{item.description || item.transaction_date}</Text>
          <Text style={styles.date}>{item.transaction_date}</Text>
        </View>
        <View style={styles.right}>
          <Text style={[styles.amount, income && styles.income]}>{income ? '+' : '−'}{money(item.amount, currency)}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${item.description || 'transaction'}`} onPress={() => { setDeleteError(''); setConfirmVisible(true); }} hitSlop={10} style={styles.deleteButton}>
            <Text style={styles.delete}>Delete</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={confirmVisible} transparent animationType="fade" onRequestClose={() => !deleting && setConfirmVisible(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Delete transaction?</Text>
            <Text style={styles.dialogMessage}>This will remove “{item.description || item.category}” ({money(item.amount, currency)}) from your Nemo records. This action cannot be undone.</Text>
            {deleteError ? <Text accessibilityRole="alert" style={styles.dialogError}>{deleteError}</Text> : null}
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" disabled={deleting} onPress={() => setConfirmVisible(false)} style={[styles.actionButton, styles.cancelButton]}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={deleting} onPress={confirmDelete} style={[styles.actionButton, styles.confirmButton, deleting && styles.disabled]}>
                {deleting ? <ActivityIndicator color={colors.white} size="small"/> : <Text style={styles.confirmText}>Delete</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  incomeIcon: { backgroundColor: colors.successSoft },
  iconText: { color: colors.text, fontSize: 18, fontWeight: '900' },
  main: { flex: 1, marginLeft: 12 },
  category: { color: colors.text, fontWeight: '800', fontSize: 13 },
  description: { color: colors.textSecondary, fontSize: 11, marginTop: 3 },
  date: { color: colors.textTertiary, fontSize: 10, marginTop: 3 },
  right: { alignItems: 'flex-end' },
  amount: { color: colors.text, fontSize: 13, fontWeight: '900' },
  income: { color: colors.success },
  deleteButton: { paddingVertical: 4, paddingLeft: 8 },
  delete: { color: colors.danger, fontSize: 11, fontWeight: '700', marginTop: 3 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.38)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: colors.white, borderRadius: 20, padding: 22 },
  dialogTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  dialogMessage: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 10 },
  dialogError: { color: colors.danger, fontSize: 12, lineHeight: 17, marginTop: 12 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 22 },
  actionButton: { minWidth: 88, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  cancelButton: { backgroundColor: colors.surfaceMuted },
  confirmButton: { backgroundColor: colors.danger },
  cancelText: { color: colors.text, fontWeight: '800', fontSize: 12 },
  confirmText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  disabled: { opacity: 0.6 },
});
