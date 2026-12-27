import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { defaultRoadmap, getRoadmapById, roadmapRegistry } from '../data';
import { getMilestoneStates } from '../lib/progress';
import { ProgressEntry, ProgressLevel } from '../lib/types';

const LEGACY_STORAGE_KEY = 'fde-journey-state-v1';
const ACTIVE_ROADMAP_KEY = 'roadmap-active-selection-v1';
const storageKeyFor = (roadmapId: string) => `roadmap-progress:${roadmapId}`;

export type RoadmapProgressState = {
  progress: Record<string, ProgressEntry>;
  completedSubtopics: string[];
  milestoneStates: Record<string, boolean>;
  dailyMinutes: number;
  streak: number;
  lastStudyDate?: string;
};

function createEmptyRoadmapState(roadmapId: string): RoadmapProgressState {
  const activeRoadmap = getRoadmapById(roadmapId);
  return {
    progress: {},
    completedSubtopics: [],
    milestoneStates: getMilestoneStates({ progress: {} }, activeRoadmap),
    dailyMinutes: activeRoadmap.recommendedDailyMinutes,
    streak: 0
  };
}

function parseRoadmapState(raw: string | null, roadmapId: string): RoadmapProgressState {
  const empty = createEmptyRoadmapState(roadmapId);
  if (!raw) return empty;
  try {
    const parsed = JSON.parse(raw) as Partial<RoadmapProgressState>;
    const progress = parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {};
    const completedSubtopics = Array.isArray(parsed.completedSubtopics)
      ? parsed.completedSubtopics
      : Object.entries(progress).filter(([, entry]) => entry?.level === 'mastered').map(([id]) => id);
    return {
      progress,
      completedSubtopics,
      milestoneStates: parsed.milestoneStates ?? getMilestoneStates({ progress }, getRoadmapById(roadmapId)),
      dailyMinutes: parsed.dailyMinutes ?? empty.dailyMinutes,
      streak: parsed.streak ?? 0,
      lastStudyDate: parsed.lastStudyDate
    };
  } catch {
    return empty;
  }
}

function activeStateFields(roadmapState: RoadmapProgressState) {
  return {
    progress: roadmapState.progress,
    completedSubtopics: roadmapState.completedSubtopics,
    milestoneStates: roadmapState.milestoneStates,
    dailyMinutes: roadmapState.dailyMinutes,
    streak: roadmapState.streak,
    lastStudyDate: roadmapState.lastStudyDate
  };
}

export type AppState = RoadmapProgressState & {
  activeRoadmapId: string;
  selectedRoadmapId: string | null;
  roadmapStates: Record<string, RoadmapProgressState>;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  selectRoadmap: (id: string) => void;
  showPathSelector: () => void;
  setLevel: (id: string, level: ProgressLevel) => void;
  addMinutes: (id: string, minutes: number) => void;
  setDailyMinutes: (minutes: number) => void;
  reset: () => Promise<void>;
  persist: () => Promise<void>;
};

