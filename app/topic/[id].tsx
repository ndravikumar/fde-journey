import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { allTopics } from '../../src/data';
import { colors, radius } from '../../src/lib/theme';
import { formatHours, getTopicPercent, getSubtopicPercent, levelPercent, progressKey } from '../../src/lib/progress';
import { ProgressLevel } from '../../src/lib/types';
import { useAppStore } from '../../src/store/useAppStore';

const levels: ProgressLevel[] = ['not_started', 'learning', 'practicing', 'building', 'mastered'];
const labels: Record<ProgressLevel, string> = { not_started: 'Start', learning: 'Learn', practicing: 'Practice', building: 'Build', mastered: 'Mastered' };

export default function TopicDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAppStore();
  const item = useMemo(() => allTopics.find(({ topic }) => topic.id === id), [id]);
  if (!item) return <Screen><Text style={styles.title}>Topic not found</Text></Screen>;
  const { phase, topic } = item;
  const topicPercent = getTopicPercent(state, topic.id);

  const advance = (subtopicId: string, current: ProgressLevel) => {
    const nextIndex = Math.min(levels.length - 1, levels.indexOf(current) + 1);
    state.setLevel(progressKey(topic.id, subtopicId), levels[nextIndex]);
  };

  return (
    <Screen>
      <Pressable style={styles.back} onPress={() => router.canGoBack() ? router.back() : router.replace('/roadmap')}><Ionicons name="arrow-back" size={19} color={colors.text} /><Text style={styles.backText}>Back</Text></Pressable>
      <Text style={styles.eyebrow}>{phase.title}</Text>
      <Text style={styles.title}>{topic.title}</Text>
      <Text style={styles.description}>{topic.purpose ?? 'Build this capability through learning, practice and proof.'}</Text>

      <Card style={styles.summary}>
        <View><Text style={styles.label}>Progress</Text><Text style={styles.score}>{topicPercent}%</Text></View>
        <View style={styles.summarySide}><Text style={styles.label}>{formatHours(topic.estimatedHours)}</Text><Text style={styles.muted}>{topic.subtopics.length} subtopics</Text></View>
      </Card>
      <ProgressBar value={topicPercent} height={9} />

      <View style={styles.sectionRow}><Text style={styles.section}>Learning path</Text><Text style={styles.helper}>Tap a step to advance</Text></View>
      {topic.subtopics.map((subtopic, index) => {
        const level = state.progress[progressKey(topic.id, subtopic.id)]?.level ?? 'not_started';
        const p = getSubtopicPercent(state, subtopic.id, topic.id);
        return (
          <Card key={subtopic.id} style={styles.stepCard}>
            <View style={styles.stepTop}>
              <View style={[styles.stepNo, p === 100 && styles.stepDone]}><Text style={styles.stepNoText}>{index + 1}</Text></View>
              <View style={styles.flex}><Text style={styles.stepTitle}>{subtopic.title}</Text><Text style={styles.meta}>{formatHours(subtopic.estimatedHours)} • {labels[level]}</Text></View>
              <Pressable onPress={() => advance(subtopic.id, level)} style={[styles.action, p === 100 && styles.actionDone]}><Ionicons name={p === 100 ? 'checkmark' : 'arrow-forward'} size={15} color={colors.text} /></Pressable>
            </View>
            <ProgressBar value={p} height={6} />
            <View style={styles.miniRow}>{levels.filter((_, i) => i > 0).map((l) => <View key={l} style={[styles.dot, p >= levelPercent[l] && styles.dotActive]} />)}</View>
            <View style={styles.timeRow}><Pressable onPress={() => state.addMinutes(progressKey(topic.id, subtopic.id), 15)}><Text style={styles.timeBtn}>+15m</Text></Pressable><Pressable onPress={() => state.addMinutes(progressKey(topic.id, subtopic.id), 30)}><Text style={styles.timeBtn}>+30m</Text></Pressable><Text style={styles.spent}>Spent: {Math.round((state.progress[progressKey(topic.id, subtopic.id)]?.minutes ?? 0) / 60 * 10) / 10}h</Text></View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 20 },
  backText: { color: colors.text, fontWeight: '800' },
  eyebrow: { color: colors.cyan, fontSize: 11, fontWeight: '900', marginBottom: 6 },
  title: { color: colors.text, fontSize: 27, fontWeight: '900', lineHeight: 32 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 },
  summary: { marginTop: 18, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface2 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  score: { color: colors.text, fontWeight: '900', fontSize: 30, marginTop: 2 },
  summarySide: { alignItems: 'flex-end' },
  muted: { color: colors.muted, fontSize: 11, marginTop: 3 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 24, marginBottom: 10 },
  section: { color: colors.text, fontSize: 18, fontWeight: '900' },
  helper: { color: colors.muted, fontSize: 10 },
  stepCard: { marginBottom: 9, padding: 14 },
  stepTop: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 10 },
  stepNo: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  stepDone: { backgroundColor: '#153A26' },
  stepNoText: { color: colors.muted, fontWeight: '900', fontSize: 11 },
  flex: { flex: 1 },
  stepTitle: { color: colors.text, fontWeight: '800', fontSize: 13, lineHeight: 18 },
  meta: { color: colors.muted, fontSize: 10, marginTop: 4 },
  action: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  actionDone: { backgroundColor: '#1F6B42' },
  miniRow: { flexDirection: 'row', gap: 4, marginTop: 8 },
  dot: { height: 3, flex: 1, backgroundColor: colors.surface2, borderRadius: 2 },
  dotActive: { backgroundColor: colors.primary },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 9 },
  timeBtn: { color: colors.cyan, fontSize: 10, fontWeight: '900', backgroundColor: '#102A34', paddingHorizontal: 8, paddingVertical: 5, borderRadius: radius.sm },
  spent: { marginLeft: 'auto', color: colors.muted, fontSize: 10 }
});
