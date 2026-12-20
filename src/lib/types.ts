export type ProgressLevel = 'not_started' | 'learning' | 'practicing' | 'building' | 'mastered';

export type RoadmapSubtopic = {
  id: string;
  title: string;
  estimatedHours: number;
  description?: string;
  mode?: string;
  diagnostic?: boolean;
};

export type RoadmapTopic = {
  id: string;
  title: string;
  estimatedHours: number;
  purpose?: string;
  mode?: string;
  priority?: string;
  skills?: string[];
  prerequisites?: string[];
  subtopics: RoadmapSubtopic[];
};

export type RoadmapPhase = {
  id: string;
  title: string;
  estimatedHours: number;
  purpose?: string;
  topics: RoadmapTopic[];
};

export type Roadmap = {
  id: string;
  title: string;
  subtitle: string;
  version: string;
  estimatedTotalHours: number;
  recommendedDailyMinutes: number;
  recommendedWeeklyDays: number;
  audience: string;
  skills: string[];
  phases: RoadmapPhase[];
  milestones: { id: string; title: string; trigger: string }[];
};

export type ProgressEntry = {
  level: ProgressLevel;
  minutes: number;
  completedAt?: string;
};
