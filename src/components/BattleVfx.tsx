"use client";

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";

export type BattleVfxType = "none" | "attack" | "crit" | "heal";

interface BattleVfxProps {
  effect: BattleVfxType;
  triggerKey: number;
}

interface SparkConfig {
  tx: string;
  ty: string;
  size: number;
  delay: string;
  color: string;
}

const ATTACK_SPARKS: SparkConfig[] = [
  { tx: "-86px", ty: "-58px", size: 8, delay: "0ms", color: "#ffffff" },
  { tx: "92px", ty: "-64px", size: 10, delay: "15ms", color: "#fef08a" },
  { tx: "-105px", ty: "12px", size: 7, delay: "30ms", color: "#f87171" },
  { tx: "102px", ty: "18px", size: 8, delay: "10ms", color: "#ffffff" },
  { tx: "-48px", ty: "-96px", size: 7, delay: "25ms", color: "#fb923c" },
  { tx: "52px", ty: "-90px", size: 9, delay: "0ms", color: "#ffffff" },
  { tx: "-74px", ty: "62px", size: 8, delay: "35ms", color: "#fca5a5" },
  { tx: "76px", ty: "56px", size: 7, delay: "20ms", color: "#fde047" },
  { tx: "0px", ty: "-108px", size: 8, delay: "40ms", color: "#ffffff" },
  { tx: "-18px", ty: "88px", size: 7, delay: "15ms", color: "#f87171" },
];

const CRIT_SPARKS: SparkConfig[] = [
  { tx: "-120px", ty: "-72px", size: 12, delay: "0ms", color: "#facc15" },
  { tx: "124px", ty: "-76px", size: 12, delay: "10ms", color: "#ffffff" },
  { tx: "-135px", ty: "8px", size: 10, delay: "20ms", color: "#fde047" },
  { tx: "136px", ty: "10px", size: 10, delay: "5ms", color: "#f59e0b" },
  { tx: "-62px", ty: "-126px", size: 10, delay: "25ms", color: "#ffffff" },
  { tx: "66px", ty: "-122px", size: 12, delay: "0ms", color: "#facc15" },
  { tx: "-96px", ty: "76px", size: 10, delay: "30ms", color: "#fef08a" },
  { tx: "98px", ty: "78px", size: 10, delay: "15ms", color: "#facc15" },
  { tx: "0px", ty: "-136px", size: 11, delay: "35ms", color: "#ffffff" },
  { tx: "-12px", ty: "110px", size: 9, delay: "20ms", color: "#fbbf24" },
  { tx: "-110px", ty: "-28px", size: 8, delay: "40ms", color: "#ffffff" },
  { tx: "112px", ty: "-24px", size: 8, delay: "30ms", color: "#fde047" },
];

const HEAL_CROSSES = [
  { left: "18%", bottom: "18%", delay: "0ms", size: 18 },
  { left: "34%", bottom: "8%", delay: "120ms", size: 22 },
  { left: "52%", bottom: "16%", delay: "60ms", size: 16 },
  { left: "68%", bottom: "10%", delay: "180ms", size: 24 },
  { left: "80%", bottom: "22%", delay: "90ms", size: 18 },
  { left: "44%", bottom: "26%", delay: "240ms", size: 14 },
];

