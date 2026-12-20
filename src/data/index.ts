import roadmapJson from './fde-roadmap.json';
import { Roadmap, RoadmapPhase, RoadmapSubtopic, RoadmapTopic } from '../lib/types';

type RoadmapInput = Omit<Roadmap, 'phases'> & {
  phases: Array<Omit<RoadmapPhase, 'topics'> & {
    topics: Array<Omit<RoadmapTopic, 'subtopics'> & { subtopics?: RoadmapSubtopic[] }>;
  }>;
};

const roadmapData = roadmapJson.roadmap as RoadmapInput;

export const roadmap: Roadmap = {
  ...roadmapData,
  phases: roadmapData.phases.map((phase) => ({
    ...phase,
    topics: phase.topics.map((topic) => ({
      ...topic,
      subtopics: topic.subtopics ?? []
    }))
  }))
};

export const allTopics = roadmap.phases.flatMap((phase) =>
  phase.topics.map((topic) => ({ phase, topic }))
);

export const allSubtopics = allTopics.flatMap(({ phase, topic }) =>
  topic.subtopics.map((subtopic) => ({ phase, topic, subtopic }))
);

export const totalSubtopics = allSubtopics.length;
