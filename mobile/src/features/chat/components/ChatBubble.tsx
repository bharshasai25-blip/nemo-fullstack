import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
export default function ChatBubble({ text, from }: { text: string; from: 'nemo' | 'user' }) {
  const user = from === 'user';
  return <View style={[styles.row, user && styles.userRow]}>{!user ? <View style={styles.mini}><Text>🌱</Text></View> : null}<View style={[styles.bubble, user ? styles.userBubble : styles.nemoBubble]}><Text style={[styles.text, user && styles.userText]}>{text}</Text></View></View>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'flex-end', marginVertical: 6, paddingRight: 28 }, userRow: { justifyContent: 'flex-end', paddingRight: 0, paddingLeft: 40 }, mini: { width: 27, height: 27, backgroundColor: colors.primarySoft, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 7 }, bubble: { padding: 13, borderRadius: 17, maxWidth: '100%' }, nemoBubble: { backgroundColor: colors.white, borderBottomLeftRadius: 5, borderWidth: 1, borderColor: colors.border }, userBubble: { backgroundColor: colors.primary, borderBottomRightRadius: 5 }, text: { color: colors.text, fontSize: 13, lineHeight: 20 }, userText: { color: colors.white } });
