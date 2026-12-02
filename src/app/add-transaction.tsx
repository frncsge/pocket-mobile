import { router } from 'expo-router';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { useTransactionStore } from '../store/transactionStore';

export default function AddTransactionScreen() {
  const addTransaction = useTransactionStore((state) => state.addTransaction);

  return (
    <TransactionForm
      submitLabel="Save Transaction"
      onSubmit={(input) => {
        addTransaction(input);
        router.back();
      }}
    />
  );
}
