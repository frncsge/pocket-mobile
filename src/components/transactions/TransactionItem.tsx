import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import type { Transaction } from '../../types/transaction';
import { formatCurrency } from '../../utils/currency';

type Props = {
  item: Transaction;
  onPress: () => void;
};

export function TransactionItem({ item, onPress }: Props) {
  const isIncome = item.type === 'income';

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.left}>
        <Text style={styles.description} numberOfLines={1}>
          {item.description || item.category}
        </Text>
        <Text style={styles.meta}>
          {item.category} • {item.date}
        </Text>
      </View>

      <Text style={[styles.amount, { color: isIncome ? colors.income : colors.expense }]}>
        {isIncome ? '+' : '-'}
        {formatCurrency(item.amount)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: { flex: 1, marginRight: spacing.md, gap: spacing.xs },
  description: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.muted, fontSize: 13 },
  amount: { fontSize: 16, fontWeight: '700' },
});