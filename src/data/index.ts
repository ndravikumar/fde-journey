import fdeRoadmapJson from './fde-roadmap.json';
import srFeFsAiRoadmapJson from './sr-fe-fs-ai-roadmap.json';
import { Roadmap, RoadmapPhase, RoadmapSubtopic, RoadmapTopic } from '../lib/types';

type RoadmapInput = Omit<Roadmap, 'phases'> & {
  phases: Array<Omit<RoadmapPhase, 'topics'> & {
    topics: Array<Omit<RoadmapTopic, 'subtopics'> & { subtopics?: RoadmapSubtopic[] }>;
  }>;
};

function normalizeRoadmap(input: { roadmap: RoadmapInput }): Roadmap {
  const roadmapData = input.roadmap;
  return {
    ...roadmapData,
    phases: roadmapData.phases.map((phase) => ({
      ...phase,
      topics: phase.topics.map((topic) => ({
        ...topic,
        subtopics: (topic.subtopics ?? []).map((subtopic) => ({
          ...subtopic,
          resources: subtopic.resources ?? []
        }))
      }))
    }))
  };
}

export const roadmapRegistry: Roadmap[] = [
  normalizeRoadmap(fdeRoadmapJson as { roadmap: RoadmapInput }),
  normalizeRoadmap(srFeFsAiRoadmapJson as { roadmap: RoadmapInput })
];

export const roadmaps = roadmapRegistry;
export const defaultRoadmap = roadmapRegistry[0];
export const roadmap = defaultRoadmap;

export function getRoadmapById(id: string) {
  return roadmapRegistry.find((item) => item.id === id) ?? defaultRoadmap;
}

export function getRoadmapTopics(activeRoadmap: Roadmap) {
  return activeRoadmap.phases.flatMap((phase) =>
    phase.topics.map((topic) => ({ phase, topic }))
  );
}

export function getRoadmapSubtopics(activeRoadmap: Roadmap) {
  return getRoadmapTopics(activeRoadmap).flatMap(({ phase, topic }) =>
    topic.subtopics.map((subtopic) => ({ phase, topic, subtopic }))
  );
}

export const allTopics = getRoadmapTopics(defaultRoadmap);
export const allSubtopics = getRoadmapSubtopics(defaultRoadmap);
export const totalSubtopics = allSubtopics.length;
