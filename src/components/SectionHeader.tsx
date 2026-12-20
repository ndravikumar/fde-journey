import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';

export function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {action ? <Text style={styles.action}>{action}</Text> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { color: colors.text, fontSize: 18, fontWeight: '800' },
  action: { color: colors.primary, fontSize: 13, fontWeight: '700' }
});
