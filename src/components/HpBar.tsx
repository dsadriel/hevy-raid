"use client";

import { useEffect, useState } from "react";

interface HpBarProps {
  current: number;
  max: number;
  accentColor?: string;
  compact?: boolean;
}

export function HpBar({
  current,
  max,
  accentColor = "#dc4c4c",
  compact = false,
}: HpBarProps) {
  const safeMax = Math.max(1, max);
  const clamped = Math.max(0, Math.min(safeMax, current));
  const pct = (clamped / safeMax) * 100;
  const isEnraged = clamped > 0 && clamped / safeMax <= 0.3;

  const [ghostPct, setGhostPct] = useState(pct);

  useEffect(() => {
    if (pct >= ghostPct) {
      setGhostPct(pct);
      return;
    }
    const timer = window.setTimeout(() => {
      setGhostPct(pct);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [pct, ghostPct]);

  const barColor = isEnraged ? "#dc4c4c" : accentColor;

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-[#d6cfc4]">
            Boss HP
          </span>
          {isEnraged && (
            <span className="animate-enrage-pulse rounded bg-[#dc4c4c]/90 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
              Enraged
            </span>
          )}
        </div>
        <span
          className={`font-pixel tabular-nums text-[#f4efe6] drop-shadow-[0_1px_0_rgba(0,0,0,0.85)] ${
            compact ? "text-[9px]" : "text-[10px]"
          }`}
        >
          {clamped.toLocaleString()} / {safeMax.toLocaleString()}
        </span>
      </div>

      <div
        className={`relative w-full overflow-hidden rounded-full bg-black/70 ring-1 ${
          isEnraged ? "ring-[#dc4c4c]/70" : "ring-white/20"
        } ${compact ? "h-3.5" : "h-4"}`}
      >
        {/* Ghost Drain Bar */}
        <div
          className="absolute inset-y-0 left-0 bg-[#f4efe6]/75 transition-[width] duration-700 ease-out"
          style={{ width: `${ghostPct}%` }}
        />

        {/* Active HP Fill */}
        <div
          className="relative h-full transition-[width] duration-200 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: barColor,
            boxShadow: "inset 0 2px 0 rgba(255,255,255,0.22)",
          }}
        />

        {/* Subtle 25% markers */}
        <div className="pointer-events-none absolute inset-0">
          {[25, 50, 75].map((mark) => (
            <div
              key={mark}
              className="absolute inset-y-0 w-px bg-black/45"
              style={{ left: `${mark}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
