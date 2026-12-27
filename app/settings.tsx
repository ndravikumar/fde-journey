import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../src/components/Card';
import { Screen } from '../src/components/Screen';
import { getRoadmapById, getRoadmapTopics } from '../src/data';
import { colors } from '../src/lib/theme';
import { getOverallPercent, getTimeSpentMinutes } from '../src/lib/progress';
import { useAppStore } from '../src/store/useAppStore';

const values = [60, 90, 120, 150, 180];
export default function SettingsScreen() {
  const state = useAppStore();
  const activeRoadmap = getRoadmapById(state.activeRoadmapId);
  const percent = getOverallPercent(state, activeRoadmap);
  const exportProgress = async () => {
    const payload = JSON.stringify({
      app: 'roadmap-tracker',
      roadmapId: activeRoadmap.id,
      roadmapVersion: activeRoadmap.version,
      progress: state.progress,
      completedSubtopics: state.completedSubtopics,
      milestoneStates: state.milestoneStates,
      dailyMinutes: state.dailyMinutes
    }, null, 2);
    await Share.share({ message: payload });
  };
  const reset = () => Alert.alert('Reset this roadmap?', `This clears progress for ${activeRoadmap.title}.`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: () => void state.reset() }]);
  const switchPath = () => {
    state.showPathSelector();
    router.replace('/(tabs)');
  };

  return <Screen>
    <Pressable style={styles.back} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}><Ionicons name="arrow-back" size={19} color={colors.text} /><Text style={styles.backText}>Back</Text></Pressable>
    <Text style={styles.title}>Settings</Text><Text style={styles.subtitle}>Local-first. No account. No backend.</Text>
    <Card><Text style={styles.heading}>Daily target</Text><Text style={styles.muted}>Choose how much focused learning you want each day.</Text><View style={styles.chips}>{values.map((value) => <Pressable key={value} onPress={() => state.setDailyMinutes(value)} style={[styles.chip, state.dailyMinutes === value && styles.chipActive]}><Text style={[styles.chipText, state.dailyMinutes === value && styles.chipTextActive]}>{value}m</Text></Pressable>)}</View></Card>
    <Card style={styles.card}><Text style={styles.heading}>Local progress</Text><View style={styles.statRow}><Text style={styles.muted}>Roadmap progress</Text><Text style={styles.value}>{percent}%</Text></View><View style={styles.statRow}><Text style={styles.muted}>Time tracked</Text><Text style={styles.value}>{Math.round(getTimeSpentMinutes(state) / 60 * 10) / 10}h</Text></View><View style={styles.statRow}><Text style={styles.muted}>Topics</Text><Text style={styles.value}>{getRoadmapTopics(activeRoadmap).length}</Text></View></Card>
    <Pressable style={styles.actionRow} onPress={() => void exportProgress()}><Ionicons name="share-outline" size={20} color={colors.cyan} /><View style={styles.flex}><Text style={styles.actionTitle}>Backup/share progress</Text><Text style={styles.muted}>Share a JSON snapshot of this roadmap's progress.</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Pressable>
    <Pressable style={[styles.actionRow, styles.danger]} onPress={reset}><Ionicons name="trash-outline" size={20} color={colors.red} /><View style={styles.flex}><Text style={[styles.actionTitle, { color: colors.red }]}>Reset this roadmap</Text><Text style={styles.muted}>Clear progress for the active roadmap.</Text></View></Pressable>
    <Pressable style={styles.actionRow} onPress={switchPath}><Ionicons name="swap-horizontal-outline" size={20} color={colors.cyan} /><View style={styles.flex}><Text style={styles.actionTitle}>Switch Path</Text><Text style={styles.muted}>Choose another roadmap.</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Pressable>
    <Text style={styles.footer}>{activeRoadmap.title} {activeRoadmap.version} · {activeRoadmap.estimatedTotalHours}h curriculum</Text>
  </Screen>;
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 20 },
  backText: { color: colors.text, fontWeight: '800' },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5, marginBottom: 18 },
  heading: { color: colors.text, fontWeight: '900', fontSize: 15 },
  muted: { color: colors.muted, fontSize: 11, marginTop: 5, lineHeight: 16 },
  chips: { flexDirection: 'row', gap: 7, flexWrap: 'wrap', marginTop: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { color: colors.muted, fontWeight: '800', fontSize: 11 },
  chipTextActive: { color: colors.text },
  card: { marginTop: 12 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 13 },
  value: { color: colors.text, fontWeight: '900', fontSize: 13 },
  actionRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 12, padding: 16, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  danger: { marginTop: 8 },
  actionTitle: { color: colors.text, fontWeight: '800', fontSize: 13 },
  flex: { flex: 1 },
  footer: { color: colors.muted, textAlign: 'center', fontSize: 10, marginTop: 28 }
});
