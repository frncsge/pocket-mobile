import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';
import {
  formatSignedCurrency,
  type PeriodSummary,
} from '@/utils/analytics';
import { formatCurrency } from '@/utils/currency';

interface SummaryCardsProps {
  summary: PeriodSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const isPositiveNet = summary.netBalance >= 0;

  return (
    <View style={styles.strip}>
      <View style={styles.cell}>
        <Text style={styles.label}>Income</Text>
        <Text
          style={styles.value}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatCurrency(summary.totalIncome)}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.cell}>
        <Text style={styles.label}>Balance</Text>
        <Text
          style={[
            styles.value,
            { color: isPositiveNet ? colors.income : colors.expense },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatSignedCurrency(summary.netBalance)}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.cell}>
        <Text style={styles.label}>Saved</Text>
        <Text style={styles.value} numberOfLines={1}>
          {summary.savingsRate}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
  },
  cell: {
    flex: 1,
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 30,
    backgroundColor: colors.border,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  value: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
});
