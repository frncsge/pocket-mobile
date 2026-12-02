import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { TransactionItem } from '../../components/transactions/TransactionItem';
import { colors, spacing } from '../../constants/theme';
import { useTransactionStore } from '../../store/transactionStore';
import type { TransactionType } from '../../types/transaction';

type TypeFilter = 'all' | TransactionType;
const FILTERS: { label: string; value: TypeFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Expense', value: 'expense' },
  { label: 'Income', value: 'income' },
];

export default function TransactionsScreen() {
  const transactions = useTransactionStore((state) => state.transactions);

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');

  // Filter & sort newest date first without mutating the store array
  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((t) => (typeFilter === 'all' ? true : t.type === typeFilter))
      .filter((t) =>
        q === ''
          ? true
          : t.description.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q),
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, typeFilter, query]);

  return (
    <View style={styles.screen}>
      {/* Search input + Add button */}
      <View style={styles.topRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search description or category..."
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
        />
        <Pressable style={styles.addButton} onPress={() => router.push('/add-transaction')}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </Pressable>
      </View>

      {/* Filter pills: All / Expense / Income */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = typeFilter === f.value;
          return (
            <Pressable
              key={f.value}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setTypeFilter(f.value)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Scrollable list + Empty state */}
      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TransactionItem
            item={item}
            onPress={() =>
              router.push({ pathname: '/transaction/[id]', params: { id: item.id } })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              {transactions.length === 0 ? 'No transactions yet' : 'No matching transactions'}
            </Text>
            <Text style={styles.emptySub}>
              {transactions.length === 0
                ? 'Tap "+ Add" above to record your first income or expense.'
                : 'Try changing your search or filter.'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
  topRow: { flexDirection: 'row', gap: spacing.sm },
  searchInput: {
    flex: 1,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    borderRadius: 10,
  },
  addButtonText: { color: colors.background, fontWeight: '700' },
  filterRow: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.muted, fontWeight: '600' },
  chipTextActive: { color: colors.background },
  listContent: { gap: spacing.sm, paddingBottom: spacing.xxl },
  emptyBox: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.xs },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  emptySub: { color: colors.muted, textAlign: 'center' },
});
