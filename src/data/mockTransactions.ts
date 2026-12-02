import type { Transaction } from '../types/transaction';
import { localDate } from '../utils/dates';

/** Fictional transactions dated today so current-month filters have data. */
export function makeMockTransactions(now = new Date()): Transaction[] {
  const date = localDate(now);
  const createdAt = now.toISOString();
  return [
    { id: 'demo-001', type: 'income', amount: 200000, category: 'Allowance', description: 'Weekly allowance', date, createdAt },
    { id: 'demo-002', type: 'expense', amount: 15000, category: 'Food', description: 'Iced coffee', date, createdAt },
    { id: 'demo-003', type: 'expense', amount: 3000, category: 'Transportation', description: 'Jeepney fare', date, createdAt },
    { id: 'demo-004', type: 'income', amount: 150000, category: 'Freelance', description: 'Freelance work', date, createdAt },
    { id: 'demo-005', type: 'expense', amount: 45000, category: 'Food', description: 'Groceries', date, createdAt },
    { id: 'demo-006', type: 'expense', amount: 15000, category: 'Entertainment', description: 'Netflix', date, createdAt },
  ];
}
