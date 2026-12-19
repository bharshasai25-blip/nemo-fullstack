import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
export default function SettingsRow({ icon, title, detail }: { icon: string; title: string; detail: string }) {
  return <View style={styles.row}><View style={styles.icon}><Text>{icon}</Text></View><View style={{ flex: 1 }}><Text style={styles.title}>{title}</Text><Text style={styles.detail}>{detail}</Text></View></View>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.border }, icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center', marginRight: 11 }, title: { color: colors.text, fontSize: 13, fontWeight: '800' }, detail: { color: colors.textSecondary, fontSize: 11, marginTop: 3 } });
