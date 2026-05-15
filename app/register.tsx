import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  FlatList,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '@/lib/firebase';
import { UNIVERSITIES } from '@/lib/universities';
import { useToast } from './_layout';
import { colors } from '@/constants/colors';

function friendlyError(code: string): string {
  const m: Record<string, string> = {
    'auth/email-already-in-use': 'An account with this email already exists',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/invalid-email': 'Enter a valid email address',
    'auth/network-request-failed': 'Network error. Check your connection',
  };
  return m[code] || 'Something went wrong. Please try again';
}

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [uni, setUni] = useState('');
  const [uniQuery, setUniQuery] = useState('');
  const [password, setPassword] = useState('');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const router = useRouter();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();

  function handleUniInput(q: string) {
    setUniQuery(q);
    setUni('');
    if (q.trim().length < 2) { setSuggestions([]); return; }
    setSuggestions(UNIVERSITIES.filter((u) => u.toLowerCase().includes(q.toLowerCase())).slice(0, 6));
  }

  function selectUni(u: string) {
    setUni(u);
    setUniQuery(u);
    setSuggestions([]);
  }

  async function handleSubmit() {
    if (!name.trim()) { showToast('Enter your full name'); return; }
    if (!email.includes('@')) { showToast('Enter a valid email'); return; }
    if (!uni) { showToast('Select your university from the list'); return; }
    if (password.length < 6) { showToast('Password must be at least 6 characters'); return; }
    if (Number(budget) < 1000) { showToast('Budget must be at least ₦1,000'); return; }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        name: name.trim(),
        email,
        university: uni,
        budget: Number(budget),
        createdAt: new Date().toISOString(),
        photoURL: '',
        notificationsEnabled: true,
        theme: 'dark',
      });
      showToast('Welcome to Montra!');
      router.replace('/(tabs)');
    } catch (err: any) {
      showToast(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0),
          paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0),
        },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={colors.foreground} />
        </TouchableOpacity>

        <View style={styles.headerSection}>
          <View style={styles.badgeWrap}>
            <Text style={styles.badge}>New account</Text>
          </View>
          <Text style={styles.title}>Create your student wallet</Text>
          <Text style={styles.subtitle}>Free forever. Set up in under 30 seconds.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={styles.input}
              placeholder="Amina Yusuf"
              placeholderTextColor={colors.foregroundSubtle}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="amina@university.edu.ng"
              placeholderTextColor={colors.foregroundSubtle}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={[styles.field, { zIndex: 10 }]}>
            <Text style={styles.label}>University</Text>
            <TextInput
              style={styles.input}
              placeholder="Search your university…"
              placeholderTextColor={colors.foregroundSubtle}
              value={uniQuery}
              onChangeText={handleUniInput}
              autoCapitalize="words"
            />
            {suggestions.length > 0 && (
              <View style={styles.dropdown}>
                {suggestions.map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={styles.dropdownItem}
                    onPress={() => selectUni(u)}
                  >
                    <Text style={styles.dropdownText} numberOfLines={1}>{u}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Min. 6 characters"
                placeholderTextColor={colors.foregroundSubtle}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPw(!showPw)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.foregroundMuted} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Monthly budget (₦)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 50000"
              placeholderTextColor={colors.foregroundSubtle}
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text style={styles.primaryBtnText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  headerSection: { marginBottom: 24 },
  badgeWrap: { marginBottom: 12 },
  badge: {
    color: colors.primary,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: colors.foreground,
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.foregroundMuted,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  field: { marginBottom: 16 },
  label: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: colors.radius,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.foreground,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyeBtn: {
    padding: 14,
    backgroundColor: colors.surfaceElevated,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceElevated,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 999,
    marginTop: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownText: {
    color: colors.foreground,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: colors.radius,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.5 },
  primaryBtnText: {
    color: colors.background,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
});
