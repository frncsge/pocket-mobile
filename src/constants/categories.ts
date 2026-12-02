import type { TransactionType } from '../types/transaction';

export const CATEGORIES: Record<TransactionType, readonly string[]> = {
  income: ['Allowance', 'Salary', 'Freelance', 'Gift', 'Other'],
  expense: ['Food', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Other'],
};
