import React from 'react';
import { ScrollView, StyleSheet, View, ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

interface Props extends ViewProps { children: React.ReactNode; scroll?: boolean; contentStyle?: object }
export default function Screen({ children, scroll = false, contentStyle, style, ...props }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, contentStyle]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
        : <View style={[styles.content, style]} {...props}>{children}</View>}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28 } });
