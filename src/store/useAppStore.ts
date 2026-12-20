import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { ProgressEntry, ProgressLevel } from '../lib/types';
import { roadmap } from '../data';

const STORAGE_KEY = 'fde-journey-state-v1';

export type AppState = {
  progress: Record<string, ProgressEntry>;
  dailyMinutes: number;
  streak: number;
  lastStudyDate?: string;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setLevel: (id: string, level: ProgressLevel) => void;
  addMinutes: (id: string, minutes: number) => void;
  setDailyMinutes: (minutes: number) => void;
  reset: () => Promise<void>;
  persist: () => Promise<void>;
};

export const useAppStore = create<AppState>((set, get) => ({
  progress: {},
  dailyMinutes: roadmap.recommendedDailyMinutes,
  streak: 0,
  hydrated: false,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({
          progress: parsed.progress ?? {},
          dailyMinutes: parsed.dailyMinutes ?? roadmap.recommendedDailyMinutes,
          streak: parsed.streak ?? 0,
          lastStudyDate: parsed.lastStudyDate,
          hydrated: true
        });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  setLevel: (id, level) => {
    const now = new Date().toISOString();
    const current = get().progress[id];
    set({
      progress: {
        ...get().progress,
        [id]: { level, minutes: current?.minutes ?? 0, completedAt: level === 'mastered' ? now : current?.completedAt }
      },
      streak: get().streak + (level === 'mastered' && current?.level !== 'mastered' ? 1 : 0),
      lastStudyDate: now.slice(0, 10)
    });
    void get().persist();
  },

  addMinutes: (id, minutes) => {
    const current = get().progress[id];
    set({
      progress: {
        ...get().progress,
        [id]: { level: current?.level ?? 'learning', minutes: (current?.minutes ?? 0) + minutes, completedAt: current?.completedAt }
      },
      lastStudyDate: new Date().toISOString().slice(0, 10)
    });
    void get().persist();
  },

  setDailyMinutes: (minutes) => {
    set({ dailyMinutes: Math.max(15, Math.min(480, minutes)) });
    void get().persist();
  },

  reset: async () => {
    set({ progress: {}, streak: 0, lastStudyDate: undefined });
    await AsyncStorage.removeItem(STORAGE_KEY);
  },

  persist: async () => {
    const { progress, dailyMinutes, streak, lastStudyDate } = get();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ progress, dailyMinutes, streak, lastStudyDate }));
  }
}));
