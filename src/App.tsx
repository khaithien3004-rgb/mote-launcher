import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { AppPhase, SessionRecord, TimerSettings, WireItem } from './types';
import {
  DEFAULT_SETTINGS,
  loadHistory,
  loadSettings,
  saveHistory,
  saveSettings,
} from './utils/storage';
import { formatClock, formatClockParts, generateWireSet } from './utils/wires';
import {
  playArm,
  playBreakEnd,
  playDefuseAlarm,
  playDefused,
  playSnip,
  playTick,
  playWrongWire,
  unlockAudio,
} from './utils/sound';
import { C4Device } from './components/C4Device';
import { ControlPanel } from './components/ControlPanel';
import { HistorySection } from './components/HistorySection';

const WORKBENCH_BG_URL = '/src/assets/images/tactical_workbench_surface_1797684942900.jpg';

function getInitialStudySeconds(s: TimerSettings): number {
  return s.studyTestSeconds !== null ? s.studyTestSeconds : s.studyMinutes * 60;
}

export default function App() {
  const [settings, setSettings] = useState<TimerSettings>(() => {
    try {
      return loadSettings();
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [history, setHistory] = useState<SessionRecord[]>(() => {
    try {
      return loadHistory();
    } catch {
      return [];
    }
  });

  const [phase, setPhase] = useState<AppPhase>('READY');
  const [totalSeconds, setTotalSeconds] = useState<number>(() => getInitialStudySeconds(settings));
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    getInitialStudySeconds(settings)
  );
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [currentRoundDurationSec, setCurrentRoundDurationSec] = useState<number>(() =>
    getInitialStudySeconds(settings)
  );
  const [wires, setWires] = useState<WireItem[]>(() =>
    generateWireSet(settings.wireCount, settings.safeWireCount)
  );
  const [ledBlinkOn, setLedBlinkOn] = useState<boolean>(false);
  const [shaking, setShaking] = useState<boolean>(false);
  const [lastCutLabel, setLastCutLabel] = useState<string | null>(null);
  const [bgFailed, setBgFailed] = useState<boolean>(false);

  // Refs for accurate drift-free timing
  const endTimeRef = useRef<number>(0);
  const lastWholeSecondRef = useRef<number>(getInitialStudySeconds(settings));
  const soundEnabledRef = useRef<boolean>(settings.soundEnabled);
  const checkingTimeoutRef = useRef<number | null>(null);
  const shakeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    soundEnabledRef.current = settings.soundEnabled;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // Clean up any pending timeouts on unmount
  useEffect(() => {
    return () => {
      if (checkingTimeoutRef.current !== null) window.clearTimeout(checkingTimeoutRef.current);
      if (shakeTimeoutRef.current !== null) window.clearTimeout(shakeTimeoutRef.current);
    };
  }, []);

  // Update browser tab title dynamically
  useEffect(() => {
    const base = 'DEADWIRE';
    if (phase === 'RUNNING') {
      document.title = `${formatClock(remainingSeconds)} · ${base}`;
    } else if (phase === 'PAUSED') {
      document.title = `Tạm dừng ${formatClock(remainingSeconds)} · ${base}`;
    } else if (phase === 'DEFUSE') {
      document.title = `Cắt dây! · ${base}`;
    } else if (phase === 'BREAK_RUNNING') {
      document.title = `Nghỉ ${formatClock(remainingSeconds)} · ${base}`;
    } else {
      document.title = `${base} — Hẹn giờ bom C4`;
    }
  }, [phase, remainingSeconds]);

  // Core countdown loop using requestAnimationFrame + Date.now() delta for smooth millisecond accuracy
  useEffect(() => {
    if (phase !== 'RUNNING' && phase !== 'BREAK_RUNNING') {
      setLedBlinkOn(false);
      return;
    }

    let rafId = 0;
    let blinkOffTimeout: number | null = null;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const now = Date.now();
      const leftMs = endTimeRef.current - now;
      const leftSec = Math.max(0, leftMs / 1000);
      setRemainingSeconds(leftSec);

      const wholeSec = Math.ceil(leftSec);
      if (wholeSec < lastWholeSecondRef.current) {
        lastWholeSecondRef.current = wholeSec;
        setLedBlinkOn(true);
        if (blinkOffTimeout !== null) window.clearTimeout(blinkOffTimeout);
        blinkOffTimeout = window.setTimeout(() => setLedBlinkOn(false), 180);

        if (phase === 'RUNNING' && soundEnabledRef.current && wholeSec > 0) {
          if (wholeSec <= 10) {
            playTick('urgent');
          } else if (wholeSec <= 60) {
            playTick('warn');
          } else if (wholeSec <= 180) {
            playTick('normal');
          } else if (wholeSec % 2 === 0) {
            playTick('normal');
          }
        }
      }

      if (leftMs <= 0) {
        if (phase === 'RUNNING') {
          setPhase('DEFUSE');
          setRemainingSeconds(0);
          if (soundEnabledRef.current) playDefuseAlarm();
        } else {
          if (soundEnabledRef.current) playBreakEnd();
          const freshSec = getInitialStudySeconds(settings);
          setPhase('READY');
          setTotalSeconds(freshSec);
          setRemainingSeconds(freshSec);
          setCurrentRoundDurationSec(freshSec);
          setRoundNumber(1);
          setLastCutLabel(null);
          setWires(generateWireSet(settings.wireCount, settings.safeWireCount));
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (blinkOffTimeout !== null) window.clearTimeout(blinkOffTimeout);
    };
  }, [phase, settings]);

  const handleSettingsChange = useCallback(
    (patch: Partial<TimerSettings>) => {
      const next: TimerSettings = { ...settings, ...patch };
      setSettings(next);
      if (phase === 'READY') {
        if (
          patch.studyMinutes !== undefined ||
          patch.studyTestSeconds !== undefined
        ) {
          const sec = getInitialStudySeconds(next);
          setTotalSeconds(sec);
          setRemainingSeconds(sec);
          setCurrentRoundDurationSec(sec);
          lastWholeSecondRef.current = sec;
        }
        if (patch.wireCount !== undefined || patch.safeWireCount !== undefined) {
          setWires(generateWireSet(next.wireCount, next.safeWireCount));
        }
      }
    },
    [phase, settings]
  );

  const handleStart = useCallback(() => {
    unlockAudio();
    const sec = getInitialStudySeconds(settings);
    setTotalSeconds(sec);
    setRemainingSeconds(sec);
    setCurrentRoundDurationSec(sec);
    setRoundNumber(1);
    setLastCutLabel(null);
    setWires(generateWireSet(settings.wireCount, settings.safeWireCount));
    lastWholeSecondRef.current = sec;
    endTimeRef.current = Date.now() + sec * 1000;
    setPhase('RUNNING');
    if (settings.soundEnabled) playArm();
  }, [settings]);

  const handlePauseToggle = useCallback(() => {
    unlockAudio();
    if (phase === 'RUNNING') {
      const leftSec = Math.max(0, (endTimeRef.current - Date.now()) / 1000);
      setRemainingSeconds(leftSec);
      setPhase('PAUSED');
    } else if (phase === 'PAUSED') {
      lastWholeSecondRef.current = Math.ceil(remainingSeconds);
      endTimeRef.current = Date.now() + remainingSeconds * 1000;
      setPhase('RUNNING');
      if (settings.soundEnabled) playArm();
    }
  }, [phase, remainingSeconds, settings.soundEnabled]);

  const handleReset = useCallback(() => {
    if (checkingTimeoutRef.current !== null) {
      window.clearTimeout(checkingTimeoutRef.current);
      checkingTimeoutRef.current = null;
    }
    const sec = getInitialStudySeconds(settings);
    setPhase('READY');
    setTotalSeconds(sec);
    setRemainingSeconds(sec);
    setCurrentRoundDurationSec(sec);
    setRoundNumber(1);
    setLastCutLabel(null);
    lastWholeSecondRef.current = sec;
    setWires(generateWireSet(settings.wireCount, settings.safeWireCount));
  }, [settings]);

  const handleSkipToDefuse = useCallback(() => {
    unlockAudio();
    const elapsed = phase === 'READY' ? 0 : Math.max(0, Math.round(totalSeconds - remainingSeconds));
    setCurrentRoundDurationSec(elapsed);
    setRemainingSeconds(0);
    setPhase('DEFUSE');
    if (settings.soundEnabled) playDefuseAlarm();
  }, [phase, remainingSeconds, settings.soundEnabled, totalSeconds]);

  const handleCutWire = useCallback(
    (wireId: string) => {
      if (phase !== 'DEFUSE') return;
      const target = wires.find((w) => w.id === wireId);
      if (!target || target.isCut) return;

      unlockAudio();
      if (settings.soundEnabled) playSnip();

      // Immediately sever the wire visually and hold brief suspense beat
      setWires((prev) =>
        prev.map((w) =>
          w.id === wireId
            ? { ...w, isCut: true, cutResult: w.isSafe ? 'safe' : 'penalty' }
            : w
        )
      );
      setLastCutLabel(target.label);
      setPhase('CHECKING');

      checkingTimeoutRef.current = window.setTimeout(() => {
        const record: SessionRecord = {
          id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: Date.now(),
          taskLabel: settings.taskLabel || 'Tập trung học bài',
          studyDurationSec: currentRoundDurationSec,
          outcome: target.isSafe ? 'break' : 'penalty',
          cutWireLabel: target.label,
          cutWireCode: target.code,
          roundNumber,
          penaltyAddedMinutes: target.isSafe ? 0 : settings.penaltyMinutes,
        };
        setHistory((prev) => [record, ...prev].slice(0, 50));

        if (target.isSafe) {
          if (settings.soundEnabled) playDefused();
          setPhase('BREAK_READY');
        } else {
          if (settings.soundEnabled) playWrongWire();
          setShaking(true);
          if (shakeTimeoutRef.current !== null) window.clearTimeout(shakeTimeoutRef.current);
          shakeTimeoutRef.current = window.setTimeout(() => setShaking(false), 500);
          setPhase('PENALTY_READY');
        }
        checkingTimeoutRef.current = null;
      }, 420);
    },
    [phase, wires, settings, currentRoundDurationSec, roundNumber]
  );

  const handleStartBreak = useCallback(() => {
    unlockAudio();
    const sec = settings.breakMinutes * 60;
    setTotalSeconds(sec);
    setRemainingSeconds(sec);
    lastWholeSecondRef.current = sec;
    endTimeRef.current = Date.now() + sec * 1000;
    setPhase('BREAK_RUNNING');
    if (settings.soundEnabled) playArm();
  }, [settings.breakMinutes, settings.soundEnabled]);

  const handleStartPenalty = useCallback(() => {
    unlockAudio();
    const penaltySec = settings.penaltyMinutes * 60;
    // If somehow no uncut wires or no safe wires left, rewire fresh
    const remainingSafe = wires.filter((w) => !w.isCut && w.isSafe).length;
    if (remainingSafe === 0) {
      setWires(generateWireSet(settings.wireCount, settings.safeWireCount));
    }
    setTotalSeconds(penaltySec);
    setRemainingSeconds(penaltySec);
    setCurrentRoundDurationSec(penaltySec);
    setRoundNumber((r) => r + 1);
    setLastCutLabel(null);
    lastWholeSecondRef.current = penaltySec;
    endTimeRef.current = Date.now() + penaltySec * 1000;
    setPhase('RUNNING');
    if (settings.soundEnabled) playArm();
  }, [settings.penaltyMinutes, settings.soundEnabled, settings.wireCount, settings.safeWireCount, wires]);

  // Keyboard shortcuts: Space for Start/Pause/Resume, 1-5 to cut wire during DEFUSE
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        if (phase === 'READY') {
          e.preventDefault();
          handleStart();
        } else if (phase === 'RUNNING' || phase === 'PAUSED') {
          e.preventDefault();
          handlePauseToggle();
        }
      } else if (phase === 'DEFUSE' && /^[1-5]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const target = wires[idx];
        if (target && !target.isCut) {
          e.preventDefault();
          handleCutWire(target.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, wires, handleStart, handlePauseToggle, handleCutWire]);

  const displayParts =
    phase === 'DEFUSE'
      ? { main: '00:00', ms: '000' }
      : phase === 'PENALTY_READY'
      ? { main: `+${String(settings.penaltyMinutes).padStart(2, '0')}:00`, ms: '000' }
      : phase === 'BREAK_READY'
      ? { main: `${String(settings.breakMinutes).padStart(2, '0')}:00`, ms: '000' }
      : formatClockParts(remainingSeconds);

  const progressRatio =
    phase === 'DEFUSE' || phase === 'CHECKING'
      ? 0
      : phase === 'BREAK_READY' || phase === 'PENALTY_READY'
      ? 1
      : totalSeconds > 0
      ? remainingSeconds / totalSeconds
      : 0;

  const uncutCount = wires.filter((w) => !w.isCut).length;
  const safeRemainingCount = wires.filter((w) => !w.isCut && w.isSafe).length;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#111315] text-[#E6E8EA]">
      {/* Atmospheric dark slate tactical workbench backdrop */}
      {!bgFailed && (
        <img
          src={WORKBENCH_BG_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-55 select-none"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_center,rgba(17,19,21,0.35)_0%,rgba(12,13,15,0.92)_100%)]"
      />

      {/* Top Bar Contract: exactly 3 clean zones separated by gap-8 */}
      <header className="relative z-20 border-b border-white/[0.08] bg-[#111315]/75 backdrop-blur-md">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-6 h-13 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#bo-dem"
            className="font-display text-2xl font-bold tracking-[0.08em] text-[#F3F4F6] whitespace-nowrap shrink-0"
          >
            DEADWIRE
          </a>

          {/* Zone 2: Minimal single-line nav links */}
          <nav className="hidden sm:flex items-center gap-7 text-sm font-medium text-[#A4ACB3]">
            <a
              href="#bo-dem"
              className="hover:text-[#F3F4F6] transition-colors whitespace-nowrap shrink-0"
            >
              Bộ đếm
            </a>
            <a
              href="#cai-dat"
              className="hover:text-[#F3F4F6] transition-colors whitespace-nowrap shrink-0"
            >
              Thiết lập
            </a>
            <a
              href="#lich-su"
              className="hover:text-[#F3F4F6] transition-colors whitespace-nowrap shrink-0"
            >
              Lịch sử
            </a>
          </nav>

          {/* Zone 3: Single primary utility button */}
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              handleSettingsChange({ soundEnabled: !settings.soundEnabled });
            }}
            aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#222528] hover:bg-[#2C3035] border border-white/[0.08] text-xs font-medium text-[#E6E8EA] transition-colors whitespace-nowrap shrink-0"
          >
            {settings.soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#EF4444]" aria-hidden="true" />
                <span>Âm thanh</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#8B9299]" aria-hidden="true" />
                <span>Đã tắt tiếng</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main id="bo-dem" className="relative z-10 max-w-[1140px] mx-auto px-5 sm:px-6 py-4 sm:py-5">
        {/* Primary Split Workspace: Dominant C4 Device + Control Panel sized cleanly for single viewport */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_324px] gap-5 items-stretch">
          <C4Device
            phase={phase}
            clockMain={displayParts.main}
            clockMs={displayParts.ms}
            remainingSeconds={remainingSeconds}
            progressRatio={progressRatio}
            roundNumber={roundNumber}
            ledBlinkOn={ledBlinkOn}
            wires={wires}
            settings={settings}
            shaking={shaking}
            lastCutLabel={lastCutLabel}
            onStart={handleStart}
            onPauseToggle={handlePauseToggle}
            onReset={handleReset}
            onCutWire={handleCutWire}
            onStartBreak={handleStartBreak}
            onStartPenalty={handleStartPenalty}
            onNextRoundReady={handleReset}
            onSkipToDefuse={handleSkipToDefuse}
          />

          <ControlPanel
            settings={settings}
            phase={phase}
            uncutCount={uncutCount}
            safeRemainingCount={safeRemainingCount}
            onChange={handleSettingsChange}
          />
        </div>

        {/* History & Stats */}
        <HistorySection records={history} onClear={() => setHistory([])} />
      </main>
    </div>
  );
}
