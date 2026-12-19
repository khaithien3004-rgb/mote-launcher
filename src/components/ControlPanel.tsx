import React from 'react';
import { Minus, Plus } from 'lucide-react';
import type { AppPhase, TimerSettings } from '../types';

interface ControlPanelProps {
  settings: TimerSettings;
  phase: AppPhase;
  uncutCount: number;
  safeRemainingCount: number;
  onChange: (patch: Partial<TimerSettings>) => void;
}

const STUDY_PRESETS = [
  { label: '10s', value: 10, isTest: true },
  { label: '15p', value: 15, isTest: false },
  { label: '25p', value: 25, isTest: false },
  { label: '45p', value: 45, isTest: false },
  { label: '60p', value: 60, isTest: false },
];

const BREAK_PRESETS = [5, 10, 15];
const WIRE_COUNTS: Array<3 | 4 | 5> = [3, 4, 5];

export const ControlPanel: React.FC<ControlPanelProps> = ({
  settings,
  phase,
  uncutCount,
  safeRemainingCount,
  onChange,
}) => {
  const lockedDuration =
    phase === 'RUNNING' ||
    phase === 'PAUSED' ||
    phase === 'DEFUSE' ||
    phase === 'CHECKING' ||
    phase === 'BREAK_RUNNING';

  const lockedWires = phase !== 'READY' && phase !== 'BREAK_READY';

  const isBreakPhase = phase === 'BREAK_READY' || phase === 'BREAK_RUNNING';
  const odds =
    uncutCount > 0 ? Math.round((safeRemainingCount / uncutCount) * 100) : 0;

  return (
    <aside
      id="cai-dat"
      className="w-full h-full flex flex-col rounded-2xl bg-[#181B1D]/92 border border-white/[0.08] p-4 sm:p-5 shadow-[0_14px_40px_rgba(0,0,0,0.42)]"
      aria-label="Thiết lập phiên học"
    >
      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-white/[0.08]">
        <h2 className="font-display text-lg font-semibold tracking-wide text-[#F3F4F6]">
          Thiết lập phiên
        </h2>
        <span
          className={`text-xs font-mono tabular-nums whitespace-nowrap ${
            isBreakPhase ? 'text-[#34D399]' : 'text-[#9AA0A6]'
          }`}
        >
          {isBreakPhase ? 'Đã gỡ bom' : `Trúng ${odds}%`}
        </span>
      </div>

      {/* Task Name */}
      <div className="py-3 border-b border-white/[0.08]">
        <label
          htmlFor="task-label-input"
          className="block text-xs font-medium text-[#B8BEC5] mb-1.5"
        >
          Mục tiêu học tập
        </label>
        <input
          id="task-label-input"
          type="text"
          maxLength={60}
          value={settings.taskLabel}
          onChange={(e) => onChange({ taskLabel: e.target.value })}
          placeholder="Ví dụ: Ôn giải tích chương 3"
          className="w-full rounded-lg bg-[#111315] border border-white/[0.1] px-3 py-1.5 text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#F59E0B] transition-colors"
        />
      </div>

      {/* Study Duration */}
      <div className="py-3 border-b border-white/[0.08]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-[#B8BEC5]">Thời gian học</span>
          {lockedDuration && (
            <span className="text-[11px] text-[#8B9299]">Đang khóa khi chạy</span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5 mb-2.5">
          {STUDY_PRESETS.map((preset) => {
            const active = preset.isTest
              ? settings.studyTestSeconds === preset.value
              : settings.studyTestSeconds === null && settings.studyMinutes === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                disabled={lockedDuration}
                onClick={() =>
                  preset.isTest
                    ? onChange({ studyTestSeconds: preset.value })
                    : onChange({ studyMinutes: preset.value, studyTestSeconds: null })
                }
                className={`py-1.5 rounded-md text-xs font-mono font-medium transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                  active
                    ? 'bg-[#D97706] text-[#111315]'
                    : 'bg-[#23272A] text-[#D1D5DB] hover:bg-[#2C3135]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-[#9AA0A6]">Tùy chỉnh (phút)</span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={lockedDuration}
              aria-label="Giảm 5 phút học"
              onClick={() =>
                onChange({
                  studyMinutes: Math.max(1, settings.studyMinutes - 5),
                  studyTestSeconds: null,
                })
              }
              className="w-7 h-7 rounded-md bg-[#23272A] hover:bg-[#2C3135] text-[#D1D5DB] flex items-center justify-center transition-colors disabled:opacity-40"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <input
              type="number"
              min={1}
              max={120}
              disabled={lockedDuration}
              aria-label="Số phút học"
              value={settings.studyMinutes}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val)) {
                  onChange({
                    studyMinutes: Math.max(1, Math.min(120, Math.round(val))),
                    studyTestSeconds: null,
                  });
                }
              }}
              className="w-11 h-7 text-center rounded-md bg-[#111315] border border-white/[0.1] font-mono tabular-nums text-sm text-[#F3F4F6] focus:outline-none focus:border-[#F59E0B] disabled:opacity-45"
            />
            <button
              type="button"
              disabled={lockedDuration}
              aria-label="Tăng 5 phút học"
              onClick={() =>
                onChange({
                  studyMinutes: Math.min(120, settings.studyMinutes + 5),
                  studyTestSeconds: null,
                })
              }
              className="w-7 h-7 rounded-md bg-[#23272A] hover:bg-[#2C3135] text-[#D1D5DB] flex items-center justify-center transition-colors disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Break & Penalty */}
      <div className="py-3 border-b border-white/[0.08] space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#B8BEC5]">Nghỉ giải lao</span>
          <div className="flex items-center gap-1">
            {BREAK_PRESETS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onChange({ breakMinutes: mins })}
                className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors whitespace-nowrap ${
                  settings.breakMinutes === mins
                    ? 'bg-[#10B981] text-[#052E1E] font-semibold'
                    : 'bg-[#23272A] text-[#D1D5DB] hover:bg-[#2C3135]'
                }`}
              >
                {mins}p
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#B8BEC5]">Phạt khi cắt nhầm</span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              aria-label="Giảm 5 phút phạt"
              onClick={() =>
                onChange({ penaltyMinutes: Math.max(5, settings.penaltyMinutes - 5) })
              }
              className="w-7 h-7 rounded-md bg-[#23272A] hover:bg-[#2C3135] text-[#D1D5DB] flex items-center justify-center transition-colors"
            >
              <Minus className="w-3 h-3" aria-hidden="true" />
            </button>
            <span className="w-11 text-center font-mono tabular-nums text-sm text-[#FCA5A5] font-medium">
              +{settings.penaltyMinutes}p
            </span>
            <button
              type="button"
              aria-label="Tăng 5 phút phạt"
              onClick={() =>
                onChange({ penaltyMinutes: Math.min(60, settings.penaltyMinutes + 5) })
              }
              className="w-7 h-7 rounded-md bg-[#23272A] hover:bg-[#2C3135] text-[#D1D5DB] flex items-center justify-center transition-colors"
            >
              <Plus className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Wire Configuration */}
      <div className="pt-3 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#B8BEC5]">Tổng số dây</span>
            <div className="flex items-center gap-1">
              {WIRE_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  disabled={lockedWires}
                  onClick={() =>
                    onChange({
                      wireCount: count,
                      safeWireCount: Math.min(settings.safeWireCount, count - 1) as 1 | 2,
                    })
                  }
                  className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                    settings.wireCount === count
                      ? 'bg-[#E6E8EA] text-[#111315] font-semibold'
                      : 'bg-[#23272A] text-[#D1D5DB] hover:bg-[#2C3135]'
                  }`}
                >
                  {count} dây
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#B8BEC5]">Số dây an toàn</span>
            <div className="flex items-center gap-1">
              {([1, 2] as const).map((safeCount) => (
                <button
                  key={safeCount}
                  type="button"
                  disabled={lockedWires || safeCount >= settings.wireCount}
                  onClick={() => onChange({ safeWireCount: safeCount })}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                    settings.safeWireCount === safeCount
                      ? 'bg-[#10B981]/90 text-[#052E1E] font-semibold'
                      : 'bg-[#23272A] text-[#D1D5DB] hover:bg-[#2C3135]'
                  }`}
                >
                  {safeCount} đúng
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#9AA0A6]">
          {isBreakPhase ? (
            <>Bạn đã cắt trúng dây an toàn. Nghỉ hết giờ máy sẽ tự nạp phiên học mới.</>
          ) : (
            <>
              Trúng dây nghỉ {settings.breakMinutes}p, nhầm dây +{settings.penaltyMinutes}p.
              Tỉ lệ hiện tại:{' '}
              <span className="font-mono tabular-nums text-[#E6E8EA]">
                {safeRemainingCount}/{uncutCount}
              </span>{' '}
              ({odds}%).
            </>
          )}
        </p>
      </div>
    </aside>
  );
};
