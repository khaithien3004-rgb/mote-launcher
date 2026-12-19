export type AppPhase =
  | 'READY'
  | 'RUNNING'
  | 'PAUSED'
  | 'DEFUSE'
  | 'CHECKING'
  | 'BREAK_READY'
  | 'BREAK_RUNNING'
  | 'PENALTY_READY';

export type WireColorKey = 'red' | 'blue' | 'yellow' | 'green' | 'white';

export interface WireItem {
  id: string;
  index: number;
  code: string;
  label: string;
  colorKey: WireColorKey;
  primaryHex: string;
  darkHex: string;
  stripeHex: string;
  isSafe: boolean;
  isCut: boolean;
  cutResult: 'safe' | 'penalty' | null;
}

export interface TimerSettings {
  studyMinutes: number;
  studyTestSeconds: number | null; // null means normal studyMinutes; number (e.g. 10) for quick demo test
  breakMinutes: number;
  penaltyMinutes: number;
  wireCount: 3 | 4 | 5;
  safeWireCount: 1 | 2;
  taskLabel: string;
  soundEnabled: boolean;
}

export interface SessionRecord {
  id: string;
  timestamp: number;
  taskLabel: string;
  studyDurationSec: number;
  outcome: 'break' | 'penalty';
  cutWireLabel: string;
  cutWireCode: string;
  roundNumber: number;
  penaltyAddedMinutes: number;
}
