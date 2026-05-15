import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { colors } from '@/constants/colors';

const CATEGORIES: { key: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'Food', icon: 'fast-food-outline' },
  { key: 'Transport', icon: 'bus-outline' },
  { key: 'Data', icon: 'wifi-outline' },
  { key: 'School', icon: 'book-outline' },
  { key: 'Misc', icon: 'grid-outline' },
];

export default function BudgetTab() {
  const { profile } = useAuth();
  const { transactions } = useTransactions();
  const insets = useSafeAreaInsets();

  const budget = profile?.budget || 0;
  const limit = budget > 0 ? Math.round(budget / CATEGORIES.length) : 10000;
  const totalSpent = transactions.reduce((s, tx) => s + (tx.amount || 0), 0);
  const spentPct = budget > 0 ? Math.min(Math.round((totalSpent / budget) * 100), 100) : 0;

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
      <Text style={styles.pageTitle}>Budget</Text>

      <View style={styles.overviewCard}>
        <View style={styles.overviewRow}>
          <View>
            <Text style={styles.overviewLabel}>Monthly Budget</Text>
            <Text style={styles.overviewAmount}>₦{budget.toLocaleString()}</Text>
          </View>
          <View style={styles.overviewRight}>
            <Text style={styles.overviewLabel}>Used</Text>
            <Text
              style={[
                styles.overviewPct,
                spentPct >= 80
                  ? { color: colors.danger }
                  : spentPct >= 55
                  ? { color: colors.warning }
                  : { color: colors.primary },
              ]}
            >
              {spentPct}%
            </Text>
          </View>
        </View>
        <View style={styles.mainBar}>
          <View
            style={[
              styles.mainBarFill,
              {
                width: `${spentPct}%` as any,
                backgroundColor:
                  spentPct >= 80
                    ? colors.danger
                    : spentPct >= 55
                    ? colors.warning
                    : colors.primary,
              },
            ]}
          />
        </View>
        <View style={styles.overviewStats}>
          <Text style={styles.overviewStat}>
            Spent: <Text style={{ color: colors.foreground, fontFamily: 'Inter_700Bold' }}>₦{totalSpent.toLocaleString()}</Text>
          </Text>
          <Text style={styles.overviewStat}>
            Left: <Text style={{ color: colors.primary, fontFamily: 'Inter_700Bold' }}>₦{Math.max(budget - totalSpent, 0).toLocaleString()}</Text>
          </Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Spending targets</Text>
          <Ionicons name="trophy-outline" size={18} color={colors.foregroundMuted} />
        </View>

        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="trophy-outline" size={32} color={colors.foregroundSubtle} />
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubText}>Add transactions to see your budget breakdown</Text>
          </View>
        ) : (
          <View style={styles.budgetList}>
            {CATEGORIES.map(({ key, icon }) => {
              const spent = transactions
                .filter((tx) => tx.category === key)
                .reduce((s, tx) => s + tx.amount, 0);
              const pct = limit > 0 ? Math.min(Math.round((spent / limit) * 100), 100) : 0;
              const left = Math.max(limit - spent, 0);
              const barColor = pct >= 80 ? colors.danger : pct >= 55 ? colors.warning : colors.primary;

              return (
                <View key={key} style={styles.budgetRow}>
                  <View style={styles.budgetMeta}>
                    <View style={styles.budgetIconWrap}>
                      <Ionicons name={icon} size={18} color={colors.primary} />
                    </View>
                    <View style={styles.budgetTextWrap}>
                      <Text style={styles.budgetCat}>{key}</Text>
                      <Text style={styles.budgetLeft}>₦{left.toLocaleString()} left</Text>
                    </View>
                    <Text style={[styles.budgetPct, { color: barColor }]}>{pct}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: barColor }]} />
                  </View>
                  <Text style={styles.budgetFooter}>
                    ₦{spent.toLocaleString()} of ₦{limit.toLocaleString()}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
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
  overviewCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  overviewLabel: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
  },
  overviewAmount: {
    color: colors.foreground,
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
  },
  overviewRight: { alignItems: 'flex-end' },
  overviewPct: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
  },
  mainBar: {
    height: 8,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  mainBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overviewStat: {
    color: colors.foregroundMuted,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    color: colors.foreground,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    color: colors.foregroundMuted,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  emptySubText: {
    color: colors.foregroundSubtle,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  budgetList: { gap: 20 },
  budgetRow: {},
  budgetMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  budgetIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetTextWrap: { flex: 1 },
  budgetCat: {
    color: colors.foreground,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  budgetLeft: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
  },
  budgetPct: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  budgetFooter: {
    color: colors.foregroundSubtle,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textAlign: 'right',
  },
});
