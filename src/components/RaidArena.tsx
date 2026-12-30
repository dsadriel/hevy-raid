"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BOSSES, BOSS_ORDER, CLASSES } from "@/lib/bosses";
import { calculateBossHeal, calculateWorkoutDamage } from "@/lib/combat";
import {
  playAttackSfx,
  playClickSfx,
  playCritSfx,
  playCurseSfx,
  playVictorySfx,
} from "@/lib/sfx";
import type {
  AvatarClass,
  BattleLogEntry,
  BossSlug,
  RaidState,
  WorkoutInput,
} from "@/lib/types";
import { BattleStage, type FloatingNumber } from "./BattleStage";
import type { BattleVfxType } from "./BattleVfx";
import { MoveDeck, MOVE_PRESETS } from "./MoveDeck";
import { ShareCardModal } from "./ShareCardModal";
import { Check, Copy, Share2, Volume2, VolumeX } from "lucide-react";

interface RaidArenaProps {
  initialState: RaidState;
  isDemo?: boolean;
}

const FLOATER_X_LANES = [-72, 0, 72, -36, 36];
const FLOATER_Y_LANES = [24, 34, 18];

const HIT_REACTIONS = [
  "Oof. Watch the bumper plates.",
  "Hey, that wasn't a deload.",
  "Someone actually trained today.",
  "Please stop adding 2.5 kg.",
];

const CRIT_REACTIONS = [
  "A PR? That actually hurt.",
  "Check those plates for magnets.",
  "Impossible… progressive overload.",
];

const LEG_REACTIONS = [
  "Wait, you actually squatted?",
  "My upper-body aura is fading.",
  "Not below parallel!",
];

const CHAIN_WORKOUTS_BY_CLASS: Record<AvatarClass, WorkoutInput> = {
  warrior: MOVE_PRESETS[0].workout,
  mage: MOVE_PRESETS[2].workout,
  rogue: MOVE_PRESETS[3].workout,
  cleric: {
    id: "chain-cleric-strike",
    title: "Mobility & Kettlebell Guard",
    occurredAt: "2026-12-30T19:00:00Z",
    exercises: [
      {
        title: "Kettlebell Goblet Squat",
        primaryMuscleGroup: "quadriceps",
        equipment: "kettlebell",
        sets: [
          { type: "normal", weightKg: 32, reps: 12 },
          { type: "normal", weightKg: 32, reps: 12 },
          { type: "normal", weightKg: 32, reps: 12 },
        ],
      },
      {
        title: "Farmer's Carry",
        primaryMuscleGroup: "full_body",
        equipment: "dumbbell",
        sets: [
          { type: "normal", weightKg: 40, reps: 10 },
          { type: "normal", weightKg: 40, reps: 10 },
          { type: "normal", weightKg: 40, reps: 10, isPR: true },
        ],
      },
    ],
  },
};

