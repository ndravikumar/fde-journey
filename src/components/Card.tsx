import { Pressable, StyleSheet, View, ViewProps } from 'react-native';
import { colors, radius } from '../lib/theme';

export function Card({ children, onPress, style }: { children: React.ReactNode; onPress?: () => void; style?: ViewProps['style'] }) {
  const content = <View style={[styles.card, style]}>{children}</View>;
  if (!onPress) return content;
  return <Pressable onPress={onPress}>{content}</Pressable>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  }
});
