import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CATEGORIES } from '../constants/categories';
import { makeMockTransactions } from '../data/mockTransactions';
import type { NewTransaction, Transaction, TransactionChanges } from '../types/transaction';

export type TransactionStore = {
  transactions: Transaction[];
  addTransaction: (input: NewTransaction) => void;
  updateTransaction: (id: string, changes: TransactionChanges) => void;
  deleteTransaction: (id: string) => void;
  resetDemoData: () => void;
  clearTransactions: () => void;
};

// Local record identifiers only, not security tokens. No extra native dependency.
function nextId(transactions: Transaction[]): string {
  let id: string;
  do {
    id = 'txn-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  } while (transactions.some((item) => item.id === id));
  return id;
}

// Basic integrity checks; user-facing validation is the form developer's task.
function validate(input: NewTransaction): void {
  if (input.type !== 'income' && input.type !== 'expense') throw new Error('Invalid transaction type.');
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) throw new Error('Amount must be positive integer centavos.');
  if (!CATEGORIES[input.type].includes(input.category)) throw new Error('Invalid category for this transaction type.');
  const parsed = new Date(input.date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== input.date) {
    throw new Error('Date must be a valid YYYY-MM-DD calendar date.');
  }
}

export const useTransactionStore = create<TransactionStore>()(
  persist(
    (set) => ({
      transactions: makeMockTransactions(),
      addTransaction: (input) => {
        validate(input);
        set((state) => {
          const transaction: Transaction = { ...input, id: nextId(state.transactions), createdAt: new Date().toISOString() };
          return { transactions: [transaction, ...state.transactions] };
        });
      },
      updateTransaction: (id, changes) => set((state) => {
        const current = state.transactions.find((item) => item.id === id);
        if (!current) throw new Error('Transaction not found.');
        const updated = { ...current, ...changes, id: current.id, createdAt: current.createdAt };
        validate(updated);
        return { transactions: state.transactions.map((item) => item.id === id ? updated : item) };
      }),
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter((item) => item.id !== id),
      })),
      resetDemoData: () => set({ transactions: makeMockTransactions() }),
      clearTransactions: () => set({ transactions: [] }),
    }),
    {
      name: 'pocket-transactions-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ transactions: state.transactions }),
      skipHydration: true,
    },
  ),
);

let hydration: Promise<void> | undefined;
export function hydrateTransactions(): Promise<void> {
  if (useTransactionStore.persist.hasHydrated()) return Promise.resolve();
  hydration ??= Promise.resolve().then(async () => {
    await useTransactionStore.persist.rehydrate();
    if (!useTransactionStore.persist.hasHydrated()) throw new Error('Could not load local transactions.');
  }).finally(() => { hydration = undefined; });
  return hydration;
}
