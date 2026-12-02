import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TransactionForm } from '../../components/transactions/TransactionForm';
import { colors, spacing } from '../../constants/theme';
import { useTransactionStore } from '../../store/transactionStore';
import { formatCurrency } from '../../utils/currency';

function navigateBackOrList() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/transactions');
  }
}

export default function TransactionDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const transactions = useTransactionStore((state) => state.transactions);
  const updateTransaction = useTransactionStore((state) => state.updateTransaction);
  const deleteTransaction = useTransactionStore((state) => state.deleteTransaction);

  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const transaction = transactions.find((item) => item.id === id);

  if (!transaction) {
    return (
      <View style={styles.missingScreen}>
        <Text style={styles.missingTitle}>Transaction not found</Text>
        <Text style={styles.missingText}>
          This transaction may have been deleted or the link is invalid.
        </Text>
        <Pressable style={styles.secondaryButton} onPress={navigateBackOrList}>
          <Text style={styles.secondaryButtonText}>Back to Transactions</Text>
        </Pressable>
      </View>
    );
  }

  if (isEditing) {
    return (
      <TransactionForm
        initialValues={transaction}
        submitLabel="Save Changes"
        onSubmit={(changes) => {
          updateTransaction(transaction.id, changes);
          setIsEditing(false);
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  const isIncome = transaction.type === 'income';
  const accentColor = isIncome ? colors.income : colors.expense;

  const handleConfirmDelete = () => {
    deleteTransaction(transaction.id);
    navigateBackOrList();
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      {/* Amount summary card */}
      <View style={styles.heroCard}>
        <View style={[styles.badge, { borderColor: accentColor }]}>
          <Text style={[styles.badgeText, { color: accentColor }]}>
            {isIncome ? 'Income' : 'Expense'}
          </Text>
        </View>
        <Text style={[styles.amount, { color: accentColor }]}>
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </Text>
        <Text style={styles.description}>{transaction.description}</Text>
      </View>

      {/* Metadata rows */}
      <View style={styles.detailsCard}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Category</Text>
          <Text style={styles.detailValue}>{transaction.category}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>{transaction.date}</Text>
        </View>
      </View>

      {/* Edit & Delete actions */}
      <Pressable
        style={styles.editButton}
        onPress={() => {
          setConfirmingDelete(false);
          setIsEditing(true);
        }}
      >
        <Text style={styles.editButtonText}>Edit Transaction</Text>
      </Pressable>

      {!confirmingDelete ? (
        <Pressable
          style={styles.deleteOutlineButton}
          onPress={() => setConfirmingDelete(true)}
        >
          <Text style={styles.deleteOutlineText}>Delete Transaction</Text>
        </Pressable>
      ) : (
        <View style={styles.confirmBox}>
          <Text style={styles.confirmPrompt}>
            Delete this transaction permanently?
          </Text>
          <View style={styles.confirmRow}>
            <Pressable
              style={[styles.secondaryButton, styles.flexButton]}
              onPress={() => setConfirmingDelete(false)}
            >
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.confirmDeleteButton, styles.flexButton]}
              onPress={handleConfirmDelete}
            >
              <Text style={styles.confirmDeleteText}>Confirm Delete</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.xl, gap: spacing.lg, paddingBottom: spacing.xxl },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  amount: { fontSize: 32, fontWeight: '700', marginTop: spacing.xs },
  description: { color: colors.text, fontSize: 18, fontWeight: '600', textAlign: 'center' },
  detailsCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  detailLabel: { color: colors.muted, fontSize: 14 },
  detailValue: { color: colors.text, fontSize: 15, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.border },
  editButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
  },
  editButtonText: { color: colors.background, fontSize: 16, fontWeight: '700' },
  deleteOutlineButton: {
    paddingVertical: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.expense,
    backgroundColor: colors.surface,
  },
  deleteOutlineText: { color: colors.expense, fontSize: 16, fontWeight: '700' },
  confirmBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.expense,
  },
  confirmPrompt: { color: colors.text, fontSize: 15, fontWeight: '600', textAlign: 'center' },
  confirmRow: { flexDirection: 'row', gap: spacing.sm },
  flexButton: { flex: 1 },
  confirmDeleteButton: {
    backgroundColor: colors.expense,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmDeleteText: { color: colors.background, fontSize: 15, fontWeight: '700' },
  secondaryButton: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  missingScreen: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  missingTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  missingText: { color: colors.muted, textAlign: 'center' },
});
