import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { getRoadmapById, getRoadmapTopics } from '../../src/data';
import { colors } from '../../src/lib/theme';
import { getSubtopicPercent, getTopicPercent, progressKey } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

export default function ProjectDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAppStore();
  const activeRoadmap = getRoadmapById(state.activeRoadmapId);
  const item = getRoadmapTopics(activeRoadmap).find(({ topic }) => topic.id === id);
  if (!item) return <Screen><Text style={styles.title}>Project not found</Text></Screen>;
  const { topic } = item;
  const progress = getTopicPercent(state, topic.id, activeRoadmap);

  return (
    <Screen>
      <Pressable style={styles.back} onPress={() => router.canGoBack() ? router.back() : router.replace('/projects')}><Ionicons name="arrow-back" size={19} color={colors.text} /><Text style={styles.backText}>Projects</Text></Pressable>
      <Text style={styles.eyebrow}>{activeRoadmap.title.toUpperCase()}</Text>
      <Text style={styles.title}>{topic.title.replace(/^Project: /, '')}</Text>
      <Text style={styles.subtitle}>{topic.purpose ?? 'Complete the project steps and capture evidence of the result.'}</Text>
      <Card style={styles.summary}><View><Text style={styles.label}>Completion</Text><Text style={styles.score}>{progress}%</Text></View><Text style={styles.meta}>{topic.estimatedHours}h planned</Text></Card>
      <ProgressBar value={progress} height={9} />
      {topic.publicArtifact && <Card style={styles.artifact}><Text style={styles.artifactLabel}>Public artifact</Text><Text style={styles.artifactText}>{topic.publicArtifact}</Text></Card>}
      <Text style={styles.section}>Delivery checklist</Text>
      {topic.subtopics.map((step, index) => {
        const percent = getSubtopicPercent(state, step.id, topic.id);
        return (
          <Card key={step.id} style={styles.step}>
            <View style={styles.row}>
              <View style={[styles.num, percent === 100 && styles.done]}><Text style={styles.numText}>{index + 1}</Text></View>
              <View style={styles.flex}><Text style={styles.stepTitle}>{step.title}</Text><Text style={styles.stepMeta}>{step.estimatedHours}h · {percent}%</Text></View>
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: percent === 100 }} onPress={() => state.setLevel(progressKey(topic.id, step.id), percent === 100 ? 'not_started' : 'mastered')} style={styles.toggle}>
                <Ionicons name={percent === 100 ? 'checkbox' : 'square-outline'} size={20} color={percent === 100 ? colors.green : colors.muted} />
              </Pressable>
            </View>
            <ProgressBar value={percent} height={5} />
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 20 },
  backText: { color: colors.text, fontWeight: '800' },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  title: { color: colors.text, fontSize: 27, fontWeight: '900', lineHeight: 32, marginTop: 6 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 },
  summary: { marginTop: 18, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface2 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  score: { color: colors.text, fontSize: 31, fontWeight: '900', marginTop: 2 },
  meta: { color: colors.cyan, fontSize: 12, fontWeight: '800' },
  artifact: { marginTop: 14, backgroundColor: colors.primarySoft, borderColor: '#3F2B88' },
  artifactLabel: { color: colors.cyan, fontWeight: '900', fontSize: 11 },
  artifactText: { color: colors.text, fontSize: 12, lineHeight: 18, marginTop: 5 },
  section: { color: colors.text, fontWeight: '900', fontSize: 18, marginTop: 24, marginBottom: 10 },
  step: { marginBottom: 8, padding: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 },
  num: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: '#153A26' },
  numText: { color: colors.muted, fontWeight: '900', fontSize: 11 },
  flex: { flex: 1 },
  stepTitle: { color: colors.text, fontWeight: '800', fontSize: 13 },
  stepMeta: { color: colors.muted, fontSize: 10, marginTop: 3 },
  toggle: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }
});
