import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { SectionHeader } from '../../src/components/SectionHeader';
import { roadmap } from '../../src/data';
import { colors, radius } from '../../src/lib/theme';
import { formatHours, getOverallPercent, getPhasePercent, getRemainingSubtopics, getTimeSpentMinutes } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

export default function Dashboard() {
  const state = useAppStore();
  const percent = getOverallPercent(state);
  const spent = getTimeSpentMinutes(state);
  const remaining = getRemainingSubtopics(state);
  const activePhase = roadmap.phases.find((p) => getPhasePercent(state, p.id) < 100) ?? roadmap.phases[roadmap.phases.length - 1];
  const next = remaining[0];

  return (
    <Screen>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.eyebrow}>FDE JOURNEY</Text>
          <Text style={styles.title}>Become deployment-ready.</Text>
          <Text style={styles.subtitle}>Full-stack + AI + production + customer delivery.</Text>
        </View>
        <Pressable style={styles.iconBtn} onPress={() => router.push('/settings')}>
          <Ionicons name="settings-outline" size={21} color={colors.text} />
        </Pressable>
      </View>

      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>Overall readiness</Text>
            <Text style={styles.heroValue}>{percent}%</Text>
          </View>
          <View style={styles.heroBadge}><Ionicons name="flash" size={15} color={colors.yellow} /><Text style={styles.heroBadgeText}>{state.streak} streak</Text></View>
        </View>
        <ProgressBar value={percent} height={10} />
        <View style={styles.heroMeta}>
          <Text style={styles.muted}>{Math.round(spent / 60)}h studied</Text>
          <Text style={styles.muted}>{formatHours(roadmap.estimatedTotalHours)} total plan</Text>
        </View>
      </Card>

      <SectionHeader title="Continue" />
      <Card onPress={() => next ? router.push(`/topic/${next.topic.id}`) : router.push('/roadmap')}>
        <View style={styles.rowBetween}>
          <View style={styles.flex}>
            <Text style={styles.phase}>{activePhase.title}</Text>
            <Text style={styles.cardTitle}>{next?.subtopic.title ?? 'Explore your roadmap'}</Text>
            <Text style={styles.cardBody}>{next ? `${next.subtopic.estimatedHours}h estimated • ${next.topic.title}` : 'All current tasks complete.'}</Text>
          </View>
          <View style={styles.circle}><Ionicons name="arrow-forward" size={18} color={colors.text} /></View>
        </View>
      </Card>

      <SectionHeader title="Your path" action={`${roadmap.phases.length} phases`} />
      {roadmap.phases.slice(0, 4).map((phase) => {
        const p = getPhasePercent(state, phase.id);
        return (
          <Card key={phase.id} style={styles.phaseCard} onPress={() => router.push(`/roadmap?phase=${phase.id}`)}>
            <View style={styles.rowBetween}>
              <View style={styles.flex}><Text style={styles.cardTitle}>{phase.title}</Text><Text style={styles.cardBody}>{phase.topics.length} topics • {formatHours(phase.estimatedHours)}</Text></View>
              <Text style={styles.percent}>{p}%</Text>
            </View>
            <ProgressBar value={p} />
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 },
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: '900', letterSpacing: 1.6, marginBottom: 6 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900', maxWidth: 300, lineHeight: 33 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 6, maxWidth: 315, lineHeight: 19 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  hero: { padding: 18, marginBottom: 22, backgroundColor: colors.surface2, borderColor: '#323A58' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  heroValue: { color: colors.text, fontSize: 42, fontWeight: '900', marginTop: 2 },
  heroBadge: { flexDirection: 'row', gap: 5, alignItems: 'center', backgroundColor: '#27241A', paddingVertical: 7, paddingHorizontal: 10, borderRadius: radius.pill },
  heroBadgeText: { color: colors.yellow, fontWeight: '800', fontSize: 12 },
  heroMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  muted: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  phase: { color: colors.cyan, fontSize: 12, fontWeight: '800', marginBottom: 4 },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  cardBody: { color: colors.muted, fontSize: 12, marginTop: 5, lineHeight: 17 },
  circle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  phaseCard: { marginBottom: 10, paddingVertical: 14 },
  percent: { color: colors.text, fontWeight: '900', fontSize: 13 }
});
