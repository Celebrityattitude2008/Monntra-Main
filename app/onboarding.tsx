import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';

const { width } = Dimensions.get('window');

const STEPS = [
  {
    icon: 'wallet-outline' as const,
    title: 'Track every naira\nwithout the stress',
    copy: 'Log food, transport, data and school costs in seconds. Know exactly where your money goes.',
  },
  {
    icon: 'bar-chart-outline' as const,
    title: 'Set budgets that\nactually work',
    copy: 'Build category goals and get colour signals before you overspend. Made for irregular student income.',
  },
  {
    icon: 'school-outline' as const,
    title: 'Save smarter,\nstudy better',
    copy: 'Spend less time worrying about money and more time studying with a wallet built for campus life.',
  },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const s = STEPS[step];

  function next() {
    if (step < STEPS.length - 1) setStep((v) => v + 1);
    else router.replace('/login');
  }

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0),
          paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 20),
        },
      ]}
    >
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoText}>M</Text>
          </View>
          <Text style={styles.brandName}>Montra</Text>
        </View>
        <TouchableOpacity onPress={() => router.replace('/login')} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name={s.icon} size={48} color={colors.primary} />
        </View>
        <Text style={styles.stepBadge}>Step {step + 1} of {STEPS.length}</Text>
        <Text style={styles.title}>{s.title}</Text>
        <Text style={styles.copy}>{s.copy}</Text>

        <View style={styles.dots}>
          {STEPS.map((_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.replace('/login')}>
          <Text style={styles.secondaryBtnText}>Sign in</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryBtn} onPress={next}>
          <Text style={styles.primaryBtnText}>
            {step < STEPS.length - 1 ? 'Next' : 'Get Started'}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={colors.background} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: colors.background,
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  brandName: {
    color: colors.foreground,
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  skipBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  skipText: {
    color: colors.foregroundMuted,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: 32,
    marginVertical: 24,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepBadge: {
    color: colors.primary,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  title: {
    color: colors.foreground,
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 16,
  },
  copy: {
    color: colors.foregroundMuted,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.foreground,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  primaryBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: colors.radius,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: colors.background,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
});