export const useAppStore = create<AppState>((set, get) => ({
  ...createEmptyRoadmapState(defaultRoadmap.id),
  activeRoadmapId: defaultRoadmap.id,
  selectedRoadmapId: null,
  roadmapStates: Object.fromEntries(roadmapRegistry.map((item) => [item.id, createEmptyRoadmapState(item.id)])),
  hydrated: false,

  hydrate: async () => {
    try {
      const [storedStates, legacyRaw, selectedRoadmapId] = await Promise.all([
        Promise.all(roadmapRegistry.map(async (item) => [item.id, await AsyncStorage.getItem(storageKeyFor(item.id))] as const)),
        AsyncStorage.getItem(LEGACY_STORAGE_KEY),
        AsyncStorage.getItem(ACTIVE_ROADMAP_KEY)
      ]);
      const storedById = Object.fromEntries(storedStates) as Record<string, string | null>;
      if (!storedById[defaultRoadmap.id] && legacyRaw) {
        storedById[defaultRoadmap.id] = legacyRaw;
        await AsyncStorage.setItem(storageKeyFor(defaultRoadmap.id), legacyRaw);
        await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
      }

      const roadmapStates = Object.fromEntries(roadmapRegistry.map((item) => [
        item.id,
        parseRoadmapState(storedById[item.id], item.id)
      ])) as Record<string, RoadmapProgressState>;
      const activeRoadmapId = roadmapRegistry.some((item) => item.id === selectedRoadmapId)
        ? selectedRoadmapId as string
        : defaultRoadmap.id;
      const selected = roadmapRegistry.some((item) => item.id === selectedRoadmapId) ? activeRoadmapId : null;
      set({
        ...activeStateFields(roadmapStates[activeRoadmapId]),
        activeRoadmapId,
        selectedRoadmapId: selected,
        roadmapStates,
        hydrated: true
      });
    } catch {
      set({ hydrated: true });
    }
  },

  selectRoadmap: (id) => {
    if (!roadmapRegistry.some((item) => item.id === id)) return;
    const roadmapStates = get().roadmapStates;
    const roadmapState = roadmapStates[id] ?? createEmptyRoadmapState(id);
    set({ ...activeStateFields(roadmapState), activeRoadmapId: id, selectedRoadmapId: id });
    void AsyncStorage.setItem(ACTIVE_ROADMAP_KEY, id);
  },

  showPathSelector: () => {
    set({ selectedRoadmapId: null });
    void AsyncStorage.removeItem(ACTIVE_ROADMAP_KEY);
  },

  setLevel: (id, level) => {
    const state = get();
    const activeRoadmap = getRoadmapById(state.activeRoadmapId);
    const now = new Date().toISOString();
    const current = state.progress[id];
    const progress = {
      ...state.progress,
      [id]: {
        level,
        minutes: current?.minutes ?? 0,
        completedAt: level === 'mastered' ? now : current?.completedAt
      }
    };
    const completedSubtopics = level === 'mastered'
      ? Array.from(new Set([...state.completedSubtopics, id]))
      : state.completedSubtopics.filter((item) => item !== id);
    const roadmapState: RoadmapProgressState = {
      ...activeStateFields(state),
      progress,
      completedSubtopics,
      streak: state.streak + (level === 'mastered' && current?.level !== 'mastered' ? 1 : 0),
      lastStudyDate: now.slice(0, 10),
      milestoneStates: getMilestoneStates({ progress }, activeRoadmap)
    };
    set({ ...activeStateFields(roadmapState), roadmapStates: { ...state.roadmapStates, [state.activeRoadmapId]: roadmapState } });
    void get().persist();
  },

  addMinutes: (id, minutes) => {
    const state = get();
    const current = state.progress[id];
    const progress = {
      ...state.progress,
      [id]: {
        level: current?.level ?? 'learning',
        minutes: (current?.minutes ?? 0) + minutes,
        completedAt: current?.completedAt
      }
    };
    const roadmapState: RoadmapProgressState = {
      ...activeStateFields(state),
      progress,
      lastStudyDate: new Date().toISOString().slice(0, 10),
      milestoneStates: getMilestoneStates({ progress }, getRoadmapById(state.activeRoadmapId))
    };
    set({ ...activeStateFields(roadmapState), roadmapStates: { ...state.roadmapStates, [state.activeRoadmapId]: roadmapState } });
    void get().persist();
  },

  setDailyMinutes: (minutes) => {
    const state = get();
    const roadmapState = { ...activeStateFields(state), dailyMinutes: Math.max(15, Math.min(480, minutes)) };
    set({ ...activeStateFields(roadmapState), roadmapStates: { ...state.roadmapStates, [state.activeRoadmapId]: roadmapState } });
    void get().persist();
  },

  reset: async () => {
    const state = get();
    const roadmapState = createEmptyRoadmapState(state.activeRoadmapId);
    set({ ...activeStateFields(roadmapState), roadmapStates: { ...state.roadmapStates, [state.activeRoadmapId]: roadmapState } });
    await AsyncStorage.removeItem(storageKeyFor(state.activeRoadmapId));
  },

  persist: async () => {
    const state = get();
    const roadmapState: RoadmapProgressState = activeStateFields(state);
    await AsyncStorage.setItem(storageKeyFor(state.activeRoadmapId), JSON.stringify(roadmapState));
    set({ roadmapStates: { ...get().roadmapStates, [state.activeRoadmapId]: roadmapState } });
  }
}));
