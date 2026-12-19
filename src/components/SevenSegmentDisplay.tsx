import React from 'react';
import type { AppPhase } from '../types';

interface SevenSegmentDisplayProps {
  clockMain: string;
  clockMs: string;
  phase: AppPhase;
  remainingSeconds: number;
  roundNumber: number;
  taskLabel: string;
  ledBlinkOn: boolean;
  progressRatio: number; // 0..1 remaining
}

export const SevenSegmentDisplay: React.FC<SevenSegmentDisplayProps> = ({
  clockMain,
  clockMs,
  phase,
  remainingSeconds,
  roundNumber,
  taskLabel,
  ledBlinkOn,
  progressRatio,
}) => {
  let modeLabel = 'Sẵn sàng';
  let tone: 'red' | 'green' = 'red';
  let showAlertPulse = false;

  if (phase === 'RUNNING') {
    modeLabel = roundNumber > 1 ? `Học bù · Lượt ${roundNumber}` : 'Đang đếm giờ';
    tone = 'red';
  } else if (phase === 'PAUSED') {
    modeLabel = 'Tạm dừng';
    tone = 'red';
  } else if (phase === 'DEFUSE') {
    modeLabel = 'Mời cắt dây';
    tone = 'red';
    showAlertPulse = true;
  } else if (phase === 'CHECKING') {
    modeLabel = 'Đang kiểm tra';
    tone = 'red';
  } else if (phase === 'BREAK_READY') {
    modeLabel = 'Gỡ thành công';
    tone = 'green';
  } else if (phase === 'BREAK_RUNNING') {
    modeLabel = 'Nghỉ giải lao';
    tone = 'green';
  } else if (phase === 'PENALTY_READY') {
    modeLabel = 'Cắt nhầm dây';
    tone = 'red';
  }

  const digitColor =
    tone === 'green'
      ? 'text-[#10B981] led-text-glow-green'
      : 'text-[#EF4444] led-text-glow-red';

  const ghostColor =
    tone === 'green' ? 'text-[#10B981]/[0.08]' : 'text-[#EF4444]/[0.08]';

  const barColor = tone === 'green' ? 'bg-[#10B981]' : 'bg-[#EF4444]';

  const hardwareLedClass =
    phase === 'RUNNING' && ledBlinkOn
      ? remainingSeconds <= 10
        ? 'bg-[#EF4444] shadow-[0_0_14px_rgba(239,68,68,0.95)]'
        : 'bg-[#EF4444] shadow-[0_0_10px_rgba(239,68,68,0.85)]'
      : phase === 'DEFUSE'
      ? 'bg-[#EF4444] shadow-[0_0_14px_rgba(239,68,68,0.95)] animate-led-alert'
      : phase === 'BREAK_READY' || phase === 'BREAK_RUNNING'
      ? 'bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.75)]'
      : phase === 'PENALTY_READY'
      ? 'bg-[#EF4444] shadow-[0_0_12px_rgba(239,68,68,0.85)]'
      : 'bg-[#3D4145]';

  return (
    <div className="relative rounded-lg bg-[#070908] px-3.5 py-2.5 sm:px-4 sm:py-3 border border-[#000000] shadow-[inset_0_3px_14px_rgba(0,0,0,0.92),inset_0_0_0_1px_rgba(255,255,255,0.05)] overflow-hidden">
      {/* Subtle diagonal glass reflection */}
      <div className="pointer-events-none absolute inset-0 c4-glass-reflection" aria-hidden="true" />

      {/* Inner display header */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-75 ${hardwareLedClass}`}
            aria-hidden="true"
          />
          <span
            className={`text-xs font-semibold tracking-wide truncate ${
              tone === 'green' ? 'text-[#34D399]' : 'text-[#F87171]'
            }`}
          >
            {modeLabel}
          </span>
        </div>
        <span className="text-[11px] text-[#9AA0A6] truncate max-w-[55%]" title={taskLabel}>
          {taskLabel || 'Tập trung học bài'}
        </span>
      </div>

      {/* Main numeric LED readout with milliseconds */}
      <div className="relative z-10 flex items-center justify-center py-1 sm:py-1.5 select-none">
        <div className="relative font-mono tabular-nums font-bold tracking-[0.04em] leading-none whitespace-nowrap flex items-baseline">
          {/* Ghost unlit segment backdrop */}
          <div className={`flex items-baseline ${ghostColor}`} aria-hidden="true">
            <span className="text-[clamp(2.45rem,6.2vw,3.9rem)]">
              {phase === 'DEFUSE'
                ? '00:00'
                : phase === 'PENALTY_READY'
                ? '+88:88'
                : '88:88'}
            </span>
            <span className="text-[clamp(1.25rem,3vw,2.05rem)] ml-1">.888</span>
          </div>
          {/* Live LED digits */}
          <div
            className={`absolute inset-0 flex items-baseline justify-center transition-colors duration-150 ${digitColor} ${
              showAlertPulse ? 'animate-led-alert' : ''
            }`}
            aria-live="off"
          >
            <span className="text-[clamp(2.45rem,6.2vw,3.9rem)]">{clockMain}</span>
            <span className="text-[clamp(1.25rem,3vw,2.05rem)] ml-1 opacity-90">
              .{clockMs}
            </span>
          </div>
        </div>
      </div>

      {/* Thin hardware progress track */}
      <div className="relative z-10 mt-2 h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className={`h-full origin-left transition-transform duration-150 ease-linear ${barColor}`}
          style={{ transform: `scaleX(${Math.max(0, Math.min(1, progressRatio))})` }}
        />
      </div>
    </div>
  );
};
