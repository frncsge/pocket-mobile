// Developer 2: implement transaction history, filters and CRUD screens.
import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import { useTransactionStore } from '../../store/transactionStore';

export default function TransactionsScreen() {
  const transactions = useTransactionStore((state) => state.transactions);
  const first = transactions[0];
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Transactions — Assinged to Francis</Text>
      <Text style={styles.text}>{transactions.length} transactions available</Text>
      <Link href="/add-transaction" style={styles.link}>Open add transaction</Link>
      {first && <Link href={{ pathname: '/transaction/[id]', params: { id: first.id } }} style={styles.link}>Open sample transaction</Link>}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.xl, gap: spacing.md, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 22, fontWeight: '600' },
  text: { color: colors.muted },
  link: { color: colors.primary, paddingVertical: spacing.md },
});
