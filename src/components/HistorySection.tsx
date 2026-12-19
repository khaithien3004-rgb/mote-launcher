import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { SessionRecord } from '../types';

interface HistorySectionProps {
  records: SessionRecord[];
  onClear: () => void;
}

function formatTimeOfDay(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatStudySpan(seconds: number): string {
  if (seconds < 60) return `${seconds} giây`;
  const mins = Math.round(seconds / 60);
  return `${mins} phút`;
}

export const HistorySection: React.FC<HistorySectionProps> = ({ records, onClear }) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const totalStudyMinutes = Math.round(
    records.reduce((acc, r) => acc + r.studyDurationSec, 0) / 60
  );
  const wins = records.filter((r) => r.outcome === 'break').length;
  const penalties = records.filter((r) => r.outcome === 'penalty').length;
  const winRate = records.length > 0 ? Math.round((wins / records.length) * 100) : 0;

  return (
    <section
      id="lich-su"
      className="mt-12 pt-8 border-t border-white/[0.08]"
      aria-label="Lịch sử gỡ bom học tập"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-wide text-[#F3F4F6]">
            Nhật ký gỡ bom
          </h2>
          <p className="text-sm text-[#9AA0A6] mt-1">
            Lưu cục bộ trên trình duyệt của bạn · tối đa 50 lượt gần nhất.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex items-center gap-3">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setConfirmClear(false);
                  }}
                  className="text-xs font-semibold text-[#F87171] hover:text-[#FCA5A5] transition-colors whitespace-nowrap"
                >
                  Xác nhận xóa hết
                </button>
                <span className="text-white/20" aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs text-[#9AA0A6] hover:text-[#E6E8EA] transition-colors whitespace-nowrap"
                >
                  Hủy
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 text-xs text-[#9AA0A6] hover:text-[#E6E8EA] transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Xóa lịch sử
              </button>
            )}
          </div>
        )}
      </div>

      {/* Unboxed hairline stats row */}
      <div className="grid grid-cols-3 gap-6 py-5 border-y border-white/[0.08] mb-6">
        <div>
          <div className="text-xs text-[#9AA0A6]">Tổng thời gian</div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F3F4F6] mt-1">
            {totalStudyMinutes}
            <span className="text-sm font-sans font-normal text-[#9AA0A6] ml-1.5">phút</span>
          </div>
        </div>
        <div className="pl-6 border-l border-white/[0.08]">
          <div className="text-xs text-[#9AA0A6]">Tỉ lệ cắt trúng</div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#34D399] mt-1">
            {records.length > 0 ? `${winRate}%` : '—'}
          </div>
        </div>
        <div className="pl-6 border-l border-white/[0.08]">
          <div className="text-xs text-[#9AA0A6]">Lần bị phạt</div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F87171] mt-1">
            {penalties}
            <span className="text-sm font-sans font-normal text-[#9AA0A6] ml-1.5">lần</span>
          </div>
        </div>
      </div>

      {/* Records list */}
      {records.length === 0 ? (
        <p className="py-8 text-sm text-[#8B9299]">
          Chưa có lượt cắt dây nào. Bắt đầu hẹn giờ (hoặc bấm &ldquo;10s&rdquo; để thử nhanh) và cắt dây khi hết giờ.
        </p>
      ) : (
        <div className="divide-y divide-white/[0.06]">
          {records.slice(0, 12).map((rec) => (
            <div
              key={rec.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-sm"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
                <span className="font-mono tabular-nums text-xs text-[#8B9299] shrink-0">
                  {formatTimeOfDay(rec.timestamp)}
                </span>
                <span className="text-white/20" aria-hidden="true">·</span>
                <span className="font-medium text-[#E6E8EA] truncate max-w-[260px]">
                  {rec.taskLabel || 'Tập trung học bài'}
                </span>
                <span className="text-white/20" aria-hidden="true">·</span>
                <span className="text-xs text-[#9AA0A6] whitespace-nowrap">
                  {formatStudySpan(rec.studyDurationSec)}
                </span>
                <span className="text-white/20" aria-hidden="true">·</span>
                <span className="text-xs text-[#9AA0A6] whitespace-nowrap">
                  {rec.cutWireCode}. {rec.cutWireLabel}
                </span>
              </div>

              <span
                className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                  rec.outcome === 'break' ? 'text-[#34D399]' : 'text-[#F87171]'
                }`}
              >
                {rec.outcome === 'break'
                  ? 'Trúng dây · Giải lao'
                  : `Nhầm dây · +${rec.penaltyAddedMinutes} phút`}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
