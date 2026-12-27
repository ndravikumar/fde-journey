import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { getRoadmapById } from '../../src/data';
import { colors } from '../../src/lib/theme';
import { formatHours, getMilestonePercent, getOverallPercent, getPhasePercent, getTimeSpentMinutes } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

export default function ProgressScreen() {
  const state = useAppStore();
  const activeRoadmap = getRoadmapById(state.activeRoadmapId);
  const overall = getOverallPercent(state, activeRoadmap);
  const spent = getTimeSpentMinutes(state);
  return (
    <Screen>
      <Text style={styles.title}>Progress</Text>
      <Text style={styles.subtitle}>See your progress across {activeRoadmap.phases.length} roadmap phases.</Text>
      <Card style={styles.scoreCard}><Text style={styles.label}>Overall readiness</Text><Text style={styles.score}>{overall}%</Text><ProgressBar value={overall} height={10} /><View style={styles.metaRow}><Text style={styles.muted}>{Math.round(spent / 60)}h spent</Text><Text style={styles.muted}>{formatHours(activeRoadmap.estimatedTotalHours)} plan</Text></View></Card>
      <Text style={styles.section}>Phases</Text>
      {activeRoadmap.phases.map((phase) => {
        const percent = getPhasePercent(state, phase.id, activeRoadmap);
        return <View key={phase.id} style={styles.phaseRow}><View style={styles.rowTop}><Text style={styles.phase}>{phase.title}</Text><Text style={styles.percent}>{percent}%</Text></View><ProgressBar value={percent} height={7} /></View>;
      })}
      <Text style={styles.section}>Milestones</Text>
      {activeRoadmap.milestones.map((milestone) => {
        const percent = getMilestonePercent(state, milestone, activeRoadmap);
        const complete = state.milestoneStates[milestone.id] ?? percent >= 100;
        return <Card key={milestone.id} style={styles.milestoneCard}>
          <View style={styles.rowTop}><Text style={styles.milestoneTitle}>{milestone.title}</Text><Text style={[styles.percent, complete && styles.complete]}>{complete ? 'Complete' : `${percent}%`}</Text></View>
          <ProgressBar value={percent} height={6} />
        </Card>;
      })}
      <Text style={styles.section}>Skills in this roadmap</Text>
      <Card style={styles.skillCard}><Text style={styles.skillHint}>{activeRoadmap.skills.join('  ·  ')}</Text></Card>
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
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 6 },
  phase: { color: colors.text, fontWeight: '800', fontSize: 13, flex: 1 },
  percent: { color: colors.primary, fontWeight: '900', fontSize: 12 },
  milestoneCard: { marginBottom: 8 },
  milestoneTitle: { color: colors.text, fontWeight: '800', fontSize: 13, flex: 1 },
  complete: { color: colors.green },
  skillCard: { marginBottom: 9 },
  skillHint: { color: colors.muted, fontSize: 11, lineHeight: 17 }
});
