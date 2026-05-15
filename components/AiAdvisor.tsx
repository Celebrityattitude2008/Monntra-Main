import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { chatWithAI } from '@/lib/gemini';
import { useAuth } from '@/context/AuthContext';
import { Transaction } from '@/context/TransactionContext';
import { colors } from '@/constants/colors';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

interface AiAdvisorProps {
  budget: number;
  spent: number;
  transactions: Transaction[];
}

const QUICK_PROMPTS = ['How am I doing?', 'Save on food?', 'Best data tips?', 'Am I overspending?'];

export function AiAdvisor({ budget, spent, transactions }: AiAdvisorProps) {
  const { profile } = useAuth();
  const firstName = profile?.name?.split(' ')[0] || 'there';
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'ai',
      text: `Hi ${firstName}! I'm your Montra AI assistant. Ask me anything about your budget or saving strategies!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

  async function handleSend(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: msg };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    try {
      const reply = await chatWithAI({
        message: msg,
        name: profile?.name || 'Student',
        budget,
        spent,
        transactions,
      });
      setMessages((m) => [...m, { id: (Date.now() + 1).toString(), role: 'ai', text: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { id: (Date.now() + 1).toString(), role: 'ai', text: "Sorry, I couldn't connect. Check your internet and try again." },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        style={styles.messageList}
        contentContainerStyle={styles.messageContent}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.aiBubble]}>
            {item.role === 'ai' && (
              <View style={styles.aiAvatar}>
                <Ionicons name="sparkles" size={12} color={colors.background} />
              </View>
            )}
            <Text style={[styles.bubbleText, item.role === 'user' && styles.userBubbleText]}>
              {item.text}
            </Text>
          </View>
        )}
        ListFooterComponent={
          loading ? (
            <View style={[styles.bubble, styles.aiBubble]}>
              <View style={styles.aiAvatar}>
                <Ionicons name="sparkles" size={12} color={colors.background} />
              </View>
              <ActivityIndicator size="small" color={colors.foregroundMuted} />
            </View>
          ) : null
        }
      />

      <View style={styles.quickRow}>
        {QUICK_PROMPTS.map((q) => (
          <TouchableOpacity key={q} style={styles.quickChip} onPress={() => handleSend(q)}>
            <Text style={styles.quickChipText}>{q}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ask about your budget…"
          placeholderTextColor={colors.foregroundSubtle}
          value={input}
          onChangeText={setInput}
          editable={!loading}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
          onPress={() => handleSend()}
          disabled={!input.trim() || loading}
        >
          <Ionicons name="arrow-up" size={18} color={colors.background} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 300,
    maxHeight: 420,
  },
  messageList: {
    flex: 1,
  },
  messageContent: {
    padding: 12,
    gap: 8,
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    maxWidth: '85%',
    marginBottom: 4,
  },
  aiBubble: {
    alignSelf: 'flex-start',
  },
  userBubble: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
    backgroundColor: colors.primary,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  aiAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  bubbleText: {
    color: colors.foreground,
    fontSize: 14,
    lineHeight: 20,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    overflow: 'hidden',
  },
  userBubbleText: {
    backgroundColor: 'transparent',
    color: colors.background,
    fontWeight: '500',
    borderRadius: 0,
    padding: 0,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  quickChipText: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: colors.foreground,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
});
