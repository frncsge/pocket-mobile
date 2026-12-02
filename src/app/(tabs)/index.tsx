// Developer 1: replace this placeholder with your dashboard.
import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import { useTransactionStore } from '../../store/transactionStore';

export default function DashboardScreen() {
  const transactions = useTransactionStore((state) => state.transactions);
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Dashboard — Developer 1</Text>
      <Text style={styles.text}>{transactions.length} transactions available</Text>
      <Link href="/add-transaction" style={styles.link}>Open add transaction</Link>
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.xl, gap: spacing.md, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 22, fontWeight: '600' },
  text: { color: colors.muted },
  link: { color: colors.primary, paddingVertical: spacing.md },
});
