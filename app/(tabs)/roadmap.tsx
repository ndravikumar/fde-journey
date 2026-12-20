import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../src/components/Card';
import { ProgressBar } from '../../src/components/ProgressBar';
import { Screen } from '../../src/components/Screen';
import { roadmap } from '../../src/data';
import { colors, radius } from '../../src/lib/theme';
import { formatHours, getPhasePercent, getTopicPercent } from '../../src/lib/progress';
import { useAppStore } from '../../src/store/useAppStore';

export default function RoadmapScreen() {
  const state = useAppStore();
  const params = useLocalSearchParams<{ phase?: string }>();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(params.phase ?? roadmap.phases[0].id);
  const filtered = useMemo(() => query.trim().toLowerCase(), [query]);

  return (
    <Screen>
      <Text style={styles.title}>Roadmap</Text>
      <Text style={styles.subtitle}>581h planning roadmap, adapted for experienced engineers.</Text>
      <View style={styles.searchWrap}><Ionicons name="search" size={18} color={colors.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="Search topics" placeholderTextColor={colors.muted} style={styles.search} /></View>
      {roadmap.phases.map((phase, index) => {
        const phaseProgress = getPhasePercent(state, phase.id);
        const open = expanded === phase.id;
        const topics = filtered ? phase.topics.filter((t) => `${t.title} ${phase.title}`.toLowerCase().includes(filtered) || t.subtopics.some(s => s.title.toLowerCase().includes(filtered))) : phase.topics;
        if (filtered && !topics.length) return null;
        return (
          <View key={phase.id} style={{ marginBottom: 12 }}>
            <Pressable onPress={() => setExpanded(open ? null : phase.id)} style={styles.phaseHeader}>
              <View style={styles.number}><Text style={styles.numberText}>{index + 1}</Text></View>
              <View style={styles.phaseInfo}><Text style={styles.phaseTitle}>{phase.title}</Text><Text style={styles.phaseMeta}>{phase.topics.length} topics • {formatHours(phase.estimatedHours)}</Text></View>
              <Text style={styles.percent}>{phaseProgress}%</Text>
              <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </Pressable>
            {open && topics.map((topic) => {
              const p = getTopicPercent(state, topic.id);
              return (
                <Card key={topic.id} onPress={() => router.push(`/topic/${topic.id}`)} style={styles.topicCard}>
                  <View style={styles.row}>
                    <View style={styles.flex}><Text style={styles.topicTitle}>{topic.title}</Text><Text style={styles.topicMeta}>{topic.subtopics.length} subtopics • {formatHours(topic.estimatedHours)}</Text></View>
                    <Text style={styles.topicPercent}>{p}%</Text>
                  </View>
                  <ProgressBar value={p} />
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
  topicTitle: { color: colors.text, fontWeight: '800', fontSize: 14, lineHeight: 19 },
  topicMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  topicPercent: { color: colors.primary, fontWeight: '900', fontSize: 12 }
});
