import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { Link, router } from 'expo-router';
import Screen from '../../../components/common/Screen';
import Card from '../../../components/common/Card';
import PrimaryButton from '../../../components/common/PrimaryButton';
import NemoMascot from '../../chat/components/NemoMascot';
import { colors } from '../../../theme/colors';

export default function WelcomeScreen() {
  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.brandRow}><View style={styles.brandMark}><Text style={styles.brandLeaf}>n</Text></View><Text style={styles.brand}>nemo</Text><Text style={styles.brandTag}>YOUR MONEY COMPANION</Text></View>
      <View style={styles.hero}>
        <NemoMascot mood="happy" size="large" />
        <Text style={styles.title}>A little more{ '\n' }confidence with{ '\n' }your money.</Text>
        <Text style={styles.subtitle}>Build healthy money habits with a friendly companion that helps you understand, plan and move forward at your own pace.</Text>
      </View>
      <Card style={styles.promise}>
        <View style={styles.promiseRow}><Text style={styles.promiseIcon}>✦</Text><View style={styles.promiseCopy}><Text style={styles.promiseTitle}>Your picture, made clear</Text><Text style={styles.promiseDetail}>See the income and expenses you choose to record.</Text></View></View>
        <View style={styles.promiseRow}><Text style={styles.promiseIcon}>♡</Text><View style={styles.promiseCopy}><Text style={styles.promiseTitle}>Small steps that add up</Text><Text style={styles.promiseDetail}>Create budgets and goals that feel achievable.</Text></View></View>
        <View style={styles.promiseRow}><Text style={styles.promiseIcon}>☼</Text><View style={styles.promiseCopy}><Text style={styles.promiseTitle}>A companion, not a lecture</Text><Text style={styles.promiseDetail}>Ask Nemo questions in simple, friendly language.</Text></View></View>
      </Card>
      <PrimaryButton title="Create my account" onPress={() => router.push('/signup')} style={{ marginTop: 22 }}/>
      <View style={styles.signin}><Text style={styles.signinText}>Already have an account? </Text><Link href="/login" style={styles.link}>Sign in</Link></View>
      <Text style={styles.footnote}>Your information stays under your control. Nemo does not connect to your bank automatically.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 16, paddingBottom: 24 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 29, height: 29, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  brandLeaf: { color: colors.white, fontSize: 20, fontWeight: '900' },
  brand: { color: colors.text, fontSize: 19, fontWeight: '900', letterSpacing: -0.5 },
  brandTag: { color: colors.textTertiary, fontSize: 8, fontWeight: '900', letterSpacing: 1, marginLeft: 'auto' },
  hero: { alignItems: 'center', paddingTop: 42, paddingBottom: 24 },
  title: { color: colors.text, fontSize: 34, lineHeight: 39, letterSpacing: -1, fontWeight: '900', textAlign: 'center', marginTop: 22 },
  subtitle: { color: colors.textSecondary, textAlign: 'center', fontSize: 14, lineHeight: 22, marginTop: 12, maxWidth: 320 },
  promise: { paddingVertical: 17, gap: 16 },
  promiseRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  promiseIcon: { color: colors.primary, fontSize: 21, width: 27, textAlign: 'center' },
  promiseCopy: { flex: 1 },
  promiseTitle: { color: colors.text, fontSize: 13, fontWeight: '900' },
  promiseDetail: { color: colors.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 3 },
  signin: { flexDirection: 'row', justifyContent: 'center', marginTop: 17 },
  signinText: { color: colors.textSecondary, fontSize: 12 },
  link: { color: colors.primary, fontWeight: '900', fontSize: 12 },
  footnote: { color: colors.textTertiary, textAlign: 'center', fontSize: 9, lineHeight: 14, marginTop: 20, paddingHorizontal: 12 },
});