export function BattleVfx({ effect, triggerKey }: BattleVfxProps) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (effect === "none" || triggerKey === 0) {
      setActive(false);
      return;
    }
    setActive(true);
    const duration = effect === "heal" ? 950 : 620;
    const timer = window.setTimeout(() => setActive(false), duration);
    return () => window.clearTimeout(timer);
  }, [effect, triggerKey]);

  if (!active || effect === "none") return null;

  return (
    <div
      key={`${effect}-${triggerKey}`}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible"
      aria-hidden="true"
    >
      {/* ATTACK: Diagonal slash + white/red sparks */}
      {effect === "attack" && (
        <>
          <svg
            viewBox="0 0 220 220"
            className="h-56 w-56 drop-shadow-[0_0_12px_rgba(255,255,255,0.9)] sm:h-64 sm:w-64"
          >
            <path
              d="M28 192 L192 28"
              stroke="#ffffff"
              strokeWidth="12"
              strokeLinecap="square"
              fill="none"
              className="animate-slash-strike"
            />
            <path
              d="M42 198 L200 40"
              stroke="#ef4444"
              strokeWidth="6"
              strokeLinecap="square"
              fill="none"
              className="animate-slash-strike"
              style={{ animationDelay: "40ms" }}
            />
          </svg>

          {ATTACK_SPARKS.map((spark, i) => {
            const style: CSSProperties & Record<string, string> = {
              width: `${spark.size}px`,
              height: `${spark.size}px`,
              backgroundColor: spark.color,
              animationDelay: spark.delay,
              boxShadow: `0 0 8px ${spark.color}`,
              "--tx": spark.tx,
              "--ty": spark.ty,
            };
            return (
              <div
                key={i}
                className="animate-particle-burst absolute left-1/2 top-1/2"
                style={style}
              />
            );
          })}
        </>
      )}

      {/* CRIT: Golden lightning/arcane burst + white-gold screen flash + 12 sparks */}
      {effect === "crit" && (
        <>
          <div className="animate-screen-flash-gold absolute -inset-24 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.92)_0%,rgba(250,204,21,0.55)_38%,transparent_72%)]" />

          <svg
            viewBox="0 0 260 260"
            className="h-64 w-64 drop-shadow-[0_0_18px_rgba(250,204,21,0.95)] sm:h-72 sm:w-72"
          >
            {/* Outer arcane burst rays */}
            <g className="animate-slash-strike">
              <path d="M130 8 L146 92 L228 42 L166 116 L252 130 L166 144 L228 218 L146 168 L130 252 L114 168 L32 218 L94 144 L8 130 L94 116 L32 42 L114 92 Z" fill="rgba(250,204,21,0.45)" stroke="#fef08a" strokeWidth="4" />
            </g>
            {/* Golden lightning bolt */}
            <path
              d="M158 14 L106 112 L144 112 L94 242 L168 126 L128 126 Z"
              fill="#ffffff"
              stroke="#f59e0b"
              strokeWidth="5"
              strokeLinejoin="miter"
              className="animate-slash-strike"
            />
            {/* Cross slash */}
            <path
              d="M30 218 L230 34"
              stroke="#facc15"
              strokeWidth="10"
              strokeLinecap="square"
              fill="none"
              className="animate-slash-strike"
            />
          </svg>

          {CRIT_SPARKS.map((spark, i) => {
            const style: CSSProperties & Record<string, string> = {
              width: `${spark.size}px`,
              height: `${spark.size}px`,
              backgroundColor: spark.color,
              animationDelay: spark.delay,
              boxShadow: `0 0 12px ${spark.color}`,
              "--tx": spark.tx,
              "--ty": spark.ty,
            };
            return (
              <div
                key={i}
                className="animate-particle-burst absolute left-1/2 top-1/2"
                style={style}
              />
            );
          })}
        </>
      )}

      {/* HEAL / CURSE: Green upward aura + rising pixel crosses */}
      {effect === "heal" && (
        <>
          <div className="animate-aura-rise absolute inset-x-4 bottom-2 h-36 rounded-t-full bg-[radial-gradient(ellipse_at_bottom,rgba(34,197,94,0.65)_0%,rgba(74,222,128,0.22)_50%,transparent_75%)]" />
          {HEAL_CROSSES.map((cross, i) => (
            <div
              key={i}
              className="animate-aura-rise absolute font-pixel font-bold text-emerald-300 drop-shadow-[0_0_8px_#22c55e]"
              style={{
                left: cross.left,
                bottom: cross.bottom,
                fontSize: `${cross.size}px`,
                animationDelay: cross.delay,
              }}
            >
              +
            </div>
          ))}
        </>
      )}
    </div>
  );
}
