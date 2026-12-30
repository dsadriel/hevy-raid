"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BOSSES,
  BOSS_ORDER,
  CLASSES,
} from "@/lib/bosses";
import {
  calculateBossHeal,
  calculateWorkoutDamage,
} from "@/lib/combat";
import { DEMO_WORKOUT_DECK } from "@/lib/demo-data";
import type { BossSlug, RaidState } from "@/lib/types";
import { HpBar } from "./HpBar";
import {
  Copy,
  Check,
  Flame,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from "lucide-react";

interface RaidArenaProps {
  initialState: RaidState;
  isDemo?: boolean;
}

interface FloatingNumber {
  id: number;
  label: string;
  color: string;
  isCrit?: boolean;
}

export function RaidArena({ initialState, isDemo = false }: RaidArenaProps) {
  const [raid, setRaid] = useState<RaidState>(initialState);
  const [deckIndex, setDeckIndex] = useState(0);
  const [bossAnim, setBossAnim] = useState<"idle" | "hit" | "heal">("idle");
  const [floaters, setFloaters] = useState<FloatingNumber[]>([]);
  const [copied, setCopied] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [filter, setFilter] = useState<"all" | "crit" | "boss">("all");
  const [showShareModal, setShowShareModal] = useState(false);

  const boss = BOSSES[raid.bossSlug];

  function playTone(kind: "hit" | "crit" | "heal" | "victory") {
    if (!soundOn || typeof window === "undefined") return;
    try {
      const ctx = new window.AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "crit" ? "square" : kind === "heal" ? "sine" : "sawtooth";
      const freq =
        kind === "crit" ? 520 : kind === "heal" ? 390 : kind === "victory" ? 660 : 190;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        kind === "heal" || kind === "victory" ? freq * 1.45 : freq * 0.45,
        ctx.currentTime + 0.16
      );
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch {
      // ignore audio errors
    }
  }

  function pushFloater(label: string, color: string, isCrit = false) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setFloaters((prev) => [...prev.slice(-3), { id, label, color, isCrit }]);
    setTimeout(() => {
      setFloaters((prev) => prev.filter((item) => item.id !== id));
    }, 1250);
  }

  function triggerBossAnim(kind: "hit" | "heal") {
    setBossAnim(kind);
    setTimeout(() => setBossAnim("idle"), kind === "hit" ? 460 : 720);
  }

  function handleSimulateWorkout() {
    if (raid.status === "defeated") return;

    const workout = DEMO_WORKOUT_DECK[deckIndex % DEMO_WORKOUT_DECK.length];
    const actor = raid.party[0];
    const breakdown = calculateWorkoutDamage({
      workout,
      avatarClass: actor.avatarClass,
      playerAvgVolume: 2100,
      workoutsThisWeekBefore: actor.workoutsThisWeek,
    });

    const newHp = Math.max(0, raid.currentHp - breakdown.totalDamage);
    const defeated = newHp === 0;
    const isCrit = breakdown.prCount > 0;

    setDeckIndex((idx) => idx + 1);
    triggerBossAnim("hit");
    pushFloater(
      `${isCrit ? "CRIT! " : ""}-${breakdown.totalDamage}`,
      isCrit ? "#facc15" : "#f87171",
      isCrit
    );
    playTone(defeated ? "victory" : isCrit ? "crit" : "hit");

    const message = isCrit
      ? `${actor.displayName} used ${breakdown.topExercise}! CRITICAL HIT (${breakdown.prCount} PR) — ${breakdown.totalDamage} DMG!`
      : `${actor.displayName} finished ${workout.title} (${breakdown.validSets} sets) — ${breakdown.totalDamage} DMG!`;

    const newLogs = [
      {
        id: `sim-${Date.now()}`,
        eventType: (isCrit ? "crit" : "attack") as "crit" | "attack",
        actorName: actor.displayName,
        actorClass: actor.avatarClass,
        damageDelta: -breakdown.totalDamage,
        message,
        occurredAt: new Date().toISOString(),
        exerciseTitle: breakdown.topExercise,
        prCount: breakdown.prCount,
      },
      ...raid.logs,
    ];

    if (defeated) {
      newLogs.unshift({
        id: `vic-${Date.now()}`,
        eventType: "victory",
        actorName: boss.name,
        damageDelta: 0,
        message: boss.victoryLine,
        occurredAt: new Date().toISOString(),
      });
    }

    setRaid({
      ...raid,
      currentHp: newHp,
      status: defeated ? "defeated" : "active",
      daysSinceLegDay: breakdown.includesLegDay ? 0 : raid.daysSinceLegDay + 1,
      party: raid.party.map((member, idx) =>
        idx === 0
          ? {
              ...member,
              totalDamage: member.totalDamage + breakdown.totalDamage,
              workoutsThisWeek: member.workoutsThisWeek + 1,
            }
          : member
      ),
      logs: newLogs,
    });
  }

  function handleLegDayCurse() {
    if (raid.status === "defeated") return;

    const hasCleric = raid.party.some((m) => m.avatarClass === "cleric");
    const healAmount = calculateBossHeal({
      maxHp: raid.maxHp,
      percent: 0.1,
      hasClericInParty: hasCleric,
    });
    const newHp = Math.min(raid.maxHp, raid.currentHp + healAmount);

    triggerBossAnim("heal");
    pushFloater(`+${healAmount} HP`, "#4ade80");
    playTone("heal");

    const taunt = boss.taunts[Math.floor(Math.random() * boss.taunts.length)];
    const clericNote = hasCleric ? " (Cleric reduced heal by 25%!)" : "";

    setRaid({
      ...raid,
      currentHp: newHp,
      daysSinceLegDay: Math.max(5, raid.daysSinceLegDay + 1),
      logs: [
        {
          id: `curse-${Date.now()}`,
          eventType: "boss_heal",
          actorName: boss.name,
          damageDelta: healAmount,
          message: `Skipped leg day! ${boss.name} cast ${boss.curseName} (+${healAmount} HP)${clericNote} — "${taunt}"`,
          occurredAt: new Date().toISOString(),
        },
        ...raid.logs,
      ],
    });
  }

  function handleSwitchBoss(slug: BossSlug) {
    setRaid({
      ...initialState,
      bossSlug: slug,
      currentHp: Math.round(initialState.maxHp * 0.72),
      status: "active",
      logs: [
        {
          id: `spawn-${Date.now()}`,
          eventType: "boss_taunt",
          actorName: BOSSES[slug].name,
          damageDelta: 0,
          message: `${BOSSES[slug].name} appeared! "${BOSSES[slug].taunts[0]}"`,
          occurredAt: new Date().toISOString(),
        },
        ...initialState.logs.slice(0, 3),
      ],
    });
  }

  function handleReset() {
    setRaid(initialState);
    setDeckIndex(0);
    setBossAnim("idle");
  }

  async function handleCopyInvite() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/join/${raid.inviteCode}`
        : `https://hevyraid.app/join/${raid.inviteCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  const visibleLogs = raid.logs.filter((log) => {
    if (filter === "crit") return log.eventType === "crit" || log.eventType === "victory";
    if (filter === "boss") return log.eventType === "boss_heal" || log.eventType === "boss_taunt";
    return true;
  });

  const sortedParty = [...raid.party].sort((a, b) => b.totalDamage - a.totalDamage);
  const topContributor = sortedParty[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      {/* Top Bar */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="font-pixel text-sm text-amber-300 hover:text-amber-200 sm:text-base"
          >
            HEVY RAID
          </Link>
          {isDemo && (
            <span className="border-2 border-amber-400 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
              DEMO MODE
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundOn((prev) => !prev)}
            className="pixel-btn flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 text-xs text-slate-200"
            title="Toggle 8-bit sound"
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundOn ? "SFX ON" : "SFX OFF"}
          </button>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="pixel-btn flex items-center gap-1.5 bg-indigo-600 px-3 py-1.5 text-xs text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "COPIED!" : "INVITE PARTY"}
          </button>

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="pixel-btn flex items-center gap-1.5 bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950"
          >
            <Sparkles className="h-3.5 w-3.5" />
            SHARE CARD
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Boss Arena */}
        <section className="pixel-panel p-4 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-slate-400">
                Weekly Boss • Party: {raid.partyName}
              </p>
              <h1 className="font-pixel mt-1 text-base text-white sm:text-xl">
                {boss.name}
              </h1>
              <p className="text-xs text-amber-300">{boss.title}</p>
            </div>

            <div className="flex items-center gap-2 border-2 border-slate-600 bg-slate-950/70 px-2.5 py-1.5 text-[11px]">
              <Flame
                className={`h-3.5 w-3.5 ${
                  raid.daysSinceLegDay >= 4 ? "text-red-400" : "text-emerald-400"
                }`}
              />
              <span>
                Leg Day:{" "}
                <strong
                  className={
                    raid.daysSinceLegDay >= 4 ? "text-red-400" : "text-emerald-400"
                  }
                >
                  {raid.daysSinceLegDay === 0
                    ? "DONE TODAY!"
                    : `${raid.daysSinceLegDay}d ago`}
                </strong>
              </span>
            </div>
          </div>

          <HpBar current={raid.currentHp} max={raid.maxHp} accentColor={boss.accentColor} />

          {/* Boss Sprite Stage */}
          <div className="relative my-5 flex min-h-[290px] items-center justify-center overflow-hidden border-[3px] border-slate-700 bg-[#111124] p-4 sm:min-h-[340px]">
            {/* Floating damage / heal numbers */}
            {floaters.map((f) => (
              <span
                key={f.id}
                className={`animate-damage-float font-pixel pointer-events-none absolute left-1/2 top-1/3 z-20 whitespace-nowrap drop-shadow-[0_4px_0_#000] ${
                  f.isCrit ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
                }`}
                style={{ color: f.color }}
              >
                {f.label}
              </span>
            ))}

            <img
              src={boss.spritePath}
              alt={boss.name}
              className={`pixel-sprite h-64 w-64 object-contain sm:h-72 sm:w-72 ${
                raid.status === "defeated"
                  ? "scale-95 opacity-35 grayscale"
                  : bossAnim === "hit"
                  ? "animate-boss-hit"
                  : bossAnim === "heal"
                  ? "animate-boss-heal"
                  : "animate-boss-idle"
              }`}
            />

            {raid.status === "defeated" && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/75 p-4 text-center">
                <p className="font-pixel text-xl text-amber-300 sm:text-2xl">
                  VICTORY!
                </p>
                <p className="mt-3 max-w-md text-xs text-slate-200 sm:text-sm">
                  {boss.victoryLine}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="pixel-btn mt-5 flex items-center gap-2 bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950"
                >
                  <RotateCcw className="h-4 w-4" />
                  FIGHT AGAIN
                </button>
              </div>
            )}
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSimulateWorkout}
              disabled={raid.status === "defeated"}
              className="pixel-btn flex flex-1 items-center justify-center gap-2 bg-emerald-500 px-4 py-3 text-xs font-bold uppercase text-slate-950 disabled:opacity-50 sm:text-sm"
            >
              <Swords className="h-4 w-4" />
              {isDemo ? "Simulate Workout" : "Sync Hevy Workouts"}
            </button>

            <button
              type="button"
              onClick={handleLegDayCurse}
              disabled={raid.status === "defeated"}
              className="pixel-btn flex items-center justify-center gap-2 bg-rose-600 px-4 py-3 text-xs font-bold uppercase text-white disabled:opacity-50"
            >
              <ShieldAlert className="h-4 w-4" />
              Leg Day Curse
            </button>

            {isDemo && (
              <button
                type="button"
                onClick={handleReset}
                className="pixel-btn bg-slate-700 px-3 py-3 text-xs text-slate-200"
                title="Reset demo raid"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Boss Switcher for Demo / Preview */}
          {isDemo && (
            <div className="mt-5 border-t-2 border-slate-700 pt-4">
              <p className="mb-2 text-[10px] uppercase tracking-widest text-slate-400">
                Preview Weekly Boss Roster
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {BOSS_ORDER.map((slug) => {
                  const active = slug === raid.bossSlug;
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => handleSwitchBoss(slug)}
                      className={`border-2 px-2 py-2 text-[10px] uppercase transition ${
                        active
                          ? "border-amber-400 bg-amber-400/20 text-amber-200"
                          : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {BOSSES[slug].name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right: Battle Log & Party */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Battle Log */}
          <section className="pixel-panel flex flex-col p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-pixel text-xs text-amber-300">BATTLE LOG</h2>
              <div className="flex gap-1 text-[10px]">
                {(["all", "crit", "boss"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`border px-2 py-0.5 uppercase ${
                      filter === tab
                        ? "border-amber-400 bg-amber-400/20 text-amber-200"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex max-h-64 flex-col gap-2 overflow-y-auto pr-1">
              {visibleLogs.map((log) => (
                <div
                  key={log.id}
                  className={`border-l-4 p-2.5 text-xs leading-relaxed ${
                    log.eventType === "crit"
                      ? "border-amber-400 bg-amber-500/10 text-amber-100"
                      : log.eventType === "boss_heal"
                      ? "border-rose-500 bg-rose-500/10 text-rose-100"
                      : log.eventType === "victory"
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                      : log.eventType === "boss_taunt"
                      ? "border-purple-400 bg-purple-500/10 text-purple-100"
                      : "border-slate-500 bg-slate-900/80 text-slate-200"
                  }`}
                >
                  <p>{log.message}</p>
                </div>
              ))}
              {visibleLogs.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500">
                  No events in this filter yet.
                </p>
              )}
            </div>
          </section>

          {/* Party Roster */}
          <section className="pixel-panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-pixel text-xs text-amber-300">
                PARTY ({raid.party.length}/10)
              </h2>
              <span className="text-[10px] uppercase text-slate-400">
                Weekly DMG
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {sortedParty.map((member, index) => {
                const cls = CLASSES[member.avatarClass];
                return (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between border-2 px-3 py-2 ${
                      member.isYou
                        ? "border-amber-400/70 bg-amber-400/10"
                        : "border-slate-700 bg-slate-900/80"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{cls.icon}</span>
                      <div>
                        <p className="text-xs font-bold text-white">
                          {index === 0 ? "👑 " : ""}
                          {member.displayName}
                          {member.isYou ? " (YOU)" : ""}
                        </p>
                        <p
                          className="text-[10px] uppercase"
                          style={{ color: cls.color }}
                        >
                          {cls.label} • {member.workoutsThisWeek} workouts
                        </p>
                      </div>
                    </div>
                    <span className="font-pixel text-[11px] tabular-nums text-emerald-300">
                      {member.totalDamage.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Share Card Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="pixel-panel w-full max-w-md p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-pixel text-xs text-amber-300">
                RAID SHARE CARD
              </h3>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                [CLOSE]
              </button>
            </div>

            <div className="border-[3px] border-amber-400 bg-[#111124] p-4 text-center">
              <p className="font-pixel text-[10px] text-amber-300">
                HEVY RAID • {raid.partyName.toUpperCase()}
              </p>
              <img
                src={boss.spritePath}
                alt={boss.name}
                className="pixel-sprite mx-auto my-3 h-36 w-36 object-contain"
              />
              <p className="font-pixel text-sm text-white">{boss.name}</p>
              <p className="mt-1 text-xs text-slate-300">
                HP Remaining: {raid.currentHp.toLocaleString()} /{" "}
                {raid.maxHp.toLocaleString()}
              </p>
              {topContributor && (
                <p className="mt-2 text-xs text-emerald-300">
                  MVP: {topContributor.displayName} ({topContributor.totalDamage.toLocaleString()} DMG)
                </p>
              )}
              <p className="mt-3 text-[10px] uppercase text-slate-400">
                Invite code: {raid.inviteCode}
              </p>
            </div>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              Screenshot or share your invite link to recruit friends on Discord & Reddit!
            </p>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="pixel-btn mt-3 w-full bg-indigo-600 py-2.5 text-xs font-bold uppercase text-white"
            >
              {copied ? "INVITE LINK COPIED!" : "COPY INVITE LINK"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
