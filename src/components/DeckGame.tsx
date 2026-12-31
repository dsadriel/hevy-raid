"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BOSSES, CLASSES } from "@/lib/bosses";
import {
  applyRelicAndAdvance,
  createFloorState,
  endPlayerTurn,
  FLOOR_CONFIGS,
  getEffectiveBossAttackValue,
  playCard,
  previewCardValues,
  type DeckCombatState,
  type RelicId,
} from "@/lib/deck-engine";
import {
  DECK_ARCHETYPES,
  pickRelicChoices,
  RELICS,
  type DeckArchetype,
} from "@/lib/deck-presets";
import {
  playAttackSfx,
  playClickSfx,
  playCritSfx,
  playCurseSfx,
  playVictorySfx,
} from "@/lib/sfx";
import type { RaidState } from "@/lib/types";
import { BattleVfx, type BattleVfxType } from "./BattleVfx";
import { DeckSelect } from "./DeckSelect";
import { HpBar } from "./HpBar";
import { PlayingCard } from "./PlayingCard";
import { RelicModal } from "./RelicModal";
import { ShareCardModal } from "./ShareCardModal";
import {
  Heart,
  Layers,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

interface Popup {
  id: number;
  target: "boss" | "hero";
  text: string;
  color: string;
  offsetX: number;
}

export function DeckGame() {
  const [archetype, setArchetype] = useState<DeckArchetype | null>(null);
  const [state, setState] = useState<DeckCombatState | null>(null);
  const [bossTurnBusy, setBossTurnBusy] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [showDeckModal, setShowDeckModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const [heroAnim, setHeroAnim] = useState<"idle" | "lunge" | "hit">("idle");
  const [bossAnim, setBossAnim] = useState<"idle" | "hit" | "heal">("idle");
  const [vfxEffect, setVfxEffect] = useState<BattleVfxType>("none");
  const [vfxKey, setVfxKey] = useState(0);
  const [shakeKind, setShakeKind] = useState<"none" | "light" | "crit">("none");
  const [shakeKey, setShakeKey] = useState(0);
  const [popups, setPopups] = useState<Popup[]>([]);
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }

  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setShowDeckModal(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function addPopup(target: "boss" | "hero", text: string, color: string) {
    const seq = seqRef.current++;
    const id = Date.now() + seq;
    const offsetX = [-56, 0, 56][seq % 3];
    setPopups((prev) => [...prev.slice(-3), { id, target, text, color, offsetX }]);
    later(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
  }

  function startRun(arch: DeckArchetype) {
    clearTimers();
    if (soundOn) playClickSfx();
    setBossTurnBusy(false);
    setHeroAnim("idle");
    setBossAnim("idle");
    setVfxEffect("none");
    setPopups([]);
    setArchetype(arch);
    setState(
      createFloorState({
        floor: 1,
        baseDeck: arch.cards,
        playerMaxHp: arch.maxHp,
        playerHp: arch.maxHp,
        relics: [],
        heroClass: arch.heroClass,
        heroName: arch.heroName,
        archetypeId: arch.id,
      })
    );
  }

  function handlePlayCard(cardUid: string) {
    if (!state || bossTurnBusy || state.status !== "playing") return;
    const card = state.hand.find((c) => c.uid === cardUid);
    if (!card || card.cost > state.energy) return;

    const preview = previewCardValues(card, state);
    const next = playCard(state, cardUid);
    setState(next);

    if (preview.damage > 0) {
      setHeroAnim("lunge");
      setBossAnim("hit");
      const isBig = Boolean(card.isPR || preview.boostedBySuperset);
      setVfxEffect(isBig ? "crit" : "attack");
      setVfxKey((k) => k + 1);
      setShakeKind(isBig ? "crit" : "light");
      setShakeKey((k) => k + 1);
      addPopup(
        "boss",
        `${isBig ? "CRIT " : ""}-${preview.damage}`,
        isBig ? "#e5a93c" : "#f7a8a8"
      );
      if (soundOn) {
        if (next.status === "relic_reward" || next.status === "run_victory") {
          playVictorySfx();
        } else if (isBig) {
          playCritSfx();
        } else {
          playAttackSfx();
        }
      }
      later(() => {
        setHeroAnim("idle");
        setBossAnim("idle");
      }, 420);
    } else if (preview.block > 0 || card.heal) {
      if (preview.block > 0) addPopup("hero", `+${preview.block} Block`, "#93dcfb");
      if (card.heal) addPopup("hero", `+${card.heal} HP`, "#86e3b9");
      if (soundOn) playClickSfx();
    } else if (soundOn) {
      playClickSfx();
    }
  }

  function handleEndTurn() {
    if (!state || bossTurnBusy || state.status !== "playing") return;
    setBossTurnBusy(true);
    if (soundOn) playClickSfx();

    later(() => {
      const res = endPlayerTurn(state);
      setState(res.nextState);

      if (res.bossDamageToPlayer > 0 || res.spotterSaved) {
        setHeroAnim("hit");
        setShakeKind(res.bossDamageToPlayer >= 12 ? "crit" : "light");
        setShakeKey((k) => k + 1);
        addPopup(
          "hero",
          res.spotterSaved ? "SAVED!" : `-${res.bossDamageToPlayer}`,
          res.spotterSaved ? "#e5a93c" : "#f7a8a8"
        );
        if (soundOn) playCurseSfx();
        later(() => setHeroAnim("idle"), 420);
      } else if (res.bossBlocked > 0) {
        addPopup("hero", "BLOCKED!", "#93dcfb");
        if (soundOn) playAttackSfx();
      } else if (res.bossHealed > 0) {
        setBossAnim("heal");
        setVfxEffect("heal");
        setVfxKey((k) => k + 1);
        addPopup("boss", `+${res.bossHealed} HP`, "#86e3b9");
        if (soundOn) playCurseSfx();
        later(() => setBossAnim("idle"), 680);
      }

      setBossTurnBusy(false);
    }, 340);
  }

  function handlePickRelic(relicId: RelicId) {
    if (!state || !archetype) return;
    if (soundOn) playClickSfx();
    setState(applyRelicAndAdvance(state, relicId, archetype.cards));
  }

  const relicChoices = useMemo(
    () => (state ? pickRelicChoices(state.relics, 3) : []),
    [state]
  );

  const shareRaidState: RaidState | null = useMemo(() => {
    if (!state || !archetype) return null;
    return {
      id: `deck-run-${state.floor}`,
      partyName: archetype.name,
      inviteCode: "DEMO-DECK",
      weekStart: "2026-12-28",
      bossSlug: state.bossSlug,
      maxHp: state.bossMaxHp,
      currentHp: state.bossHp,
      status: state.status === "run_victory" ? "defeated" : "active",
      daysSinceLegDay: state.playedLegsThisTurn ? 0 : 4,
      party: [
        {
          id: archetype.id,
          displayName: state.heroName,
          avatarClass: state.heroClass,
          totalDamage: state.totalDamageDealt,
          workoutsThisWeek: state.turnNumber,
          isYou: true,
        },
      ],
      logs: [],
    };
  }, [state, archetype]);

  async function handleCopyInvite() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      later(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  if (!archetype || !state) {
    return <DeckSelect onSelectArchetype={startRun} />;
  }

  const boss = BOSSES[state.bossSlug];
  const heroCls = CLASSES[state.heroClass];
  const intent = state.bossIntent;
  const effectiveBossAtk = getEffectiveBossAttackValue(intent, state.bossWeakTurns);
  const restHealPreview = Math.round(state.playerMaxHp * 0.25);

  const shakeClass =
    shakeKind === "crit"
      ? "animate-arena-shake"
      : shakeKind === "light"
      ? "animate-arena-shake-light"
      : "";

  return (
    <div className="flex min-h-screen flex-col bg-[#110f14] text-[#f4efe6] lg:h-screen lg:overflow-hidden">
      {/* Slim 48px Game Top Bar */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[#f4efe6]/8 bg-[#15121a] px-3 sm:px-5">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="font-pixel text-[11px] tracking-tight text-[#f4efe6] transition hover:text-[#e5a93c]"
          >
            HEVY RAID
          </Link>
          <span className="rounded-full bg-[#e5a93c]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#e5a93c]">
            Floor {state.floor} / {FLOOR_CONFIGS.length}
          </span>
          {state.relics.length > 0 && (
            <div className="hidden items-center gap-1 sm:flex">
              {state.relics.map((rid) => (
                <span
                  key={rid}
                  title={`${RELICS[rid].name}: ${RELICS[rid].shortDesc}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/8 text-sm"
                >
                  {RELICS[rid].icon}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setShowDeckModal(true)}
            className="btn-secondary flex h-8 items-center gap-1.5 px-2.5 text-xs"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Deck ({archetype.cards.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((prev) => !prev)}
            className="btn-secondary flex h-8 w-8 items-center justify-center"
            aria-label={soundOn ? "Mute sound" : "Enable sound"}
          >
            {soundOn ? (
              <Volume2 className="h-3.5 w-3.5 text-[#34b37a]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#9e96a8]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              clearTimers();
              setArchetype(null);
              setState(null);
            }}
            className="btn-secondary hidden h-8 items-center px-2.5 text-xs text-[#c9c2d1] sm:flex"
          >
            Change deck
          </button>
        </div>
      </header>

      {/* Center Full-Bleed Dungeon Combat Stage */}
      <main
        key={shakeKey}
        className={`relative flex flex-1 flex-col justify-between overflow-hidden bg-cover bg-center ${shakeClass}`}
        style={{ backgroundImage: "url('/arena/gym_dungeon.jpg')" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_36%,rgba(12,10,16,0.68)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#110f14] via-[#110f14]/45 to-transparent" />
        <div className="scanlines absolute inset-0 opacity-12" />

        {/* Two Fighters Facing Each Other */}
        <div className="relative z-10 mx-auto grid w-full max-w-5xl flex-1 grid-cols-2 items-end gap-3 px-4 pb-5 pt-6 sm:gap-10 sm:px-8 sm:pb-7">
          {/* LEFT: Player Hero */}
          <div className="flex flex-col items-center">
            {/* Active Buff Pills */}
            <div className="relative z-20 mb-5 flex min-h-[28px] flex-wrap items-center justify-center gap-1.5">
              {state.supersetReady && (
                <span className="animate-speech-pop inline-flex items-center gap-1 rounded-full bg-[#e5a93c] px-2.5 py-0.5 text-[11px] font-bold text-[#16131a] shadow-md">
                  <Sparkles className="h-3 w-3" />
                  Superset +{state.relics.includes("wrist_wraps") ? "75" : "50"}%
                </span>
              )}
              {state.pump > 0 && (
                <span className="rounded-full bg-[#34b37a]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#0d1914] shadow-md">
                  +{state.pump} Pump
                </span>
              )}
              {state.playedPushThisTurn && !state.playedPullThisTurn && !state.supersetReady && (
                <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] text-[#c9c2d1]">
                  Play Pull for Superset
                </span>
              )}
              {state.playedPullThisTurn && !state.playedPushThisTurn && !state.supersetReady && (
                <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] text-[#c9c2d1]">
                  Play Push for Superset
                </span>
              )}
            </div>

            {/* Hero Sprite Anchor */}
            <div className="relative flex flex-col items-center">
              {popups
                .filter((p) => p.target === "hero")
                .map((p, idx) => (
                  <span
                    key={p.id}
                    className="animate-damage-float font-pixel pointer-events-none absolute z-40 whitespace-nowrap text-xs drop-shadow-[0_3px_0_#000] sm:text-sm"
                    style={{
                      color: p.color,
                      left: `calc(50% + ${p.offsetX}px)`,
                      top: `${idx % 2 === 0 ? -12 : 12}px`,
                    }}
                  >
                    {p.text}
                  </span>
                ))}

              <img
                src={heroCls.spritePath}
                alt={state.heroName}
                className={`pixel-sprite h-32 w-auto object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.75)] sm:h-48 ${
                  heroAnim === "lunge"
                    ? "animate-hero-lunge"
                    : heroAnim === "hit"
                    ? "animate-boss-hit"
                    : ""
                }`}
              />
              <div className="pointer-events-none -mt-2 h-3.5 w-24 rounded-full bg-black/60 sm:w-32" />
            </div>

            {/* Hero HP + Block */}
            <div className="mt-3 w-full max-w-[210px]">
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#f4efe6]">
                  {state.heroName}
                </span>
                <div className="flex items-center gap-1.5">
                  {state.playerBlock > 0 && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#38bdf8]/20 px-2 py-0.5 text-[11px] font-bold text-[#93dcfb]">
                      <Shield className="h-3 w-3" />
                      {state.playerBlock}
                    </span>
                  )}
                  <span className="font-pixel text-[9px] tabular-nums text-[#f4efe6]">
                    {state.playerHp}/{state.playerMaxHp}
                  </span>
                </div>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-black/70 ring-1 ring-white/20">
                <div
                  className="h-full bg-[#34b37a] transition-all duration-300"
                  style={{
                    width: `${Math.max(0, (state.playerHp / state.playerMaxHp) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* RIGHT: Boss */}
          <div className="flex flex-col items-center">
            {/* Boss Next Intent Badge */}
            <div
              className={`mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-lg ${
                intent.type === "attack" || intent.type === "heavy_attack"
                  ? "bg-[#dc4c4c]/90 text-white"
                  : intent.type === "block"
                  ? "bg-[#38bdf8]/90 text-[#0d1924]"
                  : "bg-[#34b37a]/90 text-[#0d1914]"
              }`}
            >
              {intent.type === "attack" || intent.type === "heavy_attack" ? (
                <>
                  <Swords className="h-3.5 w-3.5" />
                  <span>Attacking {effectiveBossAtk}</span>
                </>
              ) : intent.type === "block" ? (
                <>
                  <Shield className="h-3.5 w-3.5" />
                  <span>Guarding +{intent.value}</span>
                </>
              ) : (
                <>
                  <Heart className="h-3.5 w-3.5" />
                  <span>Curse +{intent.value} HP</span>
                </>
              )}
            </div>

            {/* Compact Speech Bubble */}
            {state.bossSpeech && (
              <div className="relative z-20 mb-2 hidden max-w-[260px] rounded-lg bg-[#f6efe0] px-3 py-1 text-center text-xs font-medium text-[#1c1822] shadow-md sm:block">
                {state.bossSpeech}
                <div className="pointer-events-none absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-[#f6efe0]" />
              </div>
            )}

            {/* Boss Sprite Anchor */}
            <div className="relative flex flex-col items-center">
              <BattleVfx effect={vfxEffect} triggerKey={vfxKey} />
              {popups
                .filter((p) => p.target === "boss")
                .map((p, idx) => (
                  <span
                    key={p.id}
                    className="animate-damage-float font-pixel pointer-events-none absolute z-40 whitespace-nowrap text-sm drop-shadow-[0_3px_0_#000] sm:text-base"
                    style={{
                      color: p.color,
                      left: `calc(50% + ${p.offsetX}px)`,
                      top: `${idx % 2 === 0 ? 18 : 42}px`,
                    }}
                  >
                    {p.text}
                  </span>
                ))}

              <img
                src={boss.spritePath}
                alt={boss.name}
                className={`pixel-sprite relative z-10 h-36 w-auto max-w-[200px] object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)] sm:h-52 sm:max-w-[270px] ${
                  bossAnim === "hit"
                    ? "animate-boss-hit"
                    : bossAnim === "heal"
                    ? "animate-boss-heal"
                    : "animate-boss-idle"
                }`}
              />
              <div className="pointer-events-none -mt-2 h-3.5 w-28 rounded-full bg-black/65 sm:w-40" />
            </div>

            {/* Boss HP + Block + Weak */}
            <div className="mt-3 w-full max-w-[240px]">
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-pixel text-[9px] text-[#f4efe6] sm:text-[10px]">
                  {boss.name}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  {state.bossBlock > 0 && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#38bdf8]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#93dcfb]">
                      <Shield className="h-2.5 w-2.5" />
                      {state.bossBlock}
                    </span>
                  )}
                  {state.bossWeakTurns > 0 && (
                    <span className="rounded-full bg-[#a78bfa]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#d0c1fd]">
                      Weak {state.bossWeakTurns}
                    </span>
                  )}
                </div>
              </div>
              <HpBar
                current={state.bossHp}
                max={state.bossMaxHp}
                accentColor="#dc4c4c"
                compact
              />
            </div>
          </div>
        </div>

        {/* Subtle single-line turn feedback caption */}
        <div className="relative z-10 pb-2 text-center">
          <span className="inline-block max-w-[92%] truncate rounded-full bg-black/55 px-3.5 py-1 text-xs text-[#d6cfc4] backdrop-blur-sm">
            {state.lastActionText}
          </span>
        </div>
      </main>

      {/* Bottom Playable Card Table */}
      <footer className="shrink-0 border-t border-[#f4efe6]/10 bg-[#15121a] px-3 py-3 sm:px-5 sm:py-3.5">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Energy Orb + Draw Count */}
          <div className="flex w-full items-center justify-between lg:w-auto lg:flex-col lg:items-center lg:gap-2">
            <div className="flex items-center gap-2.5 lg:flex-col lg:gap-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#e5a93c] bg-[#e5a93c]/18 font-pixel text-xs text-[#e5a93c] shadow-[0_0_18px_rgba(229,169,60,0.28)] sm:h-14 sm:w-14 sm:text-sm">
                {state.energy}/{state.maxEnergy}
              </div>
              <span className="text-[11px] font-medium text-[#9e96a8]">
                Energy · Turn {state.turnNumber}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-[#9e96a8] lg:flex-col lg:gap-0.5">
              <span>Draw: <strong className="text-[#f4efe6]">{state.drawPile.length}</strong></span>
              <span className="lg:hidden">Discard: <strong className="text-[#f4efe6]">{state.discardPile.length}</strong></span>
            </div>
          </div>

          {/* Playable Hand */}
          <div className="flex w-full items-end justify-start gap-2 overflow-x-auto px-1 py-2 sm:justify-center sm:gap-2.5 lg:flex-1 xl:overflow-visible">
            {state.hand.map((card, i) => {
              const preview = previewCardValues(card, state);
              const playable =
                !bossTurnBusy &&
                state.status === "playing" &&
                card.cost <= state.energy;
              const mid = (state.hand.length - 1) / 2;
              const rot = (i - mid) * 1.4;
              return (
                <div key={card.uid} className="shrink-0">
                  <PlayingCard
                    card={card}
                    preview={preview}
                    playable={playable}
                    rotationDeg={rot}
                    onPlay={() => handlePlayCard(card.uid)}
                  />
                </div>
              );
            })}
            {state.hand.length === 0 && (
              <p className="py-10 text-xs text-[#9e96a8]">
                Hand empty — end your turn to draw 5 cards.
              </p>
            )}
          </div>

          {/* End Turn + Discard */}
          <div className="flex w-full flex-col items-center gap-1.5 lg:w-36">
            <button
              type="button"
              disabled={bossTurnBusy || state.status !== "playing"}
              onClick={handleEndTurn}
              className="btn-primary h-11 w-full px-4 text-sm disabled:opacity-45"
            >
              {bossTurnBusy ? "Boss turn…" : "End turn"}
            </button>
            <span className="hidden text-xs text-[#9e96a8] lg:inline">
              Discard: <strong className="text-[#f4efe6]">{state.discardPile.length}</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Relic Reward Modal (Floors 1–3 cleared) */}
      {state.status === "relic_reward" && (
        <RelicModal
          floorCleared={state.floor}
          healAmount={restHealPreview}
          choices={relicChoices}
          onPickRelic={handlePickRelic}
        />
      )}

      {/* Run Victory / Defeated Overlay */}
      {(state.status === "run_victory" || state.status === "defeated") && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0b11]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-card w-full max-w-md p-6 text-center shadow-2xl">
            <div
              className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
                state.status === "run_victory"
                  ? "bg-[#e5a93c]/18 text-[#e5a93c]"
                  : "bg-[#dc4c4c]/18 text-[#f7a8a8]"
              }`}
            >
              {state.status === "run_victory" ? (
                <Trophy className="h-6 w-6" />
              ) : (
                <Skull className="h-6 w-6" />
              )}
            </div>
            <h2 className="font-pixel text-base text-[#f4efe6]">
              {state.status === "run_victory" ? "Run cleared!" : "Defeated"}
            </h2>
            <p className="mt-2 text-sm text-[#a8a0b2]">
              {state.status === "run_victory"
                ? `You defeated all 4 bosses with ${archetype.name}.`
                : `${boss.name} stopped your run on Floor ${state.floor}.`}
            </p>

            <div className="my-5 grid grid-cols-3 gap-2 border-y border-[#f4efe6]/10 py-3.5 text-center">
              <div>
                <p className="text-[11px] text-[#9e96a8]">Floor</p>
                <p className="mt-0.5 text-base font-semibold">
                  {state.floor}/4
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#9e96a8]">Damage</p>
                <p className="mt-0.5 text-base font-semibold tabular-nums">
                  {state.totalDamageDealt}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#9e96a8]">Relics</p>
                <p className="mt-0.5 text-base font-semibold">
                  {state.relics.length}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => startRun(archetype)}
                className="btn-primary flex h-10 w-full items-center justify-center gap-2 text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                Play again
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowShareModal(true)}
                  className="btn-secondary flex h-10 flex-1 items-center justify-center text-sm"
                >
                  Share card
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setArchetype(null);
                    setState(null);
                  }}
                  className="btn-secondary flex h-10 flex-1 items-center justify-center text-sm"
                >
                  Switch deck
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Deck Modal */}
      {showDeckModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0b11]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Your deck"
        >
          <div className="surface-card max-h-[85vh] w-full max-w-3xl overflow-y-auto p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#f4efe6]">
                  {archetype.name} ({archetype.cards.length} cards)
                </h3>
                <p className="text-xs text-[#9e96a8]">
                  In real Hevy mode, these cards are generated from your latest workouts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDeckModal(false)}
                className="btn-secondary flex h-8 w-8 items-center justify-center"
                aria-label="Close deck view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {archetype.cards.map((card) => (
                <PlayingCard
                  key={card.uid}
                  card={card}
                  preview={previewCardValues(card, state)}
                  playable
                  compact
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {showShareModal && shareRaidState && (
        <ShareCardModal
          raid={shareRaidState}
          mvp={shareRaidState.party[0]}
          highestHit={state.totalDamageDealt}
          bossTaunt={state.bossSpeech}
          copied={copied}
          onCopyInvite={handleCopyInvite}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}
