import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CATEGORIES } from '../../constants/categories';
import { colors, spacing } from '../../constants/theme';
import type { NewTransaction, Transaction, TransactionType } from '../../types/transaction';
import { parsePesoInput } from '../../utils/currency';
import { localDate } from '../../utils/dates';

type Props = {
  initialValues?: Transaction;
  submitLabel: string;
  onSubmit: (input: NewTransaction) => void;
  onCancel?: () => void;
};

function centavosToInput(centavos: number): string {
  const pesos = Math.floor(centavos / 100);
  const rem = centavos % 100;
  return rem === 0 ? String(pesos) : `${pesos}.${String(rem).padStart(2, '0')}`;
}

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function TransactionForm({ initialValues, submitLabel, onSubmit, onCancel }: Props) {
  const [type, setType] = useState<TransactionType>(initialValues?.type ?? 'expense');
  const [amountText, setAmountText] = useState(
    initialValues ? centavosToInput(initialValues.amount) : '',
  );
  const [category, setCategory] = useState(
    initialValues?.category ?? CATEGORIES.expense[0],
  );
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [date, setDate] = useState(initialValues?.date ?? localDate());
  const [error, setError] = useState<string | null>(null);

  // Keep category valid whenever transaction type changes
  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (!CATEGORIES[nextType].includes(category)) {
      setCategory(CATEGORIES[nextType][0]);
    }
  };

  const handleSubmit = () => {
    setError(null);

    const centavos = parsePesoInput(amountText);
    if (centavos === null) {
      setError('Enter a positive amount (e.g. 150 or 150.50).');
      return;
    }
    if (!CATEGORIES[type].includes(category)) {
      setError('Please select a valid category.');
      return;
    }
    const trimmedDescription = description.trim();
    if (!trimmedDescription) {
      setError('Please enter a short description.');
      return;
    }
    const trimmedDate = date.trim();
    if (!isValidCalendarDate(trimmedDate)) {
      setError('Date must be a valid YYYY-MM-DD calendar date.');
      return;
    }

    try {
      onSubmit({
        type,
        amount: centavos,
        category,
        description: trimmedDescription,
        date: trimmedDate,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save transaction.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Type toggle: Expense / Income */}
        <Text style={styles.label}>Type</Text>
        <View style={styles.typeRow}>
          {(['expense', 'income'] as const).map((option) => {
            const active = type === option;
            const activeColor = option === 'income' ? colors.income : colors.expense;
            return (
              <Pressable
                key={option}
                style={[
                  styles.typeButton,
                  active && { backgroundColor: activeColor, borderColor: activeColor },
                ]}
                onPress={() => handleTypeChange(option)}
              >
                <Text style={[styles.typeText, active && styles.typeTextActive]}>
                  {option === 'expense' ? 'Expense' : 'Income'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Amount in Pesos */}
        <Text style={styles.label}>Amount (₱)</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor={colors.muted}
          keyboardType="decimal-pad"
          value={amountText}
          onChangeText={setAmountText}
        />

        {/* Category chips */}
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES[type].map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Description */}
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Iced coffee"
          placeholderTextColor={colors.muted}
          value={description}
          onChangeText={setDescription}
        />

        {/* Date (YYYY-MM-DD) */}
        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.muted}
          value={date}
          onChangeText={setDate}
          autoCapitalize="none"
        />

        {/* Validation error banner */}
        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* Submit button */}
        <Pressable style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitText}>{submitLabel}</Text>
        </Pressable>

        {onCancel && (
          <Pressable style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.xl, gap: spacing.sm, paddingBottom: spacing.xxl },
  label: { color: colors.muted, fontSize: 13, fontWeight: '600', marginTop: spacing.xs },
  typeRow: { flexDirection: 'row', gap: spacing.sm },
  typeButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeText: { color: colors.muted, fontWeight: '700' },
  typeTextActive: { color: colors.background },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
  },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.muted, fontWeight: '600' },
  chipTextActive: { color: colors.background },
  errorText: { color: colors.expense, fontSize: 14, marginTop: spacing.xs },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  submitText: { color: colors.background, fontSize: 16, fontWeight: '700' },
  cancelButton: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelText: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
