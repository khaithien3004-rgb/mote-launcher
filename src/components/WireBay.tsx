import React, { useState } from 'react';
import { Lock, Scissors, Check, X } from 'lucide-react';
import type { AppPhase, WireItem } from '../types';

interface WireBayProps {
  wires: WireItem[];
  phase: AppPhase;
  onCutWire: (wireId: string) => void;
  highlightSafeOnReveal: boolean;
}

interface Spark {
  id: number;
  dx: string;
  dy: string;
  color: string;
}

const SPARK_OFFSETS: Array<{ dx: string; dy: string; color: string }> = [
  { dx: '-28px', dy: '-22px', color: '#FDE047' },
  { dx: '26px', dy: '-26px', color: '#FB923C' },
  { dx: '-18px', dy: '24px', color: '#FEF08A' },
  { dx: '32px', dy: '16px', color: '#F59E0B' },
  { dx: '4px', dy: '-32px', color: '#FFFFFF' },
  { dx: '-34px', dy: '4px', color: '#F97316' },
  { dx: '18px', dy: '28px', color: '#FDE047' },
  { dx: '-8px', dy: '-18px', color: '#FB923C' },
];

export const WireBay: React.FC<WireBayProps> = ({
  wires,
  phase,
  onCutWire,
  highlightSafeOnReveal,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [sparkMap, setSparkMap] = useState<Record<string, Spark[]>>({});

  const isArmedForCut = phase === 'DEFUSE';
  const coverOpen =
    phase === 'DEFUSE' ||
    phase === 'CHECKING' ||
    phase === 'BREAK_READY' ||
    phase === 'BREAK_RUNNING' ||
    phase === 'PENALTY_READY';

  const handleCut = (wire: WireItem) => {
    if (!isArmedForCut || wire.isCut) return;
    const sparks: Spark[] = SPARK_OFFSETS.map((s, idx) => ({
      id: Date.now() + idx,
      dx: s.dx,
      dy: s.dy,
      color: wire.isSafe ? '#34D399' : s.color,
    }));
    setSparkMap((prev) => ({ ...prev, [wire.id]: sparks }));
    window.setTimeout(() => {
      setSparkMap((prev) => {
        const next = { ...prev };
        delete next[wire.id];
        return next;
      });
    }, 450);
    onCutWire(wire.id);
  };

  return (
    <div className="relative rounded-xl bg-[#141716] border border-[#0A0C0B] shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)] overflow-hidden">
      {/* Header strip inside wire bay */}
      <div className="flex items-center justify-between gap-4 px-3.5 py-2 bg-[#1B1F1E] border-b border-white/[0.06]">
        <div className="flex items-center gap-2 text-xs text-[#C7CCD1]">
          {coverOpen ? (
            <Scissors className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-[#8B9299] shrink-0" aria-hidden="true" />
          )}
          <span className="font-medium whitespace-nowrap">
            {isArmedForCut
              ? 'Chọn 1 dây để cắt (phím 1–' + wires.length + ')'
              : phase === 'BREAK_READY' || phase === 'BREAK_RUNNING'
              ? 'Đã gỡ bom — dây an toàn đã cắt'
              : coverOpen
              ? 'Bảng đấu dây đã mở'
              : 'Nắp kính đang khóa — mở khi hết giờ'}
          </span>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#8B9299] whitespace-nowrap shrink-0">
          {wires.filter((w) => !w.isCut).length}/{wires.length} dây
        </span>
      </div>

      {/* Wires container */}
      <div className="relative px-2.5 py-2 sm:px-3 sm:py-2.5 space-y-1">
        {wires.map((wire, i) => {
          const canCut = isArmedForCut && !wire.isCut;
          const isHovered = hoveredId === wire.id && canCut;
          const showAsSafeReveal = highlightSafeOnReveal && wire.isSafe && !wire.isCut;
          const curveDir = i % 2 === 0 ? -1 : 1;
          const curveAmt = 5 + (i % 3) * 2;
          const midY = 22 + curveDir * curveAmt;
          const sparks = sparkMap[wire.id];

          return (
            <div key={wire.id} className="relative">
              <button
                type="button"
                disabled={!canCut}
                onClick={() => handleCut(wire)}
                onMouseEnter={() => canCut && setHoveredId(wire.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => canCut && setHoveredId(wire.id)}
                onBlur={() => setHoveredId(null)}
                aria-label={`${wire.code}. ${wire.label}${
                  wire.isCut
                    ? wire.cutResult === 'safe'
                      ? ' — đã cắt đúng, giải lao'
                      : ' — đã cắt nhầm'
                    : canCut
                    ? ' — nhấn để cắt'
                    : ''
                }`}
                className={`group relative w-full min-h-[40px] px-2.5 py-0.5 rounded-md grid grid-cols-[54px_1fr_84px] sm:grid-cols-[62px_1fr_102px] items-center gap-2 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                  canCut
                    ? 'bg-[#1D2120] hover:bg-[#252A28] border border-white/[0.06] hover:border-[#F59E0B]/60'
                    : showAsSafeReveal
                    ? 'bg-[#0C261E] border border-[#10B981]/50'
                    : wire.isCut
                    ? wire.cutResult === 'safe'
                      ? 'bg-[#0B231C]/80 border border-[#10B981]/40'
                      : 'bg-[#261414]/80 border border-[#EF4444]/30'
                    : 'bg-[#181B1A] border border-white/[0.03] opacity-90'
                }`}
              >
                {/* Left terminal block code */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#A4ACB3] shrink-0">
                    {wire.code}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0 border border-black/40"
                    style={{ backgroundColor: wire.primaryHex }}
                    aria-hidden="true"
                  />
                </div>

                {/* Braided SVG Wire */}
                <div className="relative h-9 w-full flex items-center">
                  <svg
                    viewBox="0 0 360 44"
                    preserveAspectRatio="none"
                    className={`w-full h-9 overflow-visible transition-transform duration-150 ${
                      isHovered ? '-translate-y-0.5 scale-[1.01]' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {/* Brass crimp lugs */}
                    <rect x="0" y="13" width="12" height="18" rx="2" fill="#8C7853" />
                    <rect x="2" y="16" width="8" height="12" rx="1" fill="#B89F72" />
                    <rect x="348" y="13" width="12" height="18" rx="2" fill="#8C7853" />
                    <rect x="350" y="16" width="8" height="12" rx="1" fill="#B89F72" />

                    {!wire.isCut ? (
                      <>
                        {/* Drop shadow under intact wire */}
                        <path
                          d={`M 10 22 Q 180 ${midY + 6} 350 22`}
                          fill="none"
                          stroke="rgba(0,0,0,0.55)"
                          strokeWidth="12"
                          strokeLinecap="round"
                        />
                        {/* Outer dark rim */}
                        <path
                          d={`M 10 22 Q 180 ${midY} 350 22`}
                          fill="none"
                          stroke={wire.darkHex}
                          strokeWidth="11"
                          strokeLinecap="round"
                        />
                        {/* Main cable jacket */}
                        <path
                          d={`M 10 22 Q 180 ${midY} 350 22`}
                          fill="none"
                          stroke={wire.primaryHex}
                          strokeWidth="8"
                          strokeLinecap="round"
                        />
                        {/* Braided diagonal identification stripe for color-blind accessibility */}
                        <path
                          d={`M 10 22 Q 180 ${midY} 350 22`}
                          fill="none"
                          stroke={wire.stripeHex}
                          strokeOpacity={wire.colorKey === 'white' ? 0.55 : 0.42}
                          strokeWidth="3.2"
                          strokeDasharray={`${6 + i * 2} ${8 + (i % 2) * 4}`}
                          strokeLinecap="butt"
                        />
                        {/* Top specular highlight */}
                        <path
                          d={`M 14 20 Q 180 ${midY - 2} 346 20`}
                          fill="none"
                          stroke="rgba(255,255,255,0.28)"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <>
                        {/* Left severed half drooping down */}
                        <path
                          d={`M 10 22 Q 86 ${midY + 2} 148 34`}
                          fill="none"
                          stroke="rgba(0,0,0,0.55)"
                          strokeWidth="11"
                          strokeLinecap="round"
                        />
                        <path
                          d={`M 10 22 Q 86 ${midY - 1} 148 31`}
                          fill="none"
                          stroke={wire.darkHex}
                          strokeWidth="10"
                          strokeLinecap="round"
                        />
                        <path
                          d={`M 10 22 Q 86 ${midY - 1} 148 31`}
                          fill="none"
                          stroke={wire.primaryHex}
                          strokeWidth="7.5"
                          strokeLinecap="round"
                        />
                        {/* Exposed copper core left */}
                        <line x1="149" y1="31" x2="158" y2="33" stroke="#E0A96D" strokeWidth="2.4" strokeLinecap="round" />
                        <line x1="149" y1="32" x2="156" y2="36" stroke="#C68642" strokeWidth="1.6" strokeLinecap="round" />

                        {/* Right severed half drooping down */}
                        <path
                          d={`M 350 22 Q 274 ${midY + 2} 212 34`}
                          fill="none"
                          stroke="rgba(0,0,0,0.55)"
                          strokeWidth="11"
                          strokeLinecap="round"
                        />
                        <path
                          d={`M 350 22 Q 274 ${midY - 1} 212 31`}
                          fill="none"
                          stroke={wire.darkHex}
                          strokeWidth="10"
                          strokeLinecap="round"
                        />
                        <path
                          d={`M 350 22 Q 274 ${midY - 1} 212 31`}
                          fill="none"
                          stroke={wire.primaryHex}
                          strokeWidth="7.5"
                          strokeLinecap="round"
                        />
                        {/* Exposed copper core right */}
                        <line x1="211" y1="31" x2="202" y2="33" stroke="#E0A96D" strokeWidth="2.4" strokeLinecap="round" />
                        <line x1="211" y1="32" x2="204" y2="36" stroke="#C68642" strokeWidth="1.6" strokeLinecap="round" />
                      </>
                    )}
                  </svg>

                  {/* Hover scissors affordance directly over cut center */}
                  {canCut && (
                    <div
                      className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-[#111315]/95 border border-[#F59E0B] text-[#F59E0B] shadow-lg transition-all duration-150 ${
                        isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                      }`}
                      aria-hidden="true"
                    >
                      <Scissors className="w-4 h-4" />
                    </div>
                  )}

                  {/* Spark burst particles when freshly cut */}
                  {sparks && (
                    <div
                      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    >
                      {sparks.map((s) => (
                        <span
                          key={s.id}
                          className="animate-spark-pop absolute block w-1.5 h-1.5 rounded-full"
                          style={
                            {
                              backgroundColor: s.color,
                              '--dx': s.dx,
                              '--dy': s.dy,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right label & state (non-hue-only text + icon) */}
                <div className="flex items-center justify-end gap-1.5 text-xs min-w-0">
                  {wire.isCut ? (
                    wire.cutResult === 'safe' ? (
                      <span className="flex items-center gap-1 font-semibold text-[#34D399] whitespace-nowrap">
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        Đúng
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 font-semibold text-[#F87171] whitespace-nowrap">
                        <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        Nhầm
                      </span>
                    )
                  ) : showAsSafeReveal ? (
                    <span className="flex items-center gap-1 font-semibold text-[#34D399] whitespace-nowrap">
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Dây đúng
                    </span>
                  ) : (
                    <span
                      className={`truncate font-medium whitespace-nowrap ${
                        isHovered ? 'text-[#FBBF24]' : 'text-[#C7CCD1]'
                      }`}
                    >
                      {isHovered ? 'Cắt dây này' : wire.label.replace('Dây ', '')}
                    </span>
                  )}
                </div>
              </button>
            </div>
          );
        })}

        {/* Protective polycarbonate glass guard overlay (slides away cleanly when open) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-[#1B2220]/30 backdrop-blur-[1px] border-t border-white/[0.12] transition-all duration-300 ease-out origin-top ${
            coverOpen ? 'opacity-0 -translate-y-full' : 'opacity-100 translate-y-0'
          }`}
        >
          <div className="absolute inset-0 c4-glass-reflection" />
          {/* Subtle diagonal safety tint lines near corners */}
          <div className="absolute right-3 bottom-2 text-[11px] font-mono text-white/35 select-none">
            BẢO VỆ
          </div>
        </div>
      </div>
    </div>
  );
};
