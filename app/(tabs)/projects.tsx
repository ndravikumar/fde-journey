import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { roadmap } from '../../src/data';
import { colors } from '../../src/lib/theme';
import { getTopicPercent } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

export default function ProjectsScreen() {
  const state = useAppStore();
  const phase = roadmap.phases.find((p) => p.id === 'projects-interview');
  const projects = phase?.topics.filter((t) => t.id.startsWith('project-')) ?? [];
  return (
    <Screen>
      <Text style={styles.title}>Projects</Text>
      <Text style={styles.subtitle}>Build proof, not just knowledge.</Text>
      <Card style={styles.intro}><Text style={styles.introTitle}>FDE rule</Text><Text style={styles.introBody}>Every project should move from discovery → design → build → evaluate → production → handoff.</Text></Card>
      {projects.map((project, index) => {
        const p = getTopicPercent(state, project.id);
        return <Card key={project.id} onPress={() => router.push(`/project/${project.id}`)} style={styles.card}>
          <View style={styles.row}><View style={styles.badge}><Text style={styles.badgeText}>0{index + 1}</Text></View><View style={styles.flex}><Text style={styles.cardTitle}>{project.title.replace(/^Project: /, '')}</Text><Text style={styles.meta}>{project.subtopics.length} delivery steps • {project.estimatedHours}h</Text></View><Text style={styles.percent}>{p}%</Text></View>
          <ProgressBar value={p} />
        </Card>;
      })}
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5, marginBottom: 18 },
  intro: { backgroundColor: colors.primarySoft, borderColor: '#3F2B88', marginBottom: 14 },
  introTitle: { color: colors.primary, fontWeight: '900', fontSize: 13 },
  introBody: { color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 5 },
  card: { marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  badge: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.cyan, fontWeight: '900' },
  flex: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  meta: { color: colors.muted, fontSize: 11, marginTop: 4 },
  percent: { color: colors.text, fontWeight: '900', fontSize: 12 }
});
