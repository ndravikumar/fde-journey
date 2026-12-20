import { View, StyleSheet } from 'react-native';
import { colors, radius } from '../lib/theme';

export function ProgressBar({ value, height = 8 }: { value: number; height?: number }) {
  return (
    <View style={[styles.track, { height }]}>
      <View style={[styles.fill, { width: `${Math.max(0, Math.min(100, value))}%`, height }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.surface2, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { backgroundColor: colors.primary, borderRadius: radius.pill }
});
