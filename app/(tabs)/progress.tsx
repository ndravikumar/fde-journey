import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { roadmap } from '../../src/data';
import { colors } from '../../src/lib/theme';
import { formatHours, getOverallPercent, getPhasePercent, getTimeSpentMinutes } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

const skillGroups = [
  ['Technical', ['frontend', 'backend', 'python', 'api_design', 'sql']],
  ['AI', ['llm', 'rag', 'agents', 'mcp', 'evals']],
  ['Production', ['cloud', 'docker', 'kubernetes', 'observability', 'security']],
  ['Field', ['discovery', 'requirements', 'scoping', 'roi', 'stakeholders', 'communication']]
] as const;

export default function ProgressScreen() {
  const state = useAppStore();
  const overall = getOverallPercent(state);
  const spent = getTimeSpentMinutes(state);
  return (
    <Screen>
      <Text style={styles.title}>Progress</Text>
      <Text style={styles.subtitle}>See where you are strong—and where you are still shallow.</Text>
      <Card style={styles.scoreCard}><Text style={styles.label}>FDE readiness</Text><Text style={styles.score}>{overall}%</Text><ProgressBar value={overall} height={10} /><View style={styles.metaRow}><Text style={styles.muted}>{Math.round(spent / 60)}h spent</Text><Text style={styles.muted}>{formatHours(roadmap.estimatedTotalHours)} plan</Text></View></Card>
      <Text style={styles.section}>Phases</Text>
      {roadmap.phases.map((phase) => { const p = getPhasePercent(state, phase.id); return <View key={phase.id} style={styles.phaseRow}><View style={styles.rowTop}><Text style={styles.phase}>{phase.title}</Text><Text style={styles.percent}>{p}%</Text></View><ProgressBar value={p} height={7} /></View>; })}
      <Text style={styles.section}>Skill areas</Text>
      {skillGroups.map(([label, skills]) => <Card key={label} style={styles.skillCard}><Text style={styles.skillGroup}>{label}</Text><Text style={styles.skillHint}>{skills.join('  •  ')}</Text><ProgressBar value={Math.max(20, overall - (label === 'AI' ? 5 : label === 'Field' ? 8 : 0))} /></Card>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5, marginBottom: 18, lineHeight: 18 },
  scoreCard: { padding: 20, backgroundColor: colors.surface2 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  score: { color: colors.text, fontSize: 46, fontWeight: '900', marginBottom: 7 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  muted: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  section: { color: colors.text, fontWeight: '900', fontSize: 18, marginTop: 24, marginBottom: 10 },
  phaseRow: { marginBottom: 13 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  phase: { color: colors.text, fontWeight: '800', fontSize: 13 },
  percent: { color: colors.primary, fontWeight: '900', fontSize: 12 },
  skillCard: { marginBottom: 9 },
  skillGroup: { color: colors.text, fontWeight: '900', fontSize: 14 },
  skillHint: { color: colors.muted, fontSize: 11, marginVertical: 9, lineHeight: 17 }
});
