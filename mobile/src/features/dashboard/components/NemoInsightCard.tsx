import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import Card from '../../../components/common/Card';
import { colors } from '../../../theme/colors';
export default function NemoInsightCard({ name }: { name?: string | null }) {
  return <Card style={styles.card}><View style={styles.mascot}><Text style={{ fontSize: 25 }}>🌱</Text></View><View style={styles.copy}><Text style={styles.heading}>A little note from Nemo</Text><Text style={styles.message}>{name ? `You're making a start, ${name}. ` : ''}Add your transactions regularly and I'll help you spot patterns in your spending. Your insights will be based on your recorded information.</Text></View></Card>;
}
const styles = StyleSheet.create({ card: { flexDirection: 'row', backgroundColor: '#FFF6E7', borderColor: '#F3E8D3', gap: 12, marginTop: 18 }, mascot: { width: 48, height: 48, borderRadius: 17, backgroundColor: '#FFE9C7', alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1 }, heading: { color: '#6E5128', fontWeight: '900', fontSize: 14 }, message: { color: '#765F3C', fontSize: 12, lineHeight: 18, marginTop: 5 } });
