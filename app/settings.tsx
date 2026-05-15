import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { UNIVERSITIES } from '@/lib/universities';
import { useToast } from './_layout';
import { colors } from '@/constants/colors';

export default function Settings() {
  const { profile, updateProfile } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [uni, setUni] = useState('');
  const [uniQ, setUniQ] = useState('');
  const [budget, setBudget] = useState('');
  const [sugs, setSugs] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setUni(profile.university || '');
      setUniQ(profile.university || '');
      setBudget(String(profile.budget || ''));
    }
  }, [profile]);

  function handleUniInput(q: string) {
    setUniQ(q);
    setUni('');
    setSugs(
      q.length < 2
        ? []
        : UNIVERSITIES.filter((u) => u.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
    );
  }

  async function handleSave() {
    if (!name.trim()) { showToast('Enter your name'); return; }
    if (Number(budget) < 1000) { showToast('Budget must be at least ₦1,000'); return; }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        university: uni || uniQ,
        budget: Number(budget),
      });
      showToast('Settings saved');
      router.back();
    } catch {
      showToast('Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.foregroundSubtle}
            />
          </View>

          <View style={[styles.field, { zIndex: 10 }]}>
            <Text style={styles.label}>University</Text>
            <TextInput
              style={styles.input}
              value={uniQ}
              onChangeText={handleUniInput}
              placeholder="Search university…"
              placeholderTextColor={colors.foregroundSubtle}
              autoCapitalize="words"
            />
            {sugs.length > 0 && (
              <View style={styles.dropdown}>
                {sugs.map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={styles.dropdownItem}
                    onPress={() => { setUni(u); setUniQ(u); setSugs([]); }}
                  >
                    <Text style={styles.dropdownText} numberOfLines={1}>{u}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Monthly budget (₦)</Text>
            <TextInput
              style={styles.input}
              value={budget}
              onChangeText={setBudget}
              placeholder="e.g. 50000"
              placeholderTextColor={colors.foregroundSubtle}
              keyboardType="numeric"
            />
          </View>
          <Text style={styles.hint}>Your budget is split equally across all spending categories.</Text>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text style={styles.saveBtnText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingVertical: 20 },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    color: colors.foreground,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    marginBottom: 16,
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
  hint: {
    color: colors.foregroundSubtle,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
  },
  dropdown: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
    overflow: 'hidden',
    zIndex: 999,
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
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: colors.radius,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: {
    color: colors.background,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
});
