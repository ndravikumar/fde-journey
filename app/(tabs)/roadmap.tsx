import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { getRoadmapById } from '../../src/data';
import { colors } from '../../src/lib/theme';
import { formatHours, getPhasePercent, getSubtopicPercent, getTopicPercent } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

export default function RoadmapScreen() {
  const state = useAppStore();
  const activeRoadmap = getRoadmapById(state.activeRoadmapId);
  const params = useLocalSearchParams<{ phase?: string }>();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(params.phase ?? activeRoadmap.phases[0]?.id ?? null);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const filtered = useMemo(() => query.trim().toLowerCase(), [query]);

  useEffect(() => {
    setExpanded(params.phase ?? activeRoadmap.phases[0]?.id ?? null);
    setExpandedTopic(null);
    setQuery('');
  }, [state.activeRoadmapId, params.phase]);

  return (
    <Screen>
      <Text style={styles.title}>Roadmap</Text>
      <Text style={styles.subtitle}>{formatHours(activeRoadmap.estimatedTotalHours)} total · {activeRoadmap.recommendedDailyMinutes} min/day · {activeRoadmap.recommendedWeeklyDays} days/week</Text>
      <View style={styles.searchWrap}><Ionicons name="search" size={18} color={colors.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="Search topics" placeholderTextColor={colors.muted} style={styles.search} /></View>
      {activeRoadmap.phases.map((phase, index) => {
        const phaseProgress = getPhasePercent(state, phase.id, activeRoadmap);
        const open = expanded === phase.id;
        const topics = filtered ? phase.topics.filter((topic) => `${topic.title} ${phase.title}`.toLowerCase().includes(filtered) || topic.subtopics.some((subtopic) => subtopic.title.toLowerCase().includes(filtered))) : phase.topics;
        if (filtered && !topics.length) return null;
        return (
          <View key={phase.id} style={{ marginBottom: 12 }}>
            <Pressable onPress={() => setExpanded(open ? null : phase.id)} style={styles.phaseHeader}>
              <View style={styles.number}><Text style={styles.numberText}>{index + 1}</Text></View>
              <View style={styles.phaseInfo}><Text style={styles.phaseTitle}>{phase.title}</Text><Text style={styles.phaseMeta}>{phase.topics.length} topics · {formatHours(phase.estimatedHours)}</Text></View>
              <Text style={styles.percent}>{phaseProgress}%</Text>
              <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </Pressable>
            {open && topics.map((topic) => {
              const percent = getTopicPercent(state, topic.id, activeRoadmap);
              const topicOpen = expandedTopic === topic.id;
              return (
                <Card key={topic.id} style={styles.topicCard}>
                  <View style={styles.row}>
                    <Pressable style={styles.topicInfo} onPress={() => router.push(`/topic/${topic.id}`)}>
                      <Text style={styles.topicTitle}>{topic.title}</Text>
                      <Text style={styles.topicMeta}>{topic.subtopics.length} subtopics · {formatHours(topic.estimatedHours)}</Text>
                      <View style={styles.badges}>
                        {topic.mode === 'diagnostic' && <Text style={styles.diagnosticBadge}>Diagnostic</Text>}
                        {topic.parallelTrack && <Text style={styles.parallelBadge}>Parallel track</Text>}
                      </View>
                    </Pressable>
                    <Text style={styles.topicPercent}>{percent}%</Text>
                    <Pressable accessibilityRole="button" accessibilityLabel={`${topicOpen ? 'Collapse' : 'Expand'} ${topic.title}`} onPress={() => setExpandedTopic(topicOpen ? null : topic.id)} style={styles.topicExpand}>
                      <Ionicons name={topicOpen ? 'chevron-up' : 'chevron-down'} size={17} color={colors.muted} />
                    </Pressable>
                  </View>
                  <ProgressBar value={percent} />
                  {topicOpen && <View style={styles.subtopicList}>
                    {topic.subtopics.map((subtopic) => <Pressable key={subtopic.id} style={styles.subtopicRow} onPress={() => router.push(`/topic/${topic.id}`)}>
                      <Text style={styles.subtopicTitle}>{subtopic.title}</Text>
                      <Text style={styles.subtopicPercent}>{getSubtopicPercent(state, subtopic.id, topic.id)}%</Text>
                    </Pressable>)}
                    <Pressable style={styles.openTopic} onPress={() => router.push(`/topic/${topic.id}`)}><Text style={styles.openTopicText}>Open topic details</Text><Ionicons name="arrow-forward" size={14} color={colors.cyan} /></Pressable>
                  </View>}
                </Card>
              );
            })}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5, marginBottom: 18 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, marginBottom: 18 },
  search: { flex: 1, color: colors.text, height: 46, fontSize: 14 },
  phaseHeader: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 7 },
  number: { width: 31, height: 31, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.primary },
  numberText: { color: colors.primary, fontWeight: '900', fontSize: 12 },
  phaseInfo: { flex: 1 },
  phaseTitle: { color: colors.text, fontWeight: '900', fontSize: 16 },
  phaseMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  percent: { color: colors.text, fontWeight: '900', fontSize: 12 },
  topicCard: { marginTop: 8, padding: 14, marginLeft: 42 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  flex: { flex: 1 },
  topicInfo: { flex: 1 },
  topicExpand: { padding: 5 },
  topicTitle: { color: colors.text, fontWeight: '800', fontSize: 14, lineHeight: 19 },
  topicMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 6 },
  diagnosticBadge: { color: colors.cyan, backgroundColor: '#102A34', paddingHorizontal: 7, paddingVertical: 3, overflow: 'hidden', borderRadius: 999, fontSize: 9, fontWeight: '800' },
  parallelBadge: { color: colors.yellow, backgroundColor: '#27241A', paddingHorizontal: 7, paddingVertical: 3, overflow: 'hidden', borderRadius: 999, fontSize: 9, fontWeight: '800' },
  topicPercent: { color: colors.primary, fontWeight: '900', fontSize: 12 },
  subtopicList: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12, paddingTop: 7 },
  subtopicRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingVertical: 7 },
  subtopicTitle: { color: colors.muted, fontSize: 11, lineHeight: 16, flex: 1 },
  subtopicPercent: { color: colors.cyan, fontSize: 10, fontWeight: '800' },
  openTopic: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingVertical: 8 },
  openTopicText: { color: colors.cyan, fontSize: 11, fontWeight: '800' }
});
