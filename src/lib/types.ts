export type ProgressLevel = 'not_started' | 'learning' | 'practicing' | 'building' | 'mastered';

export type RoadmapSubtopic = {
  id: string;
  title: string;
  estimatedHours: number;
  description?: string;
  mode?: string;
  diagnostic?: boolean;
  resources?: RoadmapResource[];
};

export type RoadmapResource = {
  type?: string;
  title: string;
  url: string;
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
  parallelTrack?: boolean;
  publicArtifact?: string;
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
  milestones: RoadmapMilestone[];
  designPrinciples?: string[];
  sourceReferences?: { id: string; name: string; url: string; role?: string }[];
  progressModel?: {
    levels: { id: ProgressLevel; label: string; percent: number }[];
    completionRule?: string;
    timeTracking?: string;
  };
};

export type RoadmapMilestone = {
  id: string;
  title: string;
  trigger: string;
};

export type ProgressEntry = {
  level: ProgressLevel;
  minutes: number;
  completedAt?: string;
};
