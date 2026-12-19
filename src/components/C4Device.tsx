import React from 'react';
import { Pause, Play, RotateCcw, Coffee, ArrowRight } from 'lucide-react';
import type { AppPhase, TimerSettings, WireItem } from '../types';
import { SevenSegmentDisplay } from './SevenSegmentDisplay';
import { WireBay } from './WireBay';

interface C4DeviceProps {
  phase: AppPhase;
  clockMain: string;
  clockMs: string;
  remainingSeconds: number;
  progressRatio: number;
  roundNumber: number;
  ledBlinkOn: boolean;
  wires: WireItem[];
  settings: TimerSettings;
  shaking: boolean;
  lastCutLabel: string | null;
  onStart: () => void;
  onPauseToggle: () => void;
  onReset: () => void;
  onCutWire: (wireId: string) => void;
  onStartBreak: () => void;
  onStartPenalty: () => void;
  onNextRoundReady: () => void;
  onSkipToDefuse: () => void;
}

const Screw: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`absolute block w-2.5 h-2.5 rounded-full bg-[#3A3E42] border border-[#141618] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)] ${className}`}
  >
    <span className="absolute inset-x-[1.5px] top-1/2 -translate-y-1/2 h-[1.5px] bg-[#141618] rotate-45" />
  </span>
);

