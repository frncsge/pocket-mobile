import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';
import type { Transaction } from '@/types/transaction';
import { formatShortLocalDate } from '@/utils/analytics';
import { formatCurrency } from '@/utils/currency';

interface TopExpensesListProps {
  topExpenses: Transaction[];
}

export function TopExpensesList({ topExpenses }: TopExpensesListProps) {
  if (topExpenses.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Largest Expenses</Text>

      <View>
        {topExpenses.map((tx, idx) => (
          <Pressable
            key={tx.id}
            onPress={() =>
              router.push({
                pathname: '/transaction/[id]',
                params: { id: tx.id },
              })
            }
            style={({ pressed }) => [
              styles.row,
              idx < topExpenses.length - 1 && styles.rowBorder,
              pressed && { opacity: 0.6 },
            ]}
          >
            <View style={styles.rowLeft}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {tx.description || tx.category}
              </Text>
              <Text style={styles.rowSubtitle} numberOfLines={1}>
                {tx.category} · {formatShortLocalDate(tx.date)}
              </Text>
            </View>

            <Text style={styles.rowAmount}>
              -{formatCurrency(tx.amount)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingVertical: 11,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLeft: {
    flex: 1,
    gap: 3,
    paddingRight: spacing.lg,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  rowSubtitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  rowAmount: {
    color: colors.expense,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
