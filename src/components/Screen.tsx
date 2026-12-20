import { ScrollView, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';

export function Screen({ children }: { children: React.ReactNode }) {
  return <ScrollView style={styles.container} contentContainerStyle={styles.content}>{children}</ScrollView>;
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 34 }
});
