// Developer 2: implement form fields, validation and addTransaction().
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';

export default function AddTransactionScreen() {
  return <View style={styles.screen}><Text style={styles.title}>Add transaction — TODO</Text></View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.xl, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 22, fontWeight: '600' },
});
