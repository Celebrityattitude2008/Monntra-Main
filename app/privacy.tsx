import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import { doc, deleteDoc, collection, getDocs } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from './_layout';
import { colors } from '@/constants/colors';

const PRIVACY_INFO = [
  { icon: 'lock-closed-outline' as const, label: 'Data encrypted', desc: 'All your data is stored securely on Firebase.' },
  { icon: 'person-outline' as const, label: 'Private by default', desc: 'Only you can see your transactions and budget.' },
  { icon: 'close-circle-outline' as const, label: 'No data sharing', desc: 'We never sell or share your personal data.' },
  { icon: 'trash-outline' as const, label: 'You own your data', desc: 'Delete your account anytime to remove all data.' },
];

export default function Privacy() {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePw, setDeletePw] = useState('');
  const [deleting, setDeleting] = useState(false);

  async function handleChangePassword() {
    if (newPw.length < 6) { showToast('New password must be at least 6 characters'); return; }
    if (newPw !== confirmPw) { showToast('Passwords do not match'); return; }
    if (!currentPw) { showToast('Enter your current password'); return; }
    setChangingPw(true);
    try {
      const cred = EmailAuthProvider.credential(user!.email!, currentPw);
      await reauthenticateWithCredential(user!, cred);
      await updatePassword(user!, newPw);
      showToast('Password updated successfully');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (err: any) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        showToast('Current password is incorrect');
      } else {
        showToast('Failed to update password. Try again.');
      }
    } finally {
      setChangingPw(false);
    }
  }

  async function handleDeleteAccount() {
    if (!deletePw) { showToast('Enter your password to confirm'); return; }
    setDeleting(true);
    try {
      const cred = EmailAuthProvider.credential(user!.email!, deletePw);
      await reauthenticateWithCredential(user!, cred);
      const txSnap = await getDocs(collection(db, 'users', user!.uid, 'transactions'));
      for (const d of txSnap.docs) await deleteDoc(d.ref);
      await deleteDoc(doc(db, 'users', user!.uid));
      await deleteUser(user!);
      router.replace('/onboarding');
    } catch (err: any) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        showToast('Incorrect password');
      } else {
        showToast('Failed to delete account. Try again.');
      }
    } finally {
      setDeleting(false);
    }
  }

  function confirmDelete() {
    if (Platform.OS === 'web') {
      setShowDelete(true);
      return;
    }
    Alert.alert(
      'Delete Account',
      'This will permanently delete all your data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue', style: 'destructive', onPress: () => setShowDelete(true) },
      ]
    );
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change Password</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Current password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={colors.foregroundSubtle}
              value={currentPw}
              onChangeText={setCurrentPw}
              secureTextEntry
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>New password</Text>
            <TextInput
              style={styles.input}
              placeholder="Min. 6 characters"
              placeholderTextColor={colors.foregroundSubtle}
              value={newPw}
              onChangeText={setNewPw}
              secureTextEntry
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Confirm new password</Text>
            <TextInput
              style={styles.input}
              placeholder="Repeat new password"
              placeholderTextColor={colors.foregroundSubtle}
              value={confirmPw}
              onChangeText={setConfirmPw}
              secureTextEntry
            />
          </View>
          <TouchableOpacity
            style={[styles.primaryBtn, changingPw && styles.btnDisabled]}
            onPress={handleChangePassword}
            disabled={changingPw}
          >
            {changingPw ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text style={styles.primaryBtnText}>Update Password</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy Info</Text>
          {PRIVACY_INFO.map((item) => (
            <View key={item.label} style={styles.privacyItem}>
              <View style={styles.privacyIconWrap}>
                <Ionicons name={item.icon} size={18} color={colors.primary} />
              </View>
              <View style={styles.privacyText}>
                <Text style={styles.privacyLabel}>{item.label}</Text>
                <Text style={styles.privacyDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.section, styles.dangerSection]}>
          <Text style={[styles.sectionTitle, { color: colors.danger }]}>Danger Zone</Text>
          <Text style={styles.hint}>
            Deleting your account permanently removes all your data. This cannot be undone.
          </Text>
          {!showDelete ? (
            <TouchableOpacity style={styles.dangerBtn} onPress={confirmDelete}>
              <Text style={styles.dangerBtnText}>Delete my account</Text>
            </TouchableOpacity>
          ) : (
            <View>
              <View style={styles.field}>
                <Text style={styles.label}>Confirm with your password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={colors.foregroundSubtle}
                  value={deletePw}
                  onChangeText={setDeletePw}
                  secureTextEntry
                />
              </View>
              <View style={styles.deleteActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowDelete(false)}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.dangerBtn, { flex: 1 }, deleting && styles.btnDisabled]}
                  onPress={handleDeleteAccount}
                  disabled={deleting}
                >
                  {deleting ? (
                    <ActivityIndicator color={colors.foreground} />
                  ) : (
                    <Text style={styles.dangerBtnText}>Confirm Delete</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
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
  dangerSection: {
    borderColor: 'rgba(255,75,75,0.3)',
    backgroundColor: 'rgba(255,75,75,0.04)',
  },
  sectionTitle: {
    color: colors.foreground,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    marginBottom: 16,
  },
  field: { marginBottom: 12 },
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
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: colors.radius,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.5 },
  primaryBtnText: {
    color: colors.background,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  privacyItem: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  privacyIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  privacyText: { flex: 1 },
  privacyLabel: {
    color: colors.foreground,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  privacyDesc: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
  hint: {
    color: colors.foregroundMuted,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginBottom: 16,
    lineHeight: 18,
  },
  dangerBtn: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: colors.radius,
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerBtnText: {
    color: colors.danger,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  deleteActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: colors.radius,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: colors.foreground,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
