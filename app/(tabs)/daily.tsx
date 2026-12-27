import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { getRoadmapById, getRoadmapSubtopics } from '../../src/data';
import { colors } from '../../src/lib/theme';
import { formatHours, getSubtopicPercent } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

export default function DailyScreen() {
  const state = useAppStore();
  const activeRoadmap = getRoadmapById(state.activeRoadmapId);
  const items = useMemo(() => getRoadmapSubtopics(activeRoadmap).filter(({ topic, subtopic }) => getSubtopicPercent(state, subtopic.id, topic.id) < 100).slice(0, 5), [state, activeRoadmap]);
  const target = state.dailyMinutes;
  const suggested = items.reduce((sum, x) => sum + Math.round(x.subtopic.estimatedHours * 60), 0);
  const planMinutes = Math.min(target, Math.max(45, suggested));

  return (
    <Screen>
      <View style={styles.headerRow}><View><Text style={styles.title}>Today</Text><Text style={styles.subtitle}>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</Text></View><View style={styles.target}><Ionicons name="time-outline" size={15} color={colors.cyan} /><Text style={styles.targetText}>{target}m target</Text></View></View>
      <Card style={styles.summary}>
        <View><Text style={styles.label}>Planned focus</Text><Text style={styles.big}>{Math.round(planMinutes / 60 * 10) / 10}h</Text></View>
        <View style={styles.summarySide}><Text style={styles.label}>{activeRoadmap.recommendedWeeklyDays} days / week</Text><ProgressBar value={Math.min(100, Math.round((planMinutes / target) * 100))} /></View>
      </Card>

      <Text style={styles.section}>Today's tasks</Text>
      {items.map(({ phase, topic, subtopic }) => (
        <Card key={subtopic.id} style={styles.taskCard} onPress={() => router.push(`/topic/${topic.id}`)}>
          <View style={styles.row}><View style={styles.check}><Ionicons name="play" size={13} color={colors.text} /></View><View style={styles.flex}><Text style={styles.phase}>{phase.title}</Text><Text style={styles.task}>{subtopic.title}</Text><Text style={styles.meta}>{formatHours(subtopic.estimatedHours)} • {topic.title}</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></View>
        </Card>
      ))}
      {!items.length && <Card><Text style={styles.empty}>Everything is mastered. Nice.</Text></Card>}
      <Pressable onPress={() => router.push('/settings')} style={styles.adjust}><Ionicons name="options-outline" size={17} color={colors.primary} /><Text style={styles.adjustText}>Adjust daily target</Text></Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.muted, marginTop: 4, fontSize: 13 },
  target: { flexDirection: 'row', gap: 5, alignItems: 'center', backgroundColor: colors.surface2, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 8 },
  targetText: { color: colors.cyan, fontSize: 11, fontWeight: '800' },
  summary: { marginTop: 18, padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  big: { color: colors.text, fontSize: 34, fontWeight: '900', marginTop: 2 },
  summarySide: { width: 145 },
  section: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 24, marginBottom: 10 },
  taskCard: { marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  check: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  phase: { color: colors.cyan, fontSize: 11, fontWeight: '800' },
  task: { color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 2 },
  meta: { color: colors.muted, fontSize: 11, marginTop: 4 },
  empty: { color: colors.green, fontWeight: '800' },
  adjust: { alignSelf: 'center', flexDirection: 'row', gap: 6, alignItems: 'center', paddingVertical: 14 },
  adjustText: { color: colors.primary, fontWeight: '800', fontSize: 13 }
});
