// Developer 2: implement transaction history, filters and CRUD screens.
import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../../constants/theme";
import { useTransactionStore } from "../../store/transactionStore";

export default function TransactionsScreen() {
  const transactions = useTransactionStore((state) => state.transactions);
  return <ScrollView style={styles.screen}></ScrollView>;
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: "600" },
  text: { color: colors.muted },
  link: { color: colors.primary, paddingVertical: spacing.md },
});
