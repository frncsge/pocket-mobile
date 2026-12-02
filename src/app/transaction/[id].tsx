// Developer 2: implement transaction details, editing and deletion.
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import { useTransactionStore } from '../../store/transactionStore';

export default function TransactionDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const transaction = useTransactionStore((state) => state.transactions.find((item) => item.id === id));
  return <View style={styles.screen}>
    <Text style={styles.title}>Transaction details — TODO</Text>
    <Text style={styles.text}>{transaction ? transaction.description : 'Transaction not found'}</Text>
  </View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.xl, gap: spacing.md, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 22, fontWeight: '600' },
  text: { color: colors.muted },
});
