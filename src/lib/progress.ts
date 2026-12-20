import { allSubtopics, allTopics, roadmap } from '../data';
import { ProgressLevel } from './types';
import { AppState } from '../store/useAppStore';

export const levelPercent: Record<ProgressLevel, number> = {
  not_started: 0,
  learning: 25,
  practicing: 50,
  building: 75,
  mastered: 100
};

export function progressKey(topicId: string, subtopicId: string) {
  return `${topicId}::${subtopicId}`;
}

export function getPercent(state: Pick<AppState, 'progress'>, id: string) {
  return levelPercent[state.progress[id]?.level ?? 'not_started'];
}

export function getSubtopicPercent(state: Pick<AppState, 'progress'>, subtopicId: string, topicId?: string) {
  return getPercent(state, topicId ? progressKey(topicId, subtopicId) : subtopicId);
}

export function getTopicPercent(state: Pick<AppState, 'progress'>, topicId: string) {
  const item = allTopics.find(({ topic }) => topic.id === topicId);
  if (!item) return 0;
  if (!item.topic.subtopics.length) return getPercent(state, topicId);
  const total = item.topic.subtopics.reduce((sum, s) => sum + getSubtopicPercent(state, s.id, item.topic.id), 0);
  return Math.round(total / item.topic.subtopics.length);
}

export function getPhasePercent(state: Pick<AppState, 'progress'>, phaseId: string) {
  const phase = roadmap.phases.find((p) => p.id === phaseId);
  if (!phase || !phase.topics.length) return 0;
  const total = phase.topics.reduce((sum, t) => sum + getTopicPercent(state, t.id), 0);
  return Math.round(total / phase.topics.length);
}

export function getOverallPercent(state: Pick<AppState, 'progress'>) {
  if (!allSubtopics.length) return 0;
  const total = allSubtopics.reduce((sum, { topic, subtopic }) => sum + getSubtopicPercent(state, subtopic.id, topic.id), 0);
  return Math.round(total / allSubtopics.length);
}

export function getTimeSpentMinutes(state: Pick<AppState, 'progress'>) {
  return Object.values(state.progress).reduce((sum, item) => sum + (item.minutes ?? 0), 0);
}

export function getRemainingSubtopics(state: Pick<AppState, 'progress'>) {
  return allSubtopics.filter(({ topic, subtopic }) => getSubtopicPercent(state, subtopic.id, topic.id) < 100);
}

export function formatHours(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  const whole = Math.floor(hours);
  const mins = Math.round((hours - whole) * 60);
  return mins ? `${whole}h ${mins}m` : `${whole}h`;
}
