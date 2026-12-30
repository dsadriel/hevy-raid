"use client";

import { BOSSES, CLASSES } from "@/lib/bosses";
import type { PartyMember, RaidState } from "@/lib/types";
import { BattleVfx, type BattleVfxType } from "./BattleVfx";
import { HpBar } from "./HpBar";
import { RotateCcw, SkipForward, Trophy } from "lucide-react";

export interface FloatingNumber {
  id: number;
  label: string;
  color: string;
  isCrit?: boolean;
  offsetX: number;
  topPct: number;
}

interface BattleStageProps {
  raid: RaidState;
  bossAnim: "idle" | "hit" | "heal";
  shakeKind: "none" | "light" | "crit";
  shakeKey: number;
  vfxEffect: BattleVfxType;
  vfxKey: number;
  activeHeroId: string | null;
  speechText: string;
  speechKey: number;
  chainStep: number;
  floaters: FloatingNumber[];
  totalDamageDealt: number;
  totalTurns: number;
  mvp: PartyMember | undefined;
  onNextBoss: () => void;
  onFightAgain: () => void;
}

export function BattleStage({
  raid,
  bossAnim,
  shakeKind,
  shakeKey,
  vfxEffect,
  vfxKey,
  activeHeroId,
  speechText,
  speechKey,
  chainStep,
  floaters,
  totalDamageDealt,
  totalTurns,
  mvp,
  onNextBoss,
  onFightAgain,
}: BattleStageProps) {
  const boss = BOSSES[raid.bossSlug];
  const isEnraged =
    raid.currentHp > 0 && raid.currentHp / Math.max(1, raid.maxHp) <= 0.3;

  const shakeClass =
    shakeKind === "crit"
      ? "animate-arena-shake"
      : shakeKind === "light"
      ? "animate-arena-shake-light"
      : "";

  const displayParty = raid.party.slice(0, 4);

  return (
    <div
      key={shakeKey}
      className={`relative overflow-hidden rounded-xl border border-[#f4efe6]/12 bg-[#110f14] shadow-2xl ${shakeClass}`}
    >
      {/* Full-bleed Dungeon Arena */}
      <div
        className="relative flex min-h-[395px] w-full flex-col justify-between bg-cover bg-center sm:min-h-[410px]"
        style={{ backgroundImage: "url('/arena/gym_dungeon.jpg')" }}
      >
        {/* Soft natural gradients so art breathes and HUD stays legible */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(12,10,16,0.62)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0e0c12]/90 via-[#0e0c12]/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0e0c12]/92 via-[#0e0c12]/45 to-transparent" />

        {/* Enraged warm crimson edge pulse */}
        {isEnraged && raid.status === "active" && (
          <div className="animate-enrage-aura-ring pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_60px_rgba(220,76,76,0.4)]" />
        )}

        {/* Crit flash */}
        {vfxEffect === "crit" && vfxKey > 0 && (
          <div
            key={`flash-${vfxKey}`}
            className="animate-screen-flash-gold pointer-events-none absolute inset-0 z-10 bg-amber-200/30"
          />
        )}

        {/* Ultra-subtle scanlines */}
        <div className="scanlines absolute inset-0 z-10 opacity-15" />

        {/* TOP HUD — directly over soft top gradient, no heavy box */}
        <div className="relative z-20 px-4 pt-3.5 sm:px-5 sm:pt-4">
          <div className="mb-2 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h1 className="font-pixel text-xs text-[#f4efe6] drop-shadow-[0_2px_0_rgba(0,0,0,0.85)] sm:text-sm">
                  {boss.name}
                </h1>
                <span className="text-xs text-[#d6cfc4]/90">{boss.title}</span>
              </div>
            </div>

            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm ${
                raid.daysSinceLegDay === 0
                  ? "bg-[#34b37a]/20 text-[#86e3b9]"
                  : raid.daysSinceLegDay >= 4
                  ? "bg-[#dc4c4c]/25 text-[#f7a8a8]"
                  : "bg-black/45 text-[#d6cfc4]"
              }`}
            >
              {raid.daysSinceLegDay === 0
                ? "Legs done today"
                : `Legs ${raid.daysSinceLegDay}d ago`}
            </span>
          </div>

          <HpBar
            current={raid.currentHp}
            max={raid.maxHp}
            accentColor="#dc4c4c"
            compact
          />
        </div>

        {/* CENTER: Boss Speech Bubble + Boss Sprite */}
        <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-3 pt-2 sm:px-6">
          {chainStep > 0 && (
            <div
              key={`chain-${chainStep}`}
              className="animate-speech-pop pointer-events-none absolute right-3 top-2 z-40 rounded-md bg-[#e5a93c] px-2.5 py-1 font-pixel text-[10px] text-[#16131a] shadow-lg sm:right-5"
            >
              {chainStep}× Chain
            </div>
          )}

          {/* Warm parchment speech bubble centered cleanly above boss */}
          {speechText && raid.status !== "defeated" && (
            <div
              key={speechKey}
              className="animate-speech-pop relative z-30 mb-3 w-fit max-w-[90%] rounded-lg bg-[#f6efe0] px-3.5 py-1.5 text-center text-xs font-medium leading-snug text-[#1c1822] shadow-[0_6px_18px_rgba(0,0,0,0.45)] sm:max-w-[360px] sm:text-[13px]"
            >
              <p>{speechText}</p>
              <div className="pointer-events-none absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-[#f6efe0]" />
            </div>
          )}

          {/* Boss Anchor */}
          <div className="relative flex flex-col items-center justify-end">
            {floaters.map((f) => (
              <span
                key={f.id}
                className={`animate-damage-float font-pixel pointer-events-none absolute z-30 whitespace-nowrap drop-shadow-[0_3px_0_rgba(0,0,0,0.9)] ${
                  f.isCrit ? "text-lg sm:text-2xl" : "text-sm sm:text-lg"
                }`}
                style={{
                  color: f.color,
                  left: `calc(50% + ${f.offsetX}px)`,
                  top: `${f.topPct}%`,
                }}
              >
                {f.label}
              </span>
            ))}

            <BattleVfx effect={vfxEffect} triggerKey={vfxKey} />

            {isEnraged && raid.status === "active" && (
              <div className="animate-enrage-aura-ring pointer-events-none absolute inset-x-4 bottom-6 top-2 rounded-full bg-[radial-gradient(circle,rgba(220,76,76,0.45)_0%,rgba(220,76,76,0.12)_55%,transparent_75%)] blur-[2px]" />
            )}

            <img
              src={boss.spritePath}
              alt={boss.name}
              className={`pixel-sprite relative z-10 h-44 w-56 object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.68)] sm:h-48 sm:w-64 ${
                raid.status === "defeated"
                  ? "translate-y-2 scale-90 opacity-25 grayscale transition-all duration-700"
                  : bossAnim === "hit"
                  ? "animate-boss-hit"
                  : bossAnim === "heal"
                  ? "animate-boss-heal"
                  : "animate-boss-idle"
              }`}
            />

            <div className="pointer-events-none -mt-3 h-4 w-40 rounded-full bg-black/60 blur-[2px] sm:w-52" />
          </div>
        </div>

        {/* LOWER FOREGROUND: Clean grounded heroes, no heavy boxes */}
        <div className="relative z-20 px-2 pb-3 pt-1 sm:px-5 sm:pb-4">
          <div className="mx-auto grid max-w-2xl grid-cols-4 gap-2 sm:gap-4">
            {displayParty.map((member) => {
              const cls = CLASSES[member.avatarClass];
              const isAttacking = activeHeroId === member.id;
              const isMvp = mvp?.id === member.id && member.totalDamage > 0;
              return (
                <div
                  key={member.id}
                  className={`relative flex flex-col items-center ${
                    isAttacking ? "z-30" : "z-10"
                  }`}
                >
                  <div
                    className={`relative flex h-20 w-full items-end justify-center sm:h-24 ${
                      isAttacking ? "animate-hero-lunge" : ""
                    }`}
                  >
                    <img
                      src={cls.spritePath}
                      alt={`${member.displayName}, ${cls.label}`}
                      className="pixel-sprite h-full w-auto max-w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.75)]"
                      style={
                        isAttacking
                          ? { filter: `drop-shadow(0 0 12px #e5a93c)` }
                          : undefined
                      }
                    />
                  </div>

                  {/* Subtle floor shadow with soft class tint only while attacking */}
                  <div
                    className="pointer-events-none -mt-1.5 h-2.5 w-14 rounded-full transition-all sm:w-18"
                    style={{
                      backgroundColor: isAttacking
                        ? "rgba(229, 169, 60, 0.45)"
                        : "rgba(0, 0, 0, 0.58)",
                      boxShadow: isAttacking
                        ? "0 0 16px rgba(229,169,60,0.65)"
                        : "none",
                    }}
                  />

                  {/* Minimal legible caption directly on dark floor gradient */}
                  <div className="mt-1.5 text-center">
                    <p
                      className={`flex items-center justify-center gap-1 text-[11px] font-semibold leading-tight sm:text-xs ${
                        isAttacking || isMvp
                          ? "text-[#f4efe6]"
                          : "text-[#d6cfc4]"
                      }`}
                    >
                      {isMvp && (
                        <span
                          aria-label="MVP"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5a93c]"
                        />
                      )}
                      <span className="truncate">{member.displayName}</span>
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium tabular-nums text-[#9e96a8]">
                      {member.totalDamage.toLocaleString()} dmg
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* VICTORY OVERLAY */}
        {raid.status === "defeated" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0e0c12]/80 p-5 backdrop-blur-sm">
            <div className="animate-speech-pop surface-card flex w-full max-w-md flex-col items-center p-6 text-center shadow-2xl">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#e5a93c]/15 text-[#e5a93c]">
                <Trophy className="h-5 w-5" />
              </div>
              <h2 className="font-pixel text-sm text-[#f4efe6]">Victory!</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#c9c2d1]">
                {boss.victoryLine}
              </p>

              <div className="my-5 grid w-full grid-cols-3 gap-3 border-y border-[#f4efe6]/10 py-3.5 text-center">
                <div>
                  <p className="text-[11px] text-[#9e96a8]">Attacks</p>
                  <p className="mt-0.5 text-base font-semibold text-[#f4efe6]">
                    {totalTurns}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9e96a8]">Total damage</p>
                  <p className="mt-0.5 text-base font-semibold tabular-nums text-[#f4efe6]">
                    {totalDamageDealt.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9e96a8]">MVP</p>
                  <p className="mt-0.5 truncate text-base font-semibold text-[#e5a93c]">
                    {mvp ? mvp.displayName : "Party"}
                  </p>
                </div>
              </div>

              <div className="flex w-full gap-2.5">
                <button
                  type="button"
                  onClick={onNextBoss}
                  className="btn-primary flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm"
                >
                  <SkipForward className="h-4 w-4" />
                  Next boss
                </button>
                <button
                  type="button"
                  onClick={onFightAgain}
                  className="btn-secondary flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  Fight again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