export function RaidArena({ initialState, isDemo = false }: RaidArenaProps) {
  const [raid, setRaid] = useState<RaidState>(initialState);
  const raidRef = useRef<RaidState>(initialState);
  const timersRef = useRef<number[]>([]);
  const floaterSeqRef = useRef(0);
  const copyTimerRef = useRef<number | null>(null);

  const [bossAnim, setBossAnim] = useState<"idle" | "hit" | "heal">("idle");
  const [shakeKind, setShakeKind] = useState<"none" | "light" | "crit">("none");
  const [shakeKey, setShakeKey] = useState(0);
  const [vfxEffect, setVfxEffect] = useState<BattleVfxType>("none");
  const [vfxKey, setVfxKey] = useState(0);
  const [activeHeroId, setActiveHeroId] = useState<string | null>(null);
  const [chainStep, setChainStep] = useState(0);
  const [isChaining, setIsChaining] = useState(false);
  const [floaters, setFloaters] = useState<FloatingNumber[]>([]);
  const [speechText, setSpeechText] = useState(
    BOSSES[initialState.bossSlug].taunts[0]
  );
  const [speechKey, setSpeechKey] = useState(1);

  const [copied, setCopied] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [sideTab, setSideTab] = useState<"log" | "party" | "bosses">("log");
  const [filter, setFilter] = useState<"all" | "crit" | "boss">("all");
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    raidRef.current = raid;
  }, [raid]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [clearAllTimers]);

  const boss = BOSSES[raid.bossSlug];

  function pushFloater(label: string, color: string, isCrit = false) {
    const seq = floaterSeqRef.current++;
    const id = Date.now() + seq;
    const offsetX = FLOATER_X_LANES[seq % FLOATER_X_LANES.length];
    const topPct = FLOATER_Y_LANES[seq % FLOATER_Y_LANES.length];
    setFloaters((prev) => [
      ...prev.slice(-4),
      { id, label, color, isCrit, offsetX, topPct },
    ]);
    schedule(() => {
      setFloaters((prev) => prev.filter((item) => item.id !== id));
    }, 1250);
  }

  function updateSpeech(text: string) {
    setSpeechText(text);
    setSpeechKey((k) => k + 1);
  }

  function executeWorkoutAttack(params: {
    heroId: string;
    workout: WorkoutInput;
    moveLabel: string;
    comboCount?: number;
  }): boolean {
    const current = raidRef.current;
    if (current.status === "defeated") return false;

    const currentBoss = BOSSES[current.bossSlug];
    const heroIndex = Math.max(
      0,
      current.party.findIndex((m) => m.id === params.heroId)
    );
    const actor = current.party[heroIndex] ?? current.party[0];
    if (!actor) return false;

    const breakdown = calculateWorkoutDamage({
      workout: params.workout,
      avatarClass: actor.avatarClass,
      playerAvgVolume: 2100,
      workoutsThisWeekBefore: actor.workoutsThisWeek,
    });

    const newHp = Math.max(0, current.currentHp - breakdown.totalDamage);
    const defeated = newHp === 0;
    const wasAboveEnrage =
      current.currentHp / Math.max(1, current.maxHp) > 0.3;
    const justEnraged =
      !defeated && wasAboveEnrage && newHp / Math.max(1, current.maxHp) <= 0.3;
    const isCrit = breakdown.prCount > 0;

    setActiveHeroId(actor.id);
    schedule(() => setActiveHeroId(null), 460);

    setBossAnim("hit");
    schedule(() => setBossAnim("idle"), 460);

    setVfxEffect(isCrit ? "crit" : "attack");
    setVfxKey((k) => k + 1);

    setShakeKind(isCrit ? "crit" : "light");
    setShakeKey((k) => k + 1);

    pushFloater(
      `${isCrit ? "CRIT! " : ""}-${breakdown.totalDamage}`,
      isCrit ? "#f4c44e" : "#f4a4a4",
      isCrit
    );

    if (soundOn) {
      if (defeated) playVictorySfx();
      else if (isCrit) playCritSfx();
      else playAttackSfx();
    }

    if (justEnraged) {
      updateSpeech("Okay, now I'm taking you seriously.");
    } else if (breakdown.includesLegDay) {
      updateSpeech(
        LEG_REACTIONS[Math.floor(Math.random() * LEG_REACTIONS.length)]
      );
    } else if (isCrit) {
      updateSpeech(
        CRIT_REACTIONS[Math.floor(Math.random() * CRIT_REACTIONS.length)]
      );
    } else {
      updateSpeech(
        HIT_REACTIONS[Math.floor(Math.random() * HIT_REACTIONS.length)]
      );
    }

    const comboPrefix = params.comboCount ? `Chain ${params.comboCount}× · ` : "";
    const legNote = breakdown.includesLegDay ? " Leg day reset." : "";
    const message = isCrit
      ? `${comboPrefix}${actor.displayName} hit ${params.moveLabel} for ${breakdown.totalDamage} damage (PR crit).${legNote}`
      : `${comboPrefix}${actor.displayName} logged ${params.moveLabel} for ${breakdown.totalDamage} damage.${legNote}`;

    const newLogs: BattleLogEntry[] = [
      {
        id: `atk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        eventType: isCrit ? "crit" : "attack",
        actorName: actor.displayName,
        actorClass: actor.avatarClass,
        heroId: actor.id,
        comboCount: params.comboCount,
        damageDelta: -breakdown.totalDamage,
        message,
        occurredAt: new Date().toISOString(),
        exerciseTitle: breakdown.topExercise,
        prCount: breakdown.prCount,
      },
      ...current.logs,
    ];

    if (defeated) {
      newLogs.unshift({
        id: `vic-${Date.now()}`,
        eventType: "victory",
        actorName: currentBoss.name,
        damageDelta: 0,
        message: currentBoss.victoryLine,
        occurredAt: new Date().toISOString(),
      });
    }

    const nextState: RaidState = {
      ...current,
      currentHp: newHp,
      status: defeated ? "defeated" : "active",
      daysSinceLegDay: breakdown.includesLegDay
        ? 0
        : current.daysSinceLegDay + 1,
      party: current.party.map((member, idx) =>
        idx === heroIndex
          ? {
              ...member,
              totalDamage: member.totalDamage + breakdown.totalDamage,
              workoutsThisWeek: member.workoutsThisWeek + 1,
            }
          : member
      ),
      logs: newLogs,
    };

    raidRef.current = nextState;
    setRaid(nextState);
    return !defeated;
  }

  function handlePartyChainAttack() {
    if (isChaining || raidRef.current.status === "defeated") return;
    const heroes = raidRef.current.party.slice(0, 4);
    if (heroes.length === 0) return;

    setIsChaining(true);
    setChainStep(0);

    heroes.forEach((hero, index) => {
      schedule(() => {
        if (raidRef.current.status === "defeated") {
          setChainStep(0);
          setIsChaining(false);
          return;
        }
        const step = index + 1;
        setChainStep(step);
        const workout = CHAIN_WORKOUTS_BY_CLASS[hero.avatarClass];
        const stillAlive = executeWorkoutAttack({
          heroId: hero.id,
          workout: { ...workout, occurredAt: new Date().toISOString() },
          moveLabel: workout.title,
          comboCount: step,
        });

        if (!stillAlive || index === heroes.length - 1) {
          schedule(() => {
            setChainStep(0);
            setIsChaining(false);
          }, 480);
        }
      }, index * 520);
    });
  }

  function handleLegDayCurse() {
    if (isChaining || raidRef.current.status === "defeated") return;
    const current = raidRef.current;
    const currentBoss = BOSSES[current.bossSlug];

    const hasCleric = current.party.some((m) => m.avatarClass === "cleric");
    const healAmount = calculateBossHeal({
      maxHp: current.maxHp,
      percent: 0.1,
      hasClericInParty: hasCleric,
    });
    const newHp = Math.min(current.maxHp, current.currentHp + healAmount);

    setBossAnim("heal");
    schedule(() => setBossAnim("idle"), 760);

    setVfxEffect("heal");
    setVfxKey((k) => k + 1);

    pushFloater(`+${healAmount} HP`, "#86e3b9");
    if (soundOn) playCurseSfx();

    const taunt =
      currentBoss.taunts[Math.floor(Math.random() * currentBoss.taunts.length)];
    updateSpeech(taunt);

    const clericNote = hasCleric ? " Cleric softened the heal by 25%." : "";

    const nextState: RaidState = {
      ...current,
      currentHp: newHp,
      daysSinceLegDay: Math.max(5, current.daysSinceLegDay + 1),
      logs: [
        {
          id: `curse-${Date.now()}`,
          eventType: "boss_heal",
          actorName: currentBoss.name,
          damageDelta: healAmount,
          message: `Skipped leg day — ${currentBoss.name} healed +${healAmount} HP with ${currentBoss.curseName}.${clericNote}`,
          occurredAt: new Date().toISOString(),
        },
        ...current.logs,
      ],
    };

    raidRef.current = nextState;
    setRaid(nextState);
  }

  function resetVisualTransientState() {
    clearAllTimers();
    setIsChaining(false);
    setChainStep(0);
    setActiveHeroId(null);
    setBossAnim("idle");
    setShakeKind("none");
    setVfxEffect("none");
    setFloaters([]);
  }

  function handleSwitchBoss(slug: BossSlug) {
    resetVisualTransientState();
    if (soundOn) playClickSfx();

    const targetBoss = BOSSES[slug];
    const freshPartyLogs = initialState.logs.filter(
      (l) => l.eventType !== "boss_taunt" && l.eventType !== "boss_heal"
    );
    const nextState: RaidState = {
      ...initialState,
      bossSlug: slug,
      currentHp: Math.round(initialState.maxHp * 0.72),
      status: "active",
      logs: [
        {
          id: `spawn-${slug}-${Date.now()}`,
          eventType: "boss_taunt",
          actorName: targetBoss.name,
          damageDelta: 0,
          message: `New boss spawned: ${targetBoss.name} — "${targetBoss.taunts[0]}"`,
          occurredAt: new Date().toISOString(),
        },
        ...freshPartyLogs.slice(0, 2),
      ],
    };
    raidRef.current = nextState;
    setRaid(nextState);
    updateSpeech(targetBoss.taunts[0]);
  }

  function handleNextBoss() {
    const idx = BOSS_ORDER.indexOf(raid.bossSlug);
    const nextSlug = BOSS_ORDER[(idx + 1) % BOSS_ORDER.length];
    handleSwitchBoss(nextSlug);
  }

  function handleReset() {
    resetVisualTransientState();
    if (soundOn) playClickSfx();
    raidRef.current = initialState;
    setRaid(initialState);
    updateSpeech(BOSSES[initialState.bossSlug].taunts[0]);
  }

  async function handleCopyInvite() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/join/${raid.inviteCode}`
        : `https://hevyraid.app/join/${raid.inviteCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  const visibleLogs = raid.logs.filter((log) => {
    if (filter === "crit") {
      return log.eventType === "crit" || log.eventType === "victory";
    }
    if (filter === "boss") {
      return log.eventType === "boss_heal" || log.eventType === "boss_taunt";
    }
    return true;
  });

  const sortedParty = useMemo(
    () => [...raid.party].sort((a, b) => b.totalDamage - a.totalDamage),
    [raid.party]
  );
  const topContributor = sortedParty[0];

  const totalDamageDealt = useMemo(
    () => raid.party.reduce((sum, m) => sum + m.totalDamage, 0),
    [raid.party]
  );

  const totalTurns = useMemo(
    () =>
      raid.logs.filter((l) => l.eventType === "attack" || l.eventType === "crit")
        .length,
    [raid.logs]
  );

  const highestHit = useMemo(() => {
    const hits = raid.logs
      .filter((l) => l.damageDelta < 0)
      .map((l) => Math.abs(l.damageDelta));
    return hits.length > 0 ? Math.max(...hits) : 0;
  }, [raid.logs]);

  const bossTaunt = boss.taunts[0];

  return (
    <div className="mx-auto max-w-6xl overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5">
      {/* Quiet, minimal top bar */}
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="font-pixel text-xs tracking-tight text-[#f4efe6] transition hover:text-[#e5a93c] sm:text-sm"
          >
            HEVY RAID
          </Link>
          {isDemo && (
            <span className="rounded-full bg-[#e5a93c]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#e5a93c]">
              Demo
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              if (next) playClickSfx();
            }}
            className="btn-secondary flex h-9 items-center gap-1.5 px-2.5 text-xs text-[#c9c2d1]"
            title="Toggle sound effects"
            aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
          >
            {soundOn ? (
              <Volume2 className="h-3.5 w-3.5 text-[#34b37a]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#9e96a8]" />
            )}
            <span className="hidden sm:inline">{soundOn ? "Sound" : "Muted"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="btn-secondary flex h-9 items-center gap-1.5 px-3 text-xs"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#34b37a]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Copied" : "Invite"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="btn-secondary flex h-9 items-center gap-1.5 px-3 text-xs"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share card</span>
          </button>
        </div>
      </header>

      {/* Main layout: Game stage first, ONE calm tabbed side panel */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        <div className="flex min-w-0 flex-col gap-3.5 lg:col-span-8">
          <BattleStage
            raid={raid}
            bossAnim={bossAnim}
            shakeKind={shakeKind}
            shakeKey={shakeKey}
            vfxEffect={vfxEffect}
            vfxKey={vfxKey}
            activeHeroId={activeHeroId}
            speechText={speechText}
            speechKey={speechKey}
            chainStep={chainStep}
            floaters={floaters}
            totalDamageDealt={totalDamageDealt}
            totalTurns={totalTurns}
            mvp={topContributor}
            onNextBoss={handleNextBoss}
            onFightAgain={handleReset}
          />

          <MoveDeck
            party={raid.party}
            disabled={raid.status === "defeated" || isChaining}
            isChaining={isChaining}
            onExecuteWorkout={({ heroId, workout, moveLabel }) =>
              executeWorkoutAttack({ heroId, workout, moveLabel })
            }
            onPartyChainAttack={handlePartyChainAttack}
            onLegDayCurse={handleLegDayCurse}
            onReset={handleReset}
            isDemo={isDemo}
          />
        </div>

        {/* Single calm tabbed side panel (eliminates 3 duplicate boxes!) */}
        <aside className="surface-card flex min-w-0 flex-col lg:col-span-4">
          <div
            className="flex border-b border-[#f4efe6]/8 px-2 pt-2"
            role="tablist"
            aria-label="Raid details"
          >
            {(
              isDemo
                ? ([
                    { id: "log", label: "Log" },
                    { id: "party", label: `Party (${raid.party.length})` },
                    { id: "bosses", label: "Bosses" },
                  ] as Array<{ id: "log" | "party" | "bosses"; label: string }>)
                : ([
                    { id: "log", label: "Log" },
                    { id: "party", label: `Party (${raid.party.length})` },
                  ] as Array<{ id: "log" | "party" | "bosses"; label: string }>)
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={sideTab === t.id}
                onClick={() => {
                  setSideTab(t.id);
                  if (soundOn) playClickSfx();
                }}
                className={`border-b-2 px-3 pb-2.5 pt-1.5 text-xs font-medium transition ${
                  sideTab === t.id
                    ? "border-[#e5a93c] text-[#f4efe6]"
                    : "border-transparent text-[#9e96a8] hover:text-[#f4efe6]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-4">
            {/* TAB: Battle Log */}
            {sideTab === "log" && (
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#9e96a8]">Recent turns</span>
                  <div className="flex gap-1">
                    {(["all", "crit", "boss"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          setFilter(tab);
                          if (soundOn) playClickSfx();
                        }}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium capitalize transition ${
                          filter === tab
                            ? "bg-[#f4efe6]/12 text-[#f4efe6]"
                            : "text-[#9e96a8] hover:text-[#f4efe6]"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex max-h-[470px] flex-col divide-y divide-[#f4efe6]/6 overflow-y-auto pr-1">
                  {visibleLogs.map((log) => (
                    <div key={log.id} className="py-2.5 first:pt-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] leading-relaxed text-[#ded8ce]">
                          {log.message}
                        </p>
                        {log.damageDelta !== 0 && (
                          <span
                            className={`shrink-0 text-xs font-semibold tabular-nums ${
                              log.eventType === "crit"
                                ? "text-[#e5a93c]"
                                : log.damageDelta > 0
                                ? "text-[#f29191]"
                                : "text-[#86e3b9]"
                            }`}
                          >
                            {log.damageDelta > 0
                              ? `+${log.damageDelta}`
                              : log.damageDelta}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {visibleLogs.length === 0 && (
                    <p className="py-8 text-center text-xs text-[#9e96a8]">
                      Nothing here yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB: Party */}
            {sideTab === "party" && (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-[#9e96a8]">
                  {raid.partyName} · {raid.party.length} of 10 lifters
                </p>
                {sortedParty.map((member) => {
                  const cls = CLASSES[member.avatarClass];
                  const sharePct =
                    totalDamageDealt > 0
                      ? Math.round((member.totalDamage / totalDamageDealt) * 100)
                      : 0;
                  return (
                    <div key={member.id} className="flex items-center gap-3">
                      <img
                        src={cls.spritePath}
                        alt={cls.label}
                        className="pixel-sprite h-11 w-10 shrink-0 rounded-md bg-[#110f14] object-contain p-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-sm font-medium text-[#f4efe6]">
                            {member.displayName}
                            {member.isYou ? (
                              <span className="ml-1.5 text-xs font-normal text-[#9e96a8]">
                                you
                              </span>
                            ) : null}
                          </p>
                          <span className="text-xs font-semibold tabular-nums text-[#f4efe6]">
                            {member.totalDamage.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-[#9e96a8]">
                          {cls.label} · {member.workoutsThisWeek}{" "}
                          {member.workoutsThisWeek === 1
                            ? "workout"
                            : "workouts"}
                        </p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${sharePct}%`,
                              backgroundColor: member.isYou
                                ? "#e5a93c"
                                : "rgba(244,239,230,0.45)",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB: Bosses */}
            {sideTab === "bosses" && isDemo && (
              <div className="flex flex-col gap-2">
                <p className="mb-1 text-xs text-[#9e96a8]">
                  Preview weekly rotation bosses
                </p>
                {BOSS_ORDER.map((slug) => {
                  const def = BOSSES[slug];
                  const active = slug === raid.bossSlug;
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => handleSwitchBoss(slug)}
                      className={`flex items-center gap-3 rounded-lg border p-2.5 text-left transition ${
                        active
                          ? "border-[#e5a93c]/60 bg-[#e5a93c]/10"
                          : "border-[#f4efe6]/8 bg-[#211d28]/50 hover:border-[#f4efe6]/22"
                      }`}
                    >
                      <img
                        src={def.spritePath}
                        alt={def.name}
                        className="pixel-sprite h-12 w-12 shrink-0 object-contain"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#f4efe6]">
                          {def.name}
                        </p>
                        <p className="truncate text-xs text-[#9e96a8]">
                          {def.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {showShareModal && (
        <ShareCardModal
          raid={raid}
          mvp={topContributor}
          highestHit={highestHit}
          bossTaunt={bossTaunt}
          copied={copied}
          onCopyInvite={handleCopyInvite}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}
