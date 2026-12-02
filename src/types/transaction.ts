export type TransactionType = 'income' | 'expense';

export type Transaction = {
  id: string;
  type: TransactionType;
  /** Positive integer centavos: 15000 = ₱150.00. */
  amount: number;
  category: string;
  description: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** ISO timestamp, UTC. */
  createdAt: string;
};

export type NewTransaction = Omit<Transaction, 'id' | 'createdAt'>;
export type TransactionChanges = Partial<NewTransaction>;
