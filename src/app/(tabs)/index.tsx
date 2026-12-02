import { colors, spacing } from "@/constants/theme";
import { useTransactionStore } from "@/store/transactionStore";
import { formatCurrency } from "@/utils/currency";
import { useRouter } from "expo-router";
import { Transaction } from "@/types/transaction";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function DashboardScreen() {
  const router = useRouter();

  const transactions = useTransactionStore((state) => state.transactions);

  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const balance = totalIncome - totalExpenses;

  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    )
    .slice(0, 5);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.brand}>pocket.</Text>
        <Text style={styles.subtitle}>Every peso counts</Text>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Total balance</Text>

        <Text style={styles.balanceAmount}>{formatCurrency(balance)}</Text>

        <Text style={styles.balanceLabel}>All-time balance</Text>
      </View>

      <View style={styles.summaryRow}>
        <SummaryCard
          title="↗ Income"
          amount={totalIncome}
          color={colors.income}
        />

        <SummaryCard
          title="↘ Expenses"
          amount={totalExpenses}
          color={colors.expense}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent transactions</Text>

        <Pressable
          onPress={() => router.push("/transactions")}
          accessibilityRole="button"
        >
          <Text style={styles.link}>View all</Text>
        </Pressable>
      </View>

      <View style={styles.transactionList}>
        {recentTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.subtitle}>No transactions yet.</Text>
          </View>
        ) : (
          recentTransactions.map((transaction) => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              onPress={() =>
                router.push({
                  pathname: "/transaction/[id]",
                  params: { id: transaction.id },
                })
              }
            />
          ))
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        onPress={() => router.push("/add-transaction")}
      >
        <Text style={styles.addButtonText}>+ Add transaction</Text>
      </Pressable>
    </ScrollView>
  );
}

type SummaryCardProps = {
  title: string;
  amount: number;
  color: string;
};

function SummaryCard({ title, amount, color }: SummaryCardProps) {
  return (
    <View style={[styles.summaryCard]}>
      <Text style={[styles.summaryLabel, { color }]}>{title}</Text>
      <Text style={styles.summaryAmount}>{formatCurrency(amount)}</Text>
    </View>
  );
}

type TransactionCardProps = {
  transaction: Transaction;
  onPress: () => void;
};

function TransactionCard({ transaction, onPress }: TransactionCardProps) {
  const isIncome = transaction.type === "income";

  const amountColor = isIncome ? colors.income : colors.expense;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.transactionCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.transactionIcon}>
        <Text style={{ color: amountColor, fontSize: 20 }}>
          {isIncome ? "↗" : "↘"}
        </Text>
      </View>

      <View style={styles.transactionInfo}>
        <Text style={styles.transactionName}>
          {transaction.description || transaction.category}
        </Text>

        <Text style={styles.transactionCategory}>{transaction.category}</Text>
      </View>

      <Text style={[styles.transactionAmount, { color: amountColor }]}>
        {isIncome ? "+" : "-"}
        {formatCurrency(transaction.amount)}
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },

  header: {
    gap: spacing.xs,
  },

  brand: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.primary,
  },

  subtitle: {
    fontSize: 14,
    color: colors.muted,
  },

  balanceCard: {
    backgroundColor: colors.primary,
    padding: spacing.xl,
    borderRadius: 24,
    gap: spacing.sm,
  },

  balanceLabel: {
    color: "#65465A",
    fontSize: 14,
  },

  balanceAmount: {
    color: "#251923",
    fontSize: 36,
    fontWeight: "bold",
  },

  summaryRow: {
    flexDirection: "row",
    gap: spacing.md,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.sm,
  },

  summaryLabel: {
    fontSize: 14,
    fontWeight: "500",
  },

  summaryAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },

  link: {
    fontSize: 14,
    color: colors.primary,
  },

  transactionList: {
    gap: spacing.sm,
  },

  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    gap: spacing.md,
  },

  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },

  transactionInfo: {
    flex: 1,
    gap: spacing.xs,
  },

  transactionName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },

  transactionCategory: {
    fontSize: 12,
    color: colors.muted,
  },

  transactionAmount: {
    fontSize: 14,
    fontWeight: "600",
  },

  emptyState: {
    padding: spacing.xl,
    alignItems: "center",
  },

  addButton: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 16,
    alignItems: "center",
  },

  addButtonText: {
    color: "#251923",
    fontSize: 16,
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.7,
  },
});
