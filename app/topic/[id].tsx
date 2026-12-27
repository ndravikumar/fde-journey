import { useMemo } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { getRoadmapById, getRoadmapTopics } from '../../src/data';
import { colors, radius } from '../../src/lib/theme';
import { formatHours, getTopicPercent, getSubtopicPercent, levelPercent, progressKey } from '../../src/lib/progress';
import { ProgressLevel } from '../../src/lib/types';
import { useAppStore } from '../../src/store/useAppStore';

const levels: ProgressLevel[] = ['not_started', 'learning', 'practicing', 'building', 'mastered'];
const labels: Record<ProgressLevel, string> = { not_started: 'Start', learning: 'Learn', practicing: 'Practice', building: 'Build', mastered: 'Mastered' };

export default function TopicDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAppStore();
  const activeRoadmap = getRoadmapById(state.activeRoadmapId);
  const item = useMemo(() => getRoadmapTopics(activeRoadmap).find(({ topic }) => topic.id === id), [activeRoadmap, id]);
  if (!item) return <Screen><Text style={styles.title}>Topic not found</Text></Screen>;
  const { phase, topic } = item;
  const topicPercent = getTopicPercent(state, topic.id, activeRoadmap);
  const isDiagnostic = topic.mode === 'diagnostic' || topic.subtopics.some((subtopic) => subtopic.mode === 'diagnostic' || subtopic.diagnostic);
  const allMastered = topic.subtopics.length > 0 && topic.subtopics.every((subtopic) => getSubtopicPercent(state, subtopic.id, topic.id) === 100);

  const advance = (subtopicId: string, current: ProgressLevel) => {
    const nextIndex = Math.min(levels.length - 1, levels.indexOf(current) + 1);
    state.setLevel(progressKey(topic.id, subtopicId), levels[nextIndex]);
  };

  const toggleDiagnostic = () => {
    const level: ProgressLevel = allMastered ? 'not_started' : 'mastered';
    topic.subtopics.forEach((subtopic) => state.setLevel(progressKey(topic.id, subtopic.id), level));
  };

  return (
    <Screen>
      <Pressable style={styles.back} onPress={() => router.canGoBack() ? router.back() : router.replace('/roadmap')}><Ionicons name="arrow-back" size={19} color={colors.text} /><Text style={styles.backText}>Back</Text></Pressable>
      <Text style={styles.eyebrow}>{phase.title}</Text>
      <Text style={styles.title}>{topic.title}</Text>
      <Text style={styles.description}>{topic.purpose ?? 'Build this capability through learning, practice and proof.'}</Text>
      {topic.parallelTrack && <Text style={styles.parallelBadge}>Parallel track</Text>}

      <Card style={styles.summary}>
        <View><Text style={styles.label}>Progress</Text><Text style={styles.score}>{topicPercent}%</Text></View>
        <View style={styles.summarySide}><Text style={styles.label}>{formatHours(topic.estimatedHours)}</Text><Text style={styles.muted}>{topic.subtopics.length} subtopics</Text></View>
      </Card>
      <ProgressBar value={topicPercent} height={9} />

      {isDiagnostic && <Pressable accessibilityRole="button" onPress={toggleDiagnostic} style={styles.diagnosticButton}>
        <Ionicons name={allMastered ? 'refresh-outline' : 'checkmark-done-outline'} size={17} color={colors.cyan} />
        <Text style={styles.diagnosticText}>{allMastered ? 'Reset diagnostic progress' : 'I know this already · Mark mastered'}</Text>
      </Pressable>}
      {topic.publicArtifact && <Card style={styles.artifact}><Text style={styles.artifactLabel}>Public artifact</Text><Text style={styles.artifactText}>{topic.publicArtifact}</Text></Card>}

      <View style={styles.sectionRow}><Text style={styles.section}>Learning path</Text><Text style={styles.helper}>Tap a step to advance</Text></View>
      {topic.subtopics.map((subtopic, index) => {
        const key = progressKey(topic.id, subtopic.id);
        const level = state.progress[key]?.level ?? 'not_started';
        const percent = getSubtopicPercent(state, subtopic.id, topic.id);
        return (
          <Card key={subtopic.id} style={styles.stepCard}>
            <View style={styles.stepTop}>
              <View style={[styles.stepNo, percent === 100 && styles.stepDone]}><Text style={styles.stepNoText}>{index + 1}</Text></View>
              <View style={styles.flex}><Text style={styles.stepTitle}>{subtopic.title}</Text><Text style={styles.meta}>{formatHours(subtopic.estimatedHours)} · {labels[level]}</Text></View>
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: percent === 100 }} onPress={() => state.setLevel(key, percent === 100 ? 'not_started' : 'mastered')} style={styles.checkbox}>
                <Ionicons name={percent === 100 ? 'checkbox' : 'square-outline'} size={20} color={percent === 100 ? colors.green : colors.muted} />
              </Pressable>
              <Pressable accessibilityLabel={`Advance ${subtopic.title}`} onPress={() => advance(subtopic.id, level)} style={[styles.action, percent === 100 && styles.actionDone]}><Ionicons name={percent === 100 ? 'checkmark' : 'arrow-forward'} size={15} color={colors.text} /></Pressable>
            </View>
            <ProgressBar value={percent} height={6} />
            <View style={styles.miniRow}>{levels.filter((_, levelIndex) => levelIndex > 0).map((progressLevel) => <View key={progressLevel} style={[styles.dot, percent >= levelPercent[progressLevel] && styles.dotActive]} />)}</View>
            {Boolean(subtopic.resources?.length) && <View style={styles.resources}>
              <Text style={styles.resourceLabel}>Resources</Text>
              {subtopic.resources?.map((resource, resourceIndex) => <Pressable key={`${resource.url}-${resourceIndex}`} accessibilityRole="link" onPress={() => void Linking.openURL(resource.url)} style={styles.resourceLink}>
                <Ionicons name="open-outline" size={13} color={colors.cyan} /><Text style={styles.resourceText}>{resource.title}</Text>
              </Pressable>)}
            </View>}
            <View style={styles.timeRow}><Pressable onPress={() => state.addMinutes(key, 15)}><Text style={styles.timeBtn}>+15m</Text></Pressable><Pressable onPress={() => state.addMinutes(key, 30)}><Text style={styles.timeBtn}>+30m</Text></Pressable><Text style={styles.spent}>Spent: {Math.round((state.progress[key]?.minutes ?? 0) / 60 * 10) / 10}h</Text></View>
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
  parallelBadge: { alignSelf: 'flex-start', color: colors.yellow, backgroundColor: '#27241A', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, fontSize: 10, fontWeight: '900', marginTop: 10, overflow: 'hidden' },
  summary: { marginTop: 18, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface2 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  score: { color: colors.text, fontWeight: '900', fontSize: 30, marginTop: 2 },
  summarySide: { alignItems: 'flex-end' },
  muted: { color: colors.muted, fontSize: 11, marginTop: 3 },
  diagnosticButton: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', marginTop: 15, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 11, backgroundColor: '#102A34' },
  diagnosticText: { color: colors.cyan, fontWeight: '800', fontSize: 11 },
  artifact: { marginTop: 14, backgroundColor: colors.primarySoft, borderColor: '#3F2B88' },
  artifactLabel: { color: colors.cyan, fontWeight: '900', fontSize: 11 },
  artifactText: { color: colors.text, fontSize: 12, lineHeight: 18, marginTop: 5 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 24, marginBottom: 10 },
  section: { color: colors.text, fontSize: 18, fontWeight: '900' },
  helper: { color: colors.muted, fontSize: 10 },
  stepCard: { marginBottom: 9, padding: 14 },
  stepTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  stepNo: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  stepDone: { backgroundColor: '#153A26' },
  stepNoText: { color: colors.muted, fontWeight: '900', fontSize: 11 },
  flex: { flex: 1 },
  stepTitle: { color: colors.text, fontWeight: '800', fontSize: 13, lineHeight: 18 },
  meta: { color: colors.muted, fontSize: 10, marginTop: 4 },
  checkbox: { width: 30, height: 32, alignItems: 'center', justifyContent: 'center' },
  action: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  actionDone: { backgroundColor: '#1F6B42' },
  miniRow: { flexDirection: 'row', gap: 4, marginTop: 8 },
  dot: { height: 3, flex: 1, backgroundColor: colors.surface2, borderRadius: 2 },
  dotActive: { backgroundColor: colors.primary },
  resources: { marginTop: 12, gap: 7 },
  resourceLabel: { color: colors.muted, fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.8 },
  resourceLink: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  resourceText: { color: colors.cyan, fontSize: 11, fontWeight: '700', flex: 1, lineHeight: 16 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 9 },
  timeBtn: { color: colors.cyan, fontSize: 10, fontWeight: '900', backgroundColor: '#102A34', paddingHorizontal: 8, paddingVertical: 5, borderRadius: radius.sm },
  spent: { marginLeft: 'auto', color: colors.muted, fontSize: 10 }
});
