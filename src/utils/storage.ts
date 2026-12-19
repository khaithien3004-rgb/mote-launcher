import type { SessionRecord, TimerSettings } from '../types';

const SETTINGS_KEY = 'c4_study_settings_v1';
const HISTORY_KEY = 'c4_study_history_v1';

export const DEFAULT_SETTINGS: TimerSettings = {
  studyMinutes: 25,
  studyTestSeconds: null,
  breakMinutes: 5,
  penaltyMinutes: 10,
  wireCount: 4,
  safeWireCount: 1,
  taskLabel: 'Tập trung học bài',
  soundEnabled: true,
};

export function loadSettings(): TimerSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<TimerSettings>;
    const wireCount: 3 | 4 | 5 =
      parsed.wireCount === 3 || parsed.wireCount === 4 || parsed.wireCount === 5
        ? parsed.wireCount
        : 4;
    const safeWireCount: 1 | 2 = parsed.safeWireCount === 2 ? 2 : 1;
    const studyMinutes =
      typeof parsed.studyMinutes === 'number' && parsed.studyMinutes >= 1 && parsed.studyMinutes <= 120
        ? Math.round(parsed.studyMinutes)
        : 25;
    const breakMinutes =
      typeof parsed.breakMinutes === 'number' && parsed.breakMinutes >= 1 && parsed.breakMinutes <= 60
        ? Math.round(parsed.breakMinutes)
        : 5;
    const penaltyMinutes =
      typeof parsed.penaltyMinutes === 'number' && parsed.penaltyMinutes >= 1 && parsed.penaltyMinutes <= 60
        ? Math.round(parsed.penaltyMinutes)
        : 10;
    const studyTestSeconds =
      typeof parsed.studyTestSeconds === 'number' && parsed.studyTestSeconds > 0
        ? parsed.studyTestSeconds
        : null;

    return {
      studyMinutes,
      studyTestSeconds,
      breakMinutes,
      penaltyMinutes,
      wireCount,
      safeWireCount: Math.min(safeWireCount, wireCount - 1) as 1 | 2,
      taskLabel: typeof parsed.taskLabel === 'string' ? parsed.taskLabel.slice(0, 60) : DEFAULT_SETTINGS.taskLabel,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: TimerSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory(): SessionRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SessionRecord[]).slice(0, 50) : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: SessionRecord[]): void {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}
