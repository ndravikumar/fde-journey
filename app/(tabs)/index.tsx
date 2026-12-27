import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { SectionHeader } from '../../src/components/SectionHeader';
import { roadmapRegistry, getRoadmapById } from '../../src/data';
import { colors, radius } from '../../src/lib/theme';
import { formatHours, getOverallPercent, getPhasePercent, getRemainingSubtopics, getTimeSpentMinutes } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

function PathSelector() {
  const state = useAppStore();
  const { width } = useWindowDimensions();

  return (
    <Screen>
      <View style={styles.selectorIntro}>
        <Text style={styles.eyebrow}>CHOOSE YOUR ROADMAP</Text>
        <Text style={styles.selectorTitle}>Pick a path to continue.</Text>
        <Text style={styles.subtitle}>Your progress stays saved separately for each roadmap.</Text>
      </View>
      <View style={[styles.pathGrid, width >= 760 && styles.pathGridWide]}>
        {roadmapRegistry.map((item, pathIndex) => {
          const saved = state.roadmapStates[item.id];
          const percent = getOverallPercent({ progress: saved?.progress ?? {} }, item);
          return (
            <Card key={item.id} style={[styles.pathCard, width >= 760 && styles.pathCardWide]} onPress={() => state.selectRoadmap(item.id)}>
              <View style={styles.pathTop}>
                <View style={styles.pathIcon}><Ionicons name={pathIndex === 0 ? 'rocket-outline' : 'layers-outline'} size={22} color={colors.cyan} /></View>
                <Text style={styles.pathPercent}>{percent}%</Text>
              </View>
              <Text style={styles.pathTitle}>{item.title}</Text>
              <Text style={styles.pathSubtitle}>{item.subtitle}</Text>
              <View style={styles.pathMeta}>
                <View style={styles.metaItem}><Text style={styles.metaLabel}>Total plan</Text><Text style={styles.metaValue}>{formatHours(item.estimatedTotalHours)}</Text></View>
                <View style={styles.metaItem}><Text style={styles.metaLabel}>Daily pace</Text><Text style={styles.metaValue}>{item.recommendedDailyMinutes} min/day</Text></View>
                <View style={styles.metaItem}><Text style={styles.metaLabel}>Weekly pace</Text><Text style={styles.metaValue}>{item.recommendedWeeklyDays} days/wk</Text></View>
              </View>
              <ProgressBar value={percent} height={8} />
              <View style={styles.openPath}><Text style={styles.openPathText}>Open roadmap</Text><Ionicons name="arrow-forward" size={17} color={colors.text} /></View>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

function Dashboard() {
  const state = useAppStore();
  const activeRoadmap = getRoadmapById(state.activeRoadmapId);
  const percent = getOverallPercent(state, activeRoadmap);
  const spent = getTimeSpentMinutes(state);
  const remaining = getRemainingSubtopics(state, activeRoadmap);
  const activePhase = activeRoadmap.phases.find((phase) => getPhasePercent(state, phase.id, activeRoadmap) < 100) ?? activeRoadmap.phases[activeRoadmap.phases.length - 1];
  const next = remaining[0];

  return (
    <Screen>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.eyebrow}>{activeRoadmap.title.toUpperCase()}</Text>
          <Text style={styles.title}>Keep building momentum.</Text>
          <Text style={styles.subtitle}>{activeRoadmap.subtitle}</Text>
        </View>
        <Pressable style={styles.iconBtn} onPress={() => router.push('/settings')}>
          <Ionicons name="settings-outline" size={21} color={colors.text} />
        </Pressable>
      </View>

      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View><Text style={styles.heroLabel}>Overall readiness</Text><Text style={styles.heroValue}>{percent}%</Text></View>
          <View style={styles.heroBadge}><Ionicons name="flash" size={15} color={colors.yellow} /><Text style={styles.heroBadgeText}>{state.streak} streak</Text></View>
        </View>
        <ProgressBar value={percent} height={10} />
        <View style={styles.heroMeta}><Text style={styles.muted}>{Math.round(spent / 60)}h studied</Text><Text style={styles.muted}>{formatHours(activeRoadmap.estimatedTotalHours)} total plan</Text></View>
      </Card>

      <SectionHeader title="Continue" />
      <Card onPress={() => next ? router.push(`/topic/${next.topic.id}`) : router.push('/roadmap')}>
        <View style={styles.rowBetween}>
          <View style={styles.flex}>
            <Text style={styles.phase}>{activePhase?.title ?? 'Roadmap complete'}</Text>
            <Text style={styles.cardTitle}>{next?.subtopic.title ?? 'Explore your roadmap'}</Text>
            <Text style={styles.cardBody}>{next ? `${next.subtopic.estimatedHours}h estimated · ${next.topic.title}` : 'All current tasks complete.'}</Text>
          </View>
          <View style={styles.circle}><Ionicons name="arrow-forward" size={18} color={colors.text} /></View>
        </View>
      </Card>

      <SectionHeader title="Your path" action={`${activeRoadmap.phases.length} phases`} />
      {activeRoadmap.phases.slice(0, 4).map((phase) => {
        const phasePercent = getPhasePercent(state, phase.id, activeRoadmap);
        return (
          <Card key={phase.id} style={styles.phaseCard} onPress={() => router.push(`/roadmap?phase=${phase.id}`)}>
            <View style={styles.rowBetween}><View style={styles.flex}><Text style={styles.cardTitle}>{phase.title}</Text><Text style={styles.cardBody}>{phase.topics.length} topics · {formatHours(phase.estimatedHours)}</Text></View><Text style={styles.percent}>{phasePercent}%</Text></View>
            <ProgressBar value={phasePercent} />
          </Card>
        );
      })}
    </Screen>
  );
}

export default function HomeScreen() {
  const hydrated = useAppStore((state) => state.hydrated);
  const selectedRoadmapId = useAppStore((state) => state.selectedRoadmapId);
  if (!hydrated) return <Screen><Text style={styles.loading}>Loading saved progress…</Text></Screen>;
  return selectedRoadmapId ? <Dashboard /> : <PathSelector />;
}

const styles = StyleSheet.create({
  selectorIntro: { marginBottom: 22 },
  loading: { color: colors.muted, fontSize: 13, fontWeight: '700', paddingVertical: 18 },
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: '900', letterSpacing: 1.6, marginBottom: 6 },
  selectorTitle: { color: colors.text, fontSize: 31, fontWeight: '900', maxWidth: 500, lineHeight: 37 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 6, maxWidth: 500, lineHeight: 19 },
  pathGrid: { gap: 12 },
  pathGridWide: { flexDirection: 'row', alignItems: 'stretch' },
  pathCard: { flex: 1, padding: 18 },
  pathCardWide: { maxWidth: '50%' },
  pathTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  pathIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  pathPercent: { color: colors.cyan, fontSize: 15, fontWeight: '900' },
  pathTitle: { color: colors.text, fontSize: 20, fontWeight: '900', lineHeight: 25 },
  pathSubtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 7, minHeight: 37 },
  pathMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 15, marginVertical: 16 },
  metaItem: { minWidth: 82 },
  metaLabel: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  metaValue: { color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 3 },
  openPath: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  openPathText: { color: colors.text, fontSize: 13, fontWeight: '800' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900', maxWidth: 300, lineHeight: 33 },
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
