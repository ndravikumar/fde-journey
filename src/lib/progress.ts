import { getRoadmapSubtopics, getRoadmapTopics, defaultRoadmap } from '../data';
import { ProgressLevel, Roadmap, RoadmapMilestone } from './types';
import type { AppState } from '../store/useAppStore';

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

export function getTopicPercent(state: Pick<AppState, 'progress'>, topicId: string, activeRoadmap: Roadmap = defaultRoadmap) {
  const item = getRoadmapTopics(activeRoadmap).find(({ topic }) => topic.id === topicId);
  if (!item) return 0;
  if (!item.topic.subtopics.length) return getPercent(state, topicId);
  const total = item.topic.subtopics.reduce((sum, subtopic) =>
    sum + getSubtopicPercent(state, subtopic.id, item.topic.id), 0);
  return Math.round(total / item.topic.subtopics.length);
}

export function getPhasePercent(state: Pick<AppState, 'progress'>, phaseId: string, activeRoadmap: Roadmap = defaultRoadmap) {
  const phase = activeRoadmap.phases.find((item) => item.id === phaseId);
  if (!phase || !phase.topics.length) return 0;
  const total = phase.topics.reduce((sum, topic) =>
    sum + getTopicPercent(state, topic.id, activeRoadmap), 0);
  return Math.round(total / phase.topics.length);
}

export function getOverallPercent(state: Pick<AppState, 'progress'>, activeRoadmap: Roadmap = defaultRoadmap) {
  const subtopics = getRoadmapSubtopics(activeRoadmap);
  if (!subtopics.length) return 0;
  const total = subtopics.reduce((sum, { topic, subtopic }) =>
    sum + getSubtopicPercent(state, subtopic.id, topic.id), 0);
  return Math.round(total / subtopics.length);
}

export function getTimeSpentMinutes(state: Pick<AppState, 'progress'>) {
  return Object.values(state.progress).reduce((sum, item) => sum + (item.minutes ?? 0), 0);
}

export function getRemainingSubtopics(state: Pick<AppState, 'progress'>, activeRoadmap: Roadmap = defaultRoadmap) {
  return getRoadmapSubtopics(activeRoadmap).filter(({ topic, subtopic }) =>
    getSubtopicPercent(state, subtopic.id, topic.id) < 100);
}

function normalizeTarget(value: string) {
  return value.toLowerCase().replace(/_/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-');
}

function getTargetPercent(state: Pick<AppState, 'progress'>, target: string, activeRoadmap: Roadmap): number | undefined {
  const normalized = normalizeTarget(target.trim());
  const phase = activeRoadmap.phases.find((item) =>
    normalizeTarget(item.id) === normalized || normalizeTarget(item.title) === normalized ||
    normalizeTarget(item.id).includes(normalized) || normalizeTarget(item.title).includes(normalized));
  if (phase) return getPhasePercent(state, phase.id, activeRoadmap);
  const topic = getRoadmapTopics(activeRoadmap).find(({ topic: item }) => normalizeTarget(item.id) === normalized);
  return topic ? getTopicPercent(state, topic.topic.id, activeRoadmap) : undefined;
}

function getMilestoneClausePercent(state: Pick<AppState, 'progress'>, clause: string, activeRoadmap: Roadmap) {
  const projectCount = clause.match(/at least\s+(\d+)\s+end-to-end projects? complete/i);
  if (projectCount) {
    const required = Number(projectCount[1]);
    const projects = getRoadmapTopics(activeRoadmap).filter(({ topic }) => /^project-\d+/.test(topic.id));
    const complete = projects.filter(({ topic }) => getTopicPercent(state, topic.id, activeRoadmap) === 100).length;
    return required ? Math.min(100, Math.round((complete / required) * 100)) : 100;
  }

  const completeMatch = clause.match(/^([\w-]+)\s+complete$/i);
  if (completeMatch) return getTargetPercent(state, completeMatch[1], activeRoadmap) ?? 0;

  const thresholdMatch = clause.match(/^(.+?)\s*(>=|==)\s*(\d+)%$/);
  if (thresholdMatch) {
    const threshold = Number(thresholdMatch[3]);
    const targets = thresholdMatch[1].split('+').map((item) => item.trim()).filter(Boolean);
    const percentages = targets.map((target) => getTargetPercent(state, target, activeRoadmap));
    if (!percentages.length || percentages.some((value) => value === undefined)) return 0;
    const actual = Math.min(...percentages as number[]);
    if (threshold <= 0) return 100;
    return Math.min(100, Math.round((actual / threshold) * 100));
  }

  if (/all core gates passed/i.test(clause)) {
    const coreTopics = getRoadmapTopics(activeRoadmap).filter(({ topic }) => topic.priority === 'core');
    if (coreTopics.length) {
      const total = coreTopics.reduce((sum, { topic }) => sum + getTopicPercent(state, topic.id, activeRoadmap), 0);
      return Math.round(total / coreTopics.length);
    }
  }
  return getOverallPercent(state, activeRoadmap);
}

export function getMilestonePercent(state: Pick<AppState, 'progress'>, milestone: RoadmapMilestone, activeRoadmap: Roadmap) {
  const clauses = milestone.trigger.split(/\s+and\s+/i).map((clause) => clause.trim()).filter(Boolean);
  if (!clauses.length) return 0;
  return Math.min(...clauses.map((clause) => getMilestoneClausePercent(state, clause, activeRoadmap)));
}

export function getMilestoneStates(state: Pick<AppState, 'progress'>, activeRoadmap: Roadmap) {
  return Object.fromEntries(activeRoadmap.milestones.map((milestone) => [
    milestone.id,
    getMilestonePercent(state, milestone, activeRoadmap) >= 100
  ]));
}

export function formatHours(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  const whole = Math.floor(hours);
  const mins = Math.round((hours - whole) * 60);
  return mins ? `${whole}h ${mins}m` : `${whole}h`;
}
