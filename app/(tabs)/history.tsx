import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTransactions } from '@/context/TransactionContext';
import { colors } from '@/constants/colors';

const FILTERS = ['All', 'Food', 'Transport', 'Data', 'School', 'Misc'];

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Food: 'fast-food-outline',
  Transport: 'bus-outline',
  Data: 'wifi-outline',
  School: 'book-outline',
  Misc: 'grid-outline',
};

export default function HistoryTab() {
  const { transactions } = useTransactions();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = transactions.filter((tx) => {
    const okCat = filter === 'All' || tx.category === filter;
    const okQ =
      !query ||
      (tx.title || '').toLowerCase().includes(query.toLowerCase()) ||
      (tx.category || '').toLowerCase().includes(query.toLowerCase());
    return okCat && okQ;
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>History</Text>
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={16} color={colors.foregroundMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search transactions…"
            placeholderTextColor={colors.foregroundSubtle}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={16} color={colors.foregroundMuted} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={36} color={colors.foregroundSubtle} />
            <Text style={styles.emptyText}>No transactions found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.txRow}>
            <View style={styles.txIconWrap}>
              <Ionicons
                name={CATEGORY_ICONS[item.category] || 'grid-outline'}
                size={18}
                color={colors.primary}
              />
            </View>
            <View style={styles.txInfo}>
              <Text style={styles.txTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.txMeta}>{item.category} · {item.date}</Text>
            </View>
            <Text style={styles.txAmount}>-₦{(item.amount || 0).toLocaleString()}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  pageTitle: {
    color: colors.foreground,
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    marginBottom: 16,
    marginTop: 16,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: colors.radius,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: colors.foreground,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    padding: 0,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.foregroundMuted,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  filterTextActive: {
    color: colors.background,
    fontFamily: 'Inter_700Bold',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    color: colors.foregroundMuted,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  txIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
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
