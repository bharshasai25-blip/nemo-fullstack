import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import Screen from '../../../components/common/Screen';
import ChatBubble from '../components/ChatBubble';
import PromptSuggestion from '../components/PromptSuggestion';
import NemoMascot from '../components/NemoMascot';
import { api } from '../../../services/api';
import { colors } from '../../../theme/colors';

type Message = { id: string; from: 'nemo' | 'user'; text: string };
const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  from: 'nemo',
  text: "Hi! I'm Nemo, your money companion. Ask me about the financial information you've recorded, or let's make a plan together. 🌱",
};
const suggestions = ['How much did I spend this month?', 'Help me plan a budget', 'Explain my remaining balance'];

export default function NemoChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const scroll = useRef<ScrollView>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadHistory() {
      try {
        const history = await api.chatHistory();
        if (!isMounted) return;

        if (history.messages.length > 0) {
          setMessages(history.messages.map(message => ({
            id: message.id,
            from: message.role === 'assistant' ? 'nemo' : 'user',
            text: message.content,
          })));
        } else {
          setMessages([WELCOME_MESSAGE]);
        }
      } catch (error) {
        if (isMounted) {
          setMessages([WELCOME_MESSAGE]);
          Alert.alert(
            'Chat history unavailable',
            error instanceof Error ? error.message : 'Could not load your previous messages. Please try again.',
          );
        }
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    }

    void loadHistory();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }));
    return () => cancelAnimationFrame(frame);
  }, [messages, busy, loadingHistory]);

  async function send(text = input) {
    const prompt = text.trim();
    if (!prompt || busy || loadingHistory) return;

    setInput('');
    setMessages(prev => [...prev, { id: `${Date.now()}-u`, from: 'user', text: prompt }]);
    setBusy(true);
    try {
      const response = await api.chat(prompt);
      setMessages(prev => [...prev, { id: `${Date.now()}-n`, from: 'nemo', text: response.reply }]);
    } catch (error) {
      Alert.alert('Nemo is unavailable', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const showSuggestions = !loadingHistory && messages.length === 1 && messages[0]?.id === 'welcome';

  return (
    <Screen style={styles.screen}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={8}>
        <View style={styles.header}>
          <NemoMascot mood={busy ? 'thinking' : 'listening'} size="small" />
          <View style={styles.headerText}><Text style={styles.title}>Ask Nemo</Text><Text style={styles.subtitle}>Your friendly money companion</Text></View>
          <View style={styles.online}><View style={styles.dot} /><Text style={styles.onlineText}>Ready</Text></View>
        </View>
        <ScrollView ref={scroll} style={styles.messages} contentContainerStyle={styles.messageContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator onContentSizeChange={() => requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }))}>
          {loadingHistory ? (
            <View style={styles.loadingHistory}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.thinkingText}>Loading your conversation…</Text>
            </View>
          ) : messages.map(message => <ChatBubble key={message.id} text={message.text} from={message.from} />)}
          {busy && <View style={styles.thinking}><ActivityIndicator size="small" color={colors.primary} /><Text style={styles.thinkingText}>Nemo is thinking…</Text></View>}
          {showSuggestions && <View style={styles.suggestions}><Text style={styles.suggestTitle}>TRY ASKING</Text>{suggestions.map(item => <PromptSuggestion key={item} label={item} onPress={() => send(item)} />)}</View>}
        </ScrollView>
        <View style={styles.composer}>
          <TextInput value={input} onChangeText={setInput} placeholder="Ask Nemo about your money…" placeholderTextColor={colors.textTertiary} style={styles.input} multiline maxLength={2000} editable={!loadingHistory} />
          <Pressable accessibilityRole="button" onPress={() => send()} disabled={!input.trim() || busy || loadingHistory} style={[styles.send, (!input.trim() || busy || loadingHistory) && styles.sendDisabled]}>
            {busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.sendText}>↑</Text>}
          </Pressable>
        </View>
        <Text style={styles.disclaimer}>Nemo's answers use the information available in your account. Check important financial decisions carefully.</Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, minHeight: 0, paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 },
  fill: { flex: 1, minHeight: 0 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background },
  headerText: { flex: 1 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  subtitle: { color: colors.textSecondary, fontSize: 11, marginTop: 3 },
  online: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.successSoft, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 99 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success },
  onlineText: { color: colors.success, fontWeight: '800', fontSize: 10 },
  messages: { flex: 1, minHeight: 0, flexShrink: 1 },
  messageContent: { flexGrow: 1, padding: 16, paddingBottom: 24 },
  loadingHistory: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24 },
  thinking: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 },
  thinkingText: { color: colors.textSecondary, fontSize: 11 },
  suggestions: { marginTop: 22 },
  suggestTitle: { color: colors.textTertiary, fontWeight: '900', fontSize: 10, letterSpacing: 1, marginBottom: 9 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 8, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, maxHeight: 110, minHeight: 46, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 13 },
  send: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  sendDisabled: { opacity: 0.45 },
  sendText: { color: colors.white, fontSize: 24, fontWeight: '900', marginTop: -3 },
  disclaimer: { color: colors.textTertiary, backgroundColor: colors.background, textAlign: 'center', fontSize: 9, lineHeight: 13, paddingHorizontal: 22, paddingBottom: 5 },
});
