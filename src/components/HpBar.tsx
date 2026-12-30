"use client";

interface HpBarProps {
  current: number;
  max: number;
  accentColor?: string;
}

export function HpBar({ current, max, accentColor = "#ef4444" }: HpBarProps) {
  const safeMax = Math.max(1, max);
  const clamped = Math.max(0, Math.min(safeMax, current));
  const pct = (clamped / safeMax) * 100;

  const barColor =
    pct <= 25 ? "#f43f5e" : pct <= 55 ? "#f59e0b" : accentColor;

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-xs uppercase tracking-wider text-slate-200">
        <span className="font-pixel text-[10px] text-amber-300">BOSS HP</span>
        <span className="font-pixel text-[10px] tabular-nums">
          {clamped.toLocaleString()} / {safeMax.toLocaleString()}
        </span>
      </div>
      <div className="relative h-6 w-full overflow-hidden border-[3px] border-slate-300 bg-slate-950 shadow-[inset_0_3px_0_rgba(0,0,0,0.7)]">
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: barColor,
            boxShadow:
              "inset 0 4px 0 rgba(255,255,255,0.3), inset 0 -4px 0 rgba(0,0,0,0.3)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0,transparent_18px,rgba(0,0,0,0.18)_18px,rgba(0,0,0,0.18)_20px)]" />
      </div>
    </div>
  );
}
