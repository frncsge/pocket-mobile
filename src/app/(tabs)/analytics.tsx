import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { CategoryBreakdown } from '@/components/analytics/CategoryBreakdown';
import { PeriodSelector } from '@/components/analytics/PeriodSelector';
import { SpendingTrendChart } from '@/components/analytics/SpendingTrendChart';
import { SummaryCards } from '@/components/analytics/SummaryCards';
import { TopExpensesList } from '@/components/analytics/TopExpensesList';
import { colors, spacing } from '@/constants/theme';
import { useTransactionStore } from '@/store/transactionStore';
import {
  computeCategoryBreakdown,
  computePeriodSummary,
  computeSpendingTrend,
  computeTopExpenses,
  filterTransactionsInRange,
  getPeriodBounds,
  type AnalyticsPeriod,
} from '@/utils/analytics';

export default function AnalyticsScreen() {
  const transactions = useTransactionStore((state) => state.transactions);
  const [period, setPeriod] = useState<AnalyticsPeriod>('month');

  const analytics = useMemo(() => {
    const now = new Date();
    const { start, end, prevStart, prevEnd } = getPeriodBounds(period, now);
    const currentTxs = filterTransactionsInRange(transactions, start, end);
    const prevTxs = filterTransactionsInRange(transactions, prevStart, prevEnd);

    return {
      summary: computePeriodSummary(currentTxs, prevTxs),
      trend: computeSpendingTrend(currentTxs, period, now),
      categories: computeCategoryBreakdown(currentTxs),
      topExpenses: computeTopExpenses(currentTxs, 5),
    };
  }, [transactions, period]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Spending Figure + Interactive Spring Bar Chart */}
      <View style={styles.heroSection}>
        <SpendingTrendChart
          buckets={analytics.trend}
          summary={analytics.summary}
          period={period}
        />
        <PeriodSelector value={period} onChange={setPeriod} />
      </View>

      {/* Hairline Cash Flow Strip (Income | Balance | Saved) */}
      <SummaryCards summary={analytics.summary} />

      {/* Expense-only Category Breakdown (with zero-expense state) */}
      <CategoryBreakdown
        items={analytics.categories}
        totalExpense={analytics.summary.totalExpense}
      />

      {/* Largest Individual Expenses */}
      <TopExpensesList topExpenses={analytics.topExpenses} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  heroSection: {
    gap: spacing.lg,
  },
});
