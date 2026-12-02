# Pocket — shared foundation

## Contract

- Transaction.amount is a positive integer in centavos; 15000 means ₱150.00. Type determines income or expense.
- Date is a local calendar date (YYYY-MM-DD); createdAt is a UTC ISO timestamp. Use localDate() for today's date.
- Category must belong to CATEGORIES[type]. Changing type may require changing category together.
- addTransaction(input: NewTransaction) generates a unique local ID and creation timestamp. updateTransaction(id, changes) preserves those fields. Both throw for invalid inputs; catch errors in forms. deleteTransaction(id) removes matching items.
- Read via useTransactionStore((state) => state.transactions); never mutate the array or create a separate authoritative list. Select actions individually.
- formatCurrency(centavos) formats PHP. parsePesoInput(text) returns positive centavos or null.
- AsyncStorage persists transactions. The root layout gates screens until hydration. On fresh install, six fictional records are provided, dated today. Saved data (including an empty array) takes precedence after a write. resetDemoData() and clearTransactions() overwrite data: use only deliberately on a disposable test installation.
- Use colors and spacing from the shared theme or agree on changes. No chart library has been selected.

## Example

```tsx
const transactions = useTransactionStore((state) => state.transactions);
const addTransaction = useTransactionStore((state) => state.addTransaction);
// Call only from an event handler:
addTransaction({ type: 'expense', amount: 15000, category: 'Food', description: 'Coffee', date: localDate() });
```

Import the hook from src/store/transactionStore.ts and the date utility from src/utils/dates.ts.

## Work in parallel

| Owner | Branch | Owns | Acceptance criteria |
|---|---|---|---|
| Developer 1 | feature/dashboard | src/app/(tabs)/index.tsx, src/components/dashboard/ | All-time income, expenses, balance, recent transactions, add navigation, empty state |
| Developer 2 | feature/transactions | src/app/(tabs)/transactions.tsx, src/app/add-transaction.tsx, src/app/transaction/[id].tsx, src/components/transactions/ | List and filters, add/edit/delete, validation, missing-ID and empty states |
| Developer 3 | feature/analytics | src/app/(tabs)/analytics.tsx, src/components/analytics/ | Current-month spending, category breakdown, date filtering, visualization, zero-expense state |

Agree before changing shared routes, models, store, dependencies or theme. Create feature component directories as needed. Do not implement another store. Dashboard and analytics own calculations and presentation; the transaction developer owns forms and interaction.

## Expected fixture totals

Income ₱3,500; expenses ₱780; balance ₱2,720. Expense categories: Food ₱600, Transportation ₱30, Entertainment ₱150.

## Integration checks

1. On a fresh install, all three tabs report six sample records.
2. Add a valid ₱100 expense: expenses ₱880 and balance ₱2,620. Edit it to ₱50: expenses ₱830 and balance ₱2,670. Delete it: original totals return.
3. Close/reopen with a saved change and confirm it survives. Test empty state and restart with an empty list.
4. Reject invalid amounts, categories and dates. Analytics excludes income.
5. Run Expo Doctor, TypeScript and lint; verify on a phone before merging.

Use a feature branch, open a PR, ask a teammate to review, and merge into main.
