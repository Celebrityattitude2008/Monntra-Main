import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { useToast } from '../_layout';
import { AddModal } from '@/components/AddModal';
import { AiAdvisor } from '@/components/AiAdvisor';
import { getBudgetAdvice } from '@/lib/gemini';
import { colors } from '@/constants/colors';

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Food: 'fast-food-outline',
  Transport: 'bus-outline',
  Data: 'wifi-outline',
  School: 'book-outline',
  Misc: 'grid-outline',
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

interface Tip { tip: string; emoji: string; }

export default function HomeTab() {
  const { profile } = useAuth();
  const { transactions, addTransaction } = useTransactions();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();

  const budget = profile?.budget || 0;
  const spent = transactions.reduce((s, tx) => s + (tx.amount || 0), 0);
  const balance = Math.max(budget - spent, 0);
  const firstName = profile?.name?.split(' ')[0] || 'Student';

  const [showModal, setShowModal] = useState(false);
  const [tips, setTips] = useState<Tip[] | null>(null);
  const [tipsLoading, setTipsLoading] = useState(false);
  const [showAI, setShowAI] = useState(false);

  const cats = transactions.reduce<Record<string, number>>((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  async function loadTips() {
    if (tipsLoading) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTipsLoading(true);
    try {
      const result = await getBudgetAdvice({
        name: profile?.name || 'Student',
        budget,
        spent,
        transactions,
      });
      setTips(result);
    } catch {
      showToast('Could not load tips right now');
    } finally {
      setTipsLoading(false);
    }
  }

  async function handleAddTransaction(data: { title: string; amount: number; category: string }) {
    try {
      await addTransaction(data);
      showToast('Expense saved');
    } catch {
      showToast('Failed to save. Try again.');
    }
  }

  return (
    <>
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
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.name}>{firstName}</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
            <Ionicons name="add" size={24} color={colors.background} />
          </TouchableOpacity>
        </View>

        <View style={styles.balanceCard}>
          <View style={styles.balanceTop}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <View style={styles.monthBadge}>
              <Text style={styles.monthBadgeText}>This Month</Text>
            </View>
          </View>
          <Text style={styles.balanceAmount}>₦{balance.toLocaleString()}</Text>
          <View style={styles.balanceSplit}>
            <View style={styles.balanceStat}>
              <View style={[styles.statDot, { backgroundColor: colors.danger }]} />
              <View>
                <Text style={styles.statLabel}>Spent</Text>
                <Text style={[styles.statValue, { color: colors.danger }]}>
                  ₦{spent.toLocaleString()}
                </Text>
              </View>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.balanceStat}>
              <View style={[styles.statDot, { backgroundColor: colors.primary }]} />
              <View>
                <Text style={styles.statLabel}>Remaining</Text>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  ₦{balance.toLocaleString()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <View style={styles.aiIconWrap}>
              <Ionicons name="sparkles" size={18} color={colors.background} />
            </View>
            <View style={styles.aiInfo}>
              <Text style={styles.aiTitle}>Montra AI</Text>
              <Text style={styles.aiSub}>Powered by Gemini</Text>
            </View>
            <View style={styles.aiActions}>
              <TouchableOpacity
                style={styles.chip}
                onPress={() => setShowAI((s) => !s)}
              >
                <Ionicons name={showAI ? 'close' : 'chatbubble-outline'} size={14} color={colors.primary} />
                <Text style={styles.chipText}>{showAI ? 'Close' : 'Ask AI'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.chip}
                onPress={loadTips}
                disabled={tipsLoading}
              >
                {tipsLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    <Ionicons name="bulb-outline" size={14} color={colors.primary} />
                    <Text style={styles.chipText}>Tips</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {tips && !tipsLoading && (
            <View style={styles.tipsList}>
              {tips.map((t, i) => (
                <View key={i} style={styles.tipRow}>
                  <Text style={styles.tipEmoji}>{t.emoji}</Text>
                  <Text style={styles.tipText}>{t.tip}</Text>
                </View>
              ))}
            </View>
          )}

          {showAI && (
            <View style={styles.aiAdvisorWrap}>
              <AiAdvisor budget={budget} spent={spent} transactions={transactions} />
            </View>
          )}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Spending breakdown</Text>
            <Ionicons name="bar-chart-outline" size={18} color={colors.foregroundMuted} />
          </View>
          {Object.keys(cats).length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={32} color={colors.foregroundSubtle} />
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubText}>Add your first expense!</Text>
            </View>
          ) : (
            <View style={styles.breakdownList}>
              {Object.entries(cats)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, amt]) => (
                  <View key={cat} style={styles.breakdownItem}>
                    <View style={styles.catInfo}>
                      <View style={styles.catIconWrap}>
                        <Ionicons
                          name={CATEGORY_ICONS[cat] || 'grid-outline'}
                          size={16}
                          color={colors.primary}
                        />
                      </View>
                      <Text style={styles.catName}>{cat}</Text>
                    </View>
                    <Text style={styles.catAmt}>₦{amt.toLocaleString()}</Text>
                  </View>
                ))}
            </View>
          )}
        </View>

        {transactions.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent</Text>
              <Ionicons name="time-outline" size={18} color={colors.foregroundMuted} />
            </View>
            <View>
              {transactions.slice(0, 5).map((tx) => (
                <View key={tx.id} style={styles.txRow}>
                  <View style={styles.txIconWrap}>
                    <Ionicons
                      name={CATEGORY_ICONS[tx.category] || 'grid-outline'}
                      size={18}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.txInfo}>
                    <Text style={styles.txTitle} numberOfLines={1}>{tx.title}</Text>
                    <Text style={styles.txMeta}>{tx.category} · {tx.date}</Text>
                  </View>
                  <Text style={styles.txAmount}>-₦{tx.amount?.toLocaleString()}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <AddModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleAddTransaction}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    color: colors.foregroundMuted,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  name: {
    color: colors.foreground,
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    marginTop: 2,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  balanceLabel: {
    color: colors.foregroundMuted,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  monthBadge: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  monthBadgeText: {
    color: colors.foregroundMuted,
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  balanceAmount: {
    color: colors.foreground,
    fontSize: 36,
    fontFamily: 'Inter_700Bold',
    marginBottom: 20,
  },
  balanceSplit: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statLabel: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  statValue: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
    marginHorizontal: 16,
  },
  aiCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiInfo: { flex: 1 },
  aiTitle: {
    color: colors.foreground,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  aiSub: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  aiActions: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surfaceElevated,
  },
  chipText: {
    color: colors.primary,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  tipsList: {
    marginTop: 16,
    gap: 10,
  },
  tipRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  tipEmoji: { fontSize: 16 },
  tipText: {
    flex: 1,
    color: colors.foregroundMuted,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  aiAdvisorWrap: { marginTop: 16 },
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
    marginBottom: 16,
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
  },
  breakdownList: { gap: 12 },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    color: colors.foreground,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  catAmt: {
    color: colors.foreground,
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  txIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: { flex: 1 },
  txTitle: {
    color: colors.foreground,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  txMeta: {
    color: colors.foregroundMuted,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  txAmount: {
    color: colors.danger,
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
});
