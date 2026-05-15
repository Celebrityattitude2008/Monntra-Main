import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '../_layout';
import { colors } from '@/constants/colors';

export default function ProfileTab() {
  const { user, profile, updateProfile, signOut } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [uploading, setUploading] = useState(false);

  const name = profile?.name || user?.email?.split('@')[0] || 'Student';
  const email = profile?.email || user?.email || '';
  const uni = profile?.university || 'University';
  const photoURL = profile?.photoURL || '';
  const initial = name[0]?.toUpperCase() || 'S';

  async function handlePickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showToast('Photo access is required');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const uri = result.assets[0].uri;
    setUploading(true);
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const storageRef = ref(storage, `avatars/${user!.uid}`);
      await uploadBytes(storageRef, blob);
      const url = await getDownloadURL(storageRef);
      await updateProfile({ photoURL: url });
      showToast('Profile picture updated');
    } catch (err) {
      console.error(err);
      showToast('Upload failed. Check Firebase Storage rules.');
    } finally {
      setUploading(false);
    }
  }

  function handleLogout() {
    if (Platform.OS === 'web') {
      signOut();
      router.replace('/login');
      return;
    }
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/login');
        },
      },
    ]);
  }

  const MENU_ITEMS = [
    { icon: 'settings-outline' as const, label: 'Settings', onPress: () => router.push('/settings') },
    { icon: 'shield-outline' as const, label: 'Privacy & Security', onPress: () => router.push('/privacy') },
    { icon: 'log-out-outline' as const, label: 'Log out', onPress: handleLogout, danger: true },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16),
          paddingBottom: 24,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>Profile</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarWrap} onPress={handlePickPhoto} disabled={uploading}>
            {photoURL ? (
              <Image source={{ uri: photoURL }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatarInitial}>
                <Text style={styles.avatarInitialText}>{initial}</Text>
              </View>
            )}
            <View style={styles.avatarOverlay}>
              {uploading ? (
                <ActivityIndicator size="small" color={colors.foreground} />
              ) : (
                <Ionicons name="camera-outline" size={16} color={colors.foreground} />
              )}
            </View>
          </TouchableOpacity>

          <Text style={styles.profileName}>{name}</Text>
          <Text style={styles.profileEmail}>{email}</Text>
          <View style={styles.uniBadge}>
            <Ionicons name="school-outline" size={12} color={colors.primary} />
            <Text style={styles.uniBadgeText} numberOfLines={1}>{uni}</Text>
          </View>
        </View>
      </View>

      <View style={styles.menuCard}>
        {MENU_ITEMS.map((item, index) => (
          <TouchableOpacity
            key={item.label}
            style={[
              styles.menuRow,
              index < MENU_ITEMS.length - 1 && styles.menuRowBorder,
            ]}
            onPress={item.onPress}
          >
            <View style={[styles.menuIconWrap, item.danger && styles.menuIconDanger]}>
              <Ionicons
                name={item.icon}
                size={18}
                color={item.danger ? colors.danger : colors.foreground}
              />
            </View>
            <Text style={[styles.menuLabel, item.danger && styles.menuLabelDanger]}>
              {item.label}
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.foregroundSubtle} />
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.footer}>Montra v2.0 · Made for Nigerian students</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20 },
  pageTitle: {
    color: colors.foreground,
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    marginBottom: 20,
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarSection: { alignItems: 'center' },
  avatarWrap: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 16,
    position: 'relative',
  },
  avatarImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  avatarInitial: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialText: {
    color: colors.background,
    fontSize: 34,
    fontFamily: 'Inter_700Bold',
  },
  avatarOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 2,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    color: colors.foreground,
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  profileEmail: {
    color: colors.foregroundMuted,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginBottom: 12,
  },
  uniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: '90%',
  },
  uniBadgeText: {
    color: colors.foreground,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    flexShrink: 1,
  },
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingHorizontal: 4,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconDanger: {
    backgroundColor: 'rgba(255,75,75,0.12)',
  },
  menuLabel: {
    flex: 1,
    color: colors.foreground,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  menuLabelDanger: {
    color: colors.danger,
  },
  footer: {
    color: colors.foregroundSubtle,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});
