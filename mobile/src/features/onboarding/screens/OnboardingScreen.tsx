import React, { useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Screen from '../../../components/common/Screen';
import Card from '../../../components/common/Card';
import TextField from '../../../components/common/TextField';
import PrimaryButton from '../../../components/common/PrimaryButton';
import StepIndicator from '../components/StepIndicator';
import StatementPicker, { type PickedStatement } from '../../statements/components/StatementPicker';
import { api } from '../../../services/api';
import { colors } from '../../../theme/colors';

const steps = ['A little about you', 'Your monthly picture', 'Add your information'];
export default function OnboardingScreen() {
  const [step, setStep] = useState(0); const [name, setName] = useState(''); const [income, setIncome] = useState(''); const [currency, setCurrency] = useState('INR'); const [file, setFile] = useState<PickedStatement | null>(null); const [busy, setBusy] = useState(false);
  async function finish() {
    if (income.trim() && (!Number.isFinite(Number(income)) || Number(income) < 0)) return Alert.alert('Check monthly income', 'Enter a valid amount, or leave it blank.');
    if (!/^[A-Z]{3}$/.test(currency.toUpperCase())) return Alert.alert('Check currency', 'Enter a three-letter currency code, such as INR.');
    setBusy(true);
    try {
      await api.saveProfile({ display_name: name.trim() || 'Nemo member', monthly_income: Number(income || 0), currency: currency.toUpperCase(), onboarding_completed: true });
      if (file) {
        try {
          const uploaded = await api.uploadStatement(file.uri, file.name, file.mimeType);
          router.push(`/statements/review?statementId=${encodeURIComponent(uploaded.statement.id)}`);
        } catch (e) {
          Alert.alert('Profile saved; statement not processed', e instanceof Error ? e.message : 'Your profile is ready. You can continue without the statement.', [{ text: 'Continue', onPress: () => router.replace('/(tabs)') }]);
        }
      } else router.replace('/(tabs)');
    } catch (e) { Alert.alert('Could not finish setup', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <Screen scroll contentStyle={styles.content}><View style={styles.top}><Text style={styles.brand}>nemo 🌱</Text><Text style={styles.skip} onPress={finish}>Skip setup</Text></View><StepIndicator current={step} total={3}/>
    <Text style={styles.eyebrow}>LET'S MAKE THIS YOURS</Text><Text style={styles.title}>{steps[step]}</Text>
    {step === 0 ? <><Text style={styles.subtitle}>We’ll use your name to make your money companion feel a little more personal. You can change it later.</Text><Card><Text style={styles.emoji}>👋</Text><Text style={styles.cardTitle}>What should Nemo call you?</Text><TextField label="Your name" value={name} onChangeText={setName} placeholder="Enter your name" autoCapitalize="words"/></Card></> : null}
    {step === 1 ? <><Text style={styles.subtitle}>A starting estimate helps Nemo understand your monthly picture. You can leave it blank and add it later.</Text><Card><Text style={styles.cardTitle}>Your typical monthly income</Text><TextField label="Monthly income" value={income} onChangeText={setIncome} keyboardType="decimal-pad" placeholder="e.g. 45000"/><TextField label="Currency code" value={currency} onChangeText={v => setCurrency(v.toUpperCase().slice(0, 3))} autoCapitalize="characters" maxLength={3} placeholder="INR"/><Text style={styles.helper}>This is information you enter, not a bank-verified amount.</Text></Card></> : null}
    {step === 2 ? <><Text style={styles.subtitle}>You can begin manually or upload a bank statement in PDF or CSV format. Nemo will extract transactions for your review. Upload is optional.</Text><StatementPicker file={file} onPicked={setFile}/></> : null}
    <View style={styles.actions}>{step > 0 ? <PrimaryButton title="Back" variant="ghost" onPress={() => setStep(s => s - 1)} style={{ flex: 1 }}/> : null}<PrimaryButton title={step === 2 ? 'Finish setup' : 'Continue'} onPress={() => step === 2 ? finish() : setStep(s => s + 1)} loading={busy} style={{ flex: 2 }}/></View>
    <Text style={styles.privacy}>You control what you enter. Nemo does not connect to your bank automatically.</Text>
  </Screen>;
}
const styles = StyleSheet.create({ content: { paddingTop: 14 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }, brand: { color: colors.primary, fontWeight: '900', fontSize: 17, letterSpacing: 1 }, skip: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', padding: 8 }, eyebrow: { color: colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.1 }, title: { color: colors.text, fontSize: 29, fontWeight: '900', letterSpacing: -0.6, marginTop: 7 }, subtitle: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: 20 }, emoji: { fontSize: 32, marginBottom: 12 }, cardTitle: { color: colors.text, fontSize: 16, fontWeight: '900' }, helper: { color: colors.textTertiary, fontSize: 11, lineHeight: 17, marginTop: 10 }, actions: { flexDirection: 'row', gap: 10, marginTop: 22 }, privacy: { color: colors.textTertiary, fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 20, paddingHorizontal: 12 } });
