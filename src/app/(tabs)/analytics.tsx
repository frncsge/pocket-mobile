// Developer 3: implement period filtering and spending analytics.
import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../../constants/theme";
import { useTransactionStore } from "../../store/transactionStore";

export default function AnalyticsScreen() {
  const transactions = useTransactionStore((state) => state.transactions);
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Analytics — Assigned to Jan</Text>
      <Text style={styles.text}>
        {transactions.length} transactions available
      </Text>
    </View>
  );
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
});