export const C4Device: React.FC<C4DeviceProps> = ({
  phase,
  clockMain,
  clockMs,
  remainingSeconds,
  progressRatio,
  roundNumber,
  ledBlinkOn,
  wires,
  settings,
  shaking,
  lastCutLabel,
  onStart,
  onPauseToggle,
  onReset,
  onCutWire,
  onStartBreak,
  onStartPenalty,
  onNextRoundReady,
  onSkipToDefuse,
}) => {
  const isBreakPhase = phase === 'BREAK_READY' || phase === 'BREAK_RUNNING';
  const uncutCount = wires.filter((w) => !w.isCut).length;
  const safeRemainingCount = wires.filter((w) => !w.isCut && w.isSafe).length;
  const oddsPercent = uncutCount > 0 ? Math.round((safeRemainingCount / uncutCount) * 100) : 0;

  return (
    <div
      className={`relative w-full h-full ${shaking ? 'animate-shake-impact' : ''}`}
      aria-label="Thiết bị hẹn giờ bom C4"
    >
      {/* Underlying molded C4 explosive clay bricks & woven nylon straps */}
      <div className="relative h-full rounded-2xl bg-[#3D4238] p-2.5 sm:p-3 border border-[#232620] shadow-[0_22px_54px_rgba(0,0,0,0.68),0_6px_18px_rgba(0,0,0,0.5)]">
        {/* Two molded clay block ridges visible along top and bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[14%] w-9 sm:w-11 bg-[#16181A] c4-strap-weave border-x border-black/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-[14%] w-9 sm:w-11 bg-[#16181A] c4-strap-weave border-x border-black/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl c4-clay-band"
        />

        {/* Central brushed-aluminum detonator module */}
        <div className="relative z-10 h-full flex flex-col justify-between rounded-xl bg-[#222528] c4-chassis-grain border border-[#3B4045]/70 shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] p-4 sm:p-5">
          {/* Corner hex screws */}
          <Screw className="top-2.5 left-2.5" />
          <Screw className="top-2.5 right-2.5" />
          <Screw className="bottom-2.5 left-2.5" />
          <Screw className="bottom-2.5 right-2.5" />

          <div>
            {/* Faceplate top markings */}
            <div className="flex items-center justify-between gap-4 px-3.5 mb-2.5 text-[11px] text-[#9AA0A6]">
              <span className="font-mono font-medium tracking-wide text-[#C4C9CE] whitespace-nowrap">
                M-04 · Bộ kích nổ
              </span>
              <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                {phase === 'DEFUSE'
                  ? `Cơ hội ${oddsPercent}%`
                  : `Phạt +${settings.penaltyMinutes}p`}
              </span>
            </div>

            {/* Recessed LED Timer Display */}
            <SevenSegmentDisplay
              clockMain={clockMain}
              clockMs={clockMs}
              phase={phase}
              remainingSeconds={remainingSeconds}
              roundNumber={roundNumber}
              taskLabel={settings.taskLabel}
              ledBlinkOn={ledBlinkOn}
              progressRatio={progressRatio}
            />

            {/* Interactive Wire Bay */}
            <div className="mt-3">
              <WireBay
                wires={wires}
                phase={phase}
                onCutWire={onCutWire}
                highlightSafeOnReveal={phase === 'PENALTY_READY' && uncutCount === 0}
              />
            </div>
          </div>

          {/* Contextual Outcome Banner (only shown when decision is made) */}
          {phase === 'BREAK_READY' && (
            <div className="mt-3 rounded-lg bg-[#0E241C] border border-[#10B981]/45 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <p className="text-sm font-semibold text-[#6EE7B7]">
                  Cắt trúng dây an toàn{lastCutLabel ? ` (${lastCutLabel})` : ''}. Nghỉ giải lao thôi!
                </p>
                <p className="text-xs text-[#A7F3D0]/80">
                  Thưởng {settings.breakMinutes} phút xả hơi trước phiên tiếp theo.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartBreak}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#052E1E] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
                Nghỉ {settings.breakMinutes} phút
              </button>
            </div>
          )}

          {phase === 'PENALTY_READY' && (
            <div className="mt-4 rounded-xl bg-[#2B1414] border border-[#EF4444]/45 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#FCA5A5]">
                  Cắt nhầm {lastCutLabel ?? 'dây'} rồi! Học thêm +{settings.penaltyMinutes} phút.
                </p>
                <p className="text-xs text-[#FECACA]/80 mt-0.5">
                  {uncutCount > 0
                    ? `Sợi dây sai đã bị cắt đứt — lượt sau còn ${uncutCount} dây để chọn.`
                    : 'Đã hết dây chưa cắt, lượt sau sẽ đấu lại bộ dây mới.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onStartPenalty}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Học thêm {settings.penaltyMinutes}p
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Physical Hardware Action Strip */}
          <div className="mt-3.5 px-1 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {phase === 'READY' && (
                <button
                  type="button"
                  onClick={onStart}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#D97706] hover:bg-[#F59E0B] text-[#111315] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  Bắt đầu
                </button>
              )}

              {(phase === 'RUNNING' || phase === 'PAUSED' || phase === 'BREAK_RUNNING') && (
                <button
                  type="button"
                  onClick={onPauseToggle}
                  disabled={phase === 'BREAK_RUNNING'}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24] ${
                    phase === 'BREAK_RUNNING'
                      ? 'bg-[#10B981]/20 text-[#6EE7B7] border border-[#10B981]/40'
                      : 'bg-[#D97706] hover:bg-[#F59E0B] text-[#111315]'
                  }`}
                >
                  {phase === 'PAUSED' ? (
                    <>
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      Tiếp tục
                    </>
                  ) : phase === 'BREAK_RUNNING' ? (
                    <>
                      <Coffee className="w-4 h-4" aria-hidden="true" />
                      Đang nghỉ
                    </>
                  ) : (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      Tạm dừng
                    </>
                  )}
                </button>
              )}

              {phase === 'BREAK_READY' && (
                <button
                  type="button"
                  onClick={onNextRoundReady}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#2E3338] hover:bg-[#3A4046] text-[#E6E8EA] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  Bỏ qua nghỉ · Phiên mới
                </button>
              )}

              {phase !== 'READY' && phase !== 'DEFUSE' && phase !== 'CHECKING' && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#2C3035] hover:bg-[#373C42] text-[#E6E8EA] text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Đặt lại
                </button>
              )}

              {phase === 'DEFUSE' && (
                <p className="text-sm font-medium text-[#FCA5A5]">
                  Hết giờ rồi — bấm trực tiếp vào một sợi dây phía trên để quyết định.
                </p>
              )}
            </div>

            {/* Convenient test action when ready or running so users can experience wire-cutting immediately */}
            {(phase === 'READY' || phase === 'RUNNING' || phase === 'PAUSED') && !isBreakPhase && (
              <button
                type="button"
                onClick={onSkipToDefuse}
                className="text-xs font-medium text-[#A4ACB3] hover:text-[#FBBF24] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Cắt dây ngay
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
