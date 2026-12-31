import type { AvatarClass, BossSlug, WorkoutInput } from "./types.ts";

export type CardCategory = "push" | "pull" | "legs" | "core";

export type RelicId =
  | "lifting_belt"
  | "chalk_bag"
  | "pre_workout"
  | "wrist_wraps"
  | "creatine_tub"
  | "gym_bro_spotter";

export interface RelicDef {
  id: RelicId;
  name: string;
  shortDesc: string;
  icon: string;
}

export type BossIntentType = "attack" | "heavy_attack" | "block" | "heal_curse";

export interface BossIntent {
  type: BossIntentType;
  value: number;
  label: string;
  taunt: string;
}

export interface GymCard {
  uid: string;
  id: string;
  name: string;
  exerciseSubtitle: string;
  category: CardCategory;
  cost: number;
  damage?: number;
  block?: number;
  draw?: number;
  energyGain?: number;
  weakTurns?: number;
  heal?: number;
  pumpGain?: number;
  isPR?: boolean;
  description: string;
}

export interface DeckFloorConfig {
  floor: number;
  bossSlug: BossSlug;
  bossMaxHp: number;
  intents: BossIntent[];
}

export type CombatStatus =
  | "playing"
  | "relic_reward"
  | "run_victory"
  | "defeated";

export interface DeckCombatState {
  floor: number;
  bossSlug: BossSlug;
  bossHp: number;
  bossMaxHp: number;
  bossBlock: number;
  bossWeakTurns: number;
  bossIntentIndex: number;
  bossIntent: BossIntent;
  playerHp: number;
  playerMaxHp: number;
  playerBlock: number;
  energy: number;
  maxEnergy: number;
  drawPile: GymCard[];
  hand: GymCard[];
  discardPile: GymCard[];
  playedPushThisTurn: boolean;
  playedPullThisTurn: boolean;
  playedLegsThisTurn: boolean;
  supersetReady: boolean;
  pump: number;
  cardsPlayedThisTurn: number;
  relics: RelicId[];
  spotterUsedThisFight: boolean;
  turnNumber: number;
  status: CombatStatus;
  lastActionText: string;
  bossSpeech: string;
  turnsWon: number;
  totalDamageDealt: number;
  heroClass: AvatarClass;
  heroName: string;
  archetypeId: string;
}

export interface CardPreviewValues {
  damage: number;
  block: number;
  boostedBySuperset: boolean;
  boostedByPump: boolean;
}

export const FLOOR_CONFIGS: DeckFloorConfig[] = [
  {
    floor: 1,
    bossSlug: "lord_plateau",
    bossMaxHp: 75,
    intents: [
      {
        type: "attack",
        value: 11,
        label: "Stall Strike",
        taunt: "Same weight as last week?",
      },
      {
        type: "block",
        value: 9,
        label: "Iron Wall",
        taunt: "Try pushing through this.",
      },
      {
        type: "heavy_attack",
        value: 16,
        label: "Pinned Bar",
        taunt: "Should've brought a spotter.",
      },
    ],
  },
  {
    floor: 2,
    bossSlug: "skipper_of_legs",
    bossMaxHp: 95,
    intents: [
      {
        type: "attack",
        value: 13,
        label: "Bicep Flex",
        taunt: "Check out these arms.",
      },
      {
        type: "heal_curse",
        value: 11,
        label: "Chicken Legs Curse",
        taunt: "Skipped squats? Free healing!",
      },
      {
        type: "heavy_attack",
        value: 18,
        label: "Ego Press",
        taunt: "All chest, zero mercy.",
      },
    ],
  },
  {
    floor: 3,
    bossSlug: "sir_cardio",
    bossMaxHp: 115,
    intents: [
      {
        type: "attack",
        value: 14,
        label: "Sprint Charge",
        taunt: "No resting on my watch.",
      },
      {
        type: "attack",
        value: 15,
        label: "Incline Rush",
        taunt: "Bump the incline to 12.",
      },
      {
        type: "heavy_attack",
        value: 20,
        label: "Zone 5 Lance",
        taunt: "Heart rate hitting 195!",
      },
    ],
  },
  {
    floor: 4,
    bossSlug: "hydra_of_doms",
    bossMaxHp: 140,
    intents: [
      {
        type: "heavy_attack",
        value: 19,
        label: "Stairway Agony",
        taunt: "Good luck walking tomorrow.",
      },
      {
        type: "heal_curse",
        value: 12,
        label: "Soreness Regen",
        taunt: "Foam rolling only feeds us.",
      },
      {
        type: "block",
        value: 12,
        label: "Ice Pack Guard",
        taunt: "Three heads, zero pain relief.",
      },
      {
        type: "heavy_attack",
        value: 23,
        label: "Full-Body Flare",
        taunt: "All three heads strike!",
      },
    ],
  },
];

const PUSH_MUSCLES = new Set(["chest", "shoulders", "triceps"]);
const PULL_MUSCLES = new Set(["lats", "upper_back", "back", "biceps", "traps", "forearms"]);
const LEG_MUSCLES = new Set([
  "quadriceps",
  "quads",
  "hamstrings",
  "glutes",
  "calves",
  "adductors",
  "abductors",
]);

function classifyExercise(title: string, muscle?: string): CardCategory {
  const m = (muscle ?? "").toLowerCase();
  if (PUSH_MUSCLES.has(m)) return "push";
  if (PULL_MUSCLES.has(m)) return "pull";
  if (LEG_MUSCLES.has(m)) return "legs";

  const t = title.toLowerCase();
  if (
    t.includes("squat") ||
    t.includes("lunge") ||
    t.includes("leg press") ||
    t.includes("rdl") ||
    t.includes("calf") ||
    t.includes("hamstring") ||
    t.includes("glute")
  ) {
    return "legs";
  }
  if (
    t.includes("row") ||
    t.includes("pull up") ||
    t.includes("pull-up") ||
    t.includes("chin") ||
    t.includes("lat") ||
    t.includes("curl") ||
    t.includes("face pull")
  ) {
    return "pull";
  }
  if (
    t.includes("bench") ||
    t.includes("press") ||
    t.includes("dip") ||
    t.includes("push") ||
    t.includes("fly") ||
    t.includes("tricep") ||
    t.includes("lateral raise")
  ) {
    return "push";
  }
  return "core";
}

/**
 * Turns real Hevy workouts into a playable deck of GymCards.
 * Push -> Attack, Legs -> Block/Guard, Pull -> Draw/Weak/Energy, Core -> Heal/Pump.
 * Any PR set becomes a Golden PR card with 1.5x power.
 */
export function buildDeckFromWorkouts(workouts: WorkoutInput[]): GymCard[] {
  const cards: GymCard[] = [];
  let seq = 0;

  for (const workout of workouts) {
    for (const ex of workout.exercises) {
      const validSets = ex.sets.filter((s) => s.type !== "warmup");
      if (validSets.length === 0) continue;

      const hasPR = validSets.some((s) => Boolean(s.isPR));
      const topWeight = Math.max(0, ...validSets.map((s) => s.weightKg ?? 0));
      const category = classifyExercise(ex.title, ex.primaryMuscleGroup);
      const prMult = hasPR ? 1.5 : 1;
      const setBonus = Math.min(4, validSets.length);
      const subtitle =
        topWeight > 0 ? `${topWeight} kg · ${validSets.length} sets` : `${validSets.length} sets`;

      seq += 1;
      const id = `hevy-${ex.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${seq}`;

      if (category === "push") {
        const heavy = topWeight >= 90 || validSets.some((s) => (s.reps ?? 0) <= 5);
        const cost = heavy ? 2 : 1;
        const damage = Math.round(((heavy ? 12 : 7) + setBonus) * prMult);
        cards.push({
          uid: `${id}-u`,
          id,
          name: ex.title,
          exerciseSubtitle: subtitle,
          category,
          cost,
          damage,
          isPR: hasPR,
          description: hasPR
            ? `Deal ${damage} dmg. PR card.`
            : `Deal ${damage} dmg.`,
        });
      } else if (category === "legs") {
        const block = Math.round((8 + setBonus) * prMult);
        const damage = Math.round((4 + Math.floor(setBonus / 2)) * prMult);
        cards.push({
          uid: `${id}-u`,
          id,
          name: ex.title,
          exerciseSubtitle: subtitle,
          category,
          cost: 1,
          block,
          damage,
          isPR: hasPR,
          description: `Gain ${block} block. Deal ${damage} dmg.`,
        });
      } else if (category === "pull") {
        const damage = Math.round((4 + Math.floor(setBonus / 2)) * prMult);
        cards.push({
          uid: `${id}-u`,
          id,
          name: ex.title,
          exerciseSubtitle: subtitle,
          category,
          cost: hasPR ? 0 : 1,
          damage,
          draw: 1,
          weakTurns: hasPR ? 2 : 1,
          isPR: hasPR,
          description: `Deal ${damage} dmg. Draw 1. Weak ${hasPR ? 2 : 1}.`,
        });
      } else {
        const heal = Math.round(6 * prMult);
        cards.push({
          uid: `${id}-u`,
          id,
          name: ex.title,
          exerciseSubtitle: subtitle,
          category,
          cost: 1,
          heal,
          pumpGain: 3,
          block: 4,
          isPR: hasPR,
          description: `Heal ${heal}, +4 block, +3 pump.`,
        });
      }
    }
  }

  return cards;
}

export function shuffleCards<T>(
  items: T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawFromPiles(
  drawPile: GymCard[],
  discardPile: GymCard[],
  count: number,
  rng: () => number = Math.random
): { drawn: GymCard[]; drawPile: GymCard[]; discardPile: GymCard[] } {
  let nextDraw = [...drawPile];
  let nextDiscard = [...discardPile];
  const drawn: GymCard[] = [];

  for (let i = 0; i < count; i++) {
    if (nextDraw.length === 0) {
      if (nextDiscard.length === 0) break;
      nextDraw = shuffleCards(nextDiscard, rng);
      nextDiscard = [];
    }
    const card = nextDraw.shift();
    if (card) drawn.push(card);
  }

  return { drawn, drawPile: nextDraw, discardPile: nextDiscard };
}

export function getEffectiveBossAttackValue(
  intent: BossIntent,
  weakTurns: number
): number {
  if (intent.type !== "attack" && intent.type !== "heavy_attack") {
    return intent.value;
  }
  return weakTurns > 0 ? Math.round(intent.value * 0.75) : intent.value;
}

export function previewCardValues(
  card: GymCard,
  state: Pick<DeckCombatState, "pump" | "supersetReady" | "relics">
): CardPreviewValues {
  const hasChalk = state.relics.includes("chalk_bag");
  const hasWraps = state.relics.includes("wrist_wraps");
  const supersetMult = state.supersetReady ? (hasWraps ? 1.75 : 1.5) : 1;

  let damage = card.damage ?? 0;
  let block = card.block ?? 0;

  if (damage > 0) {
    if (hasChalk && (card.category === "push" || card.isPR)) {
      damage += 3;
    }
    damage += state.pump;
    damage = Math.round(damage * supersetMult);
  }

  if (block > 0) {
    block = Math.round(block * supersetMult);
  }

  return {
    damage,
    block,
    boostedBySuperset: Boolean(state.supersetReady && (damage > 0 || block > 0)),
    boostedByPump: Boolean(state.pump > 0 && (card.damage ?? 0) > 0),
  };
}

export function getFloorConfig(floor: number): DeckFloorConfig {
  const clamped = Math.max(1, Math.min(FLOOR_CONFIGS.length, floor));
  return FLOOR_CONFIGS[clamped - 1];
}

export function createFloorState(params: {
  floor: number;
  baseDeck: GymCard[];
  playerMaxHp: number;
  playerHp: number;
  relics: RelicId[];
  heroClass: AvatarClass;
  heroName: string;
  archetypeId: string;
  turnsWon?: number;
  totalDamageDealt?: number;
  rng?: () => number;
}): DeckCombatState {
  const rng = params.rng ?? Math.random;
  const cfg = getFloorConfig(params.floor);
  const deck = shuffleCards(
    params.baseDeck.map((c, idx) => ({ ...c, uid: `${c.id}-${params.floor}-${idx}` })),
    rng
  );
  const { drawn, drawPile, discardPile } = drawFromPiles(deck, [], 5, rng);

  const hasPreWorkout = params.relics.includes("pre_workout");
  const hasBelt = params.relics.includes("lifting_belt");
  const maxEnergy = 3;
  const firstIntent = cfg.intents[0];

  return {
    floor: cfg.floor,
    bossSlug: cfg.bossSlug,
    bossHp: cfg.bossMaxHp,
    bossMaxHp: cfg.bossMaxHp,
    bossBlock: 0,
    bossWeakTurns: 0,
    bossIntentIndex: 0,
    bossIntent: firstIntent,
    playerHp: Math.max(1, Math.min(params.playerMaxHp, params.playerHp)),
    playerMaxHp: params.playerMaxHp,
    playerBlock: hasBelt ? 4 : 0,
    energy: hasPreWorkout ? maxEnergy + 1 : maxEnergy,
    maxEnergy,
    drawPile,
    hand: drawn,
    discardPile,
    playedPushThisTurn: false,
    playedPullThisTurn: false,
    playedLegsThisTurn: false,
    supersetReady: false,
    pump: 0,
    cardsPlayedThisTurn: 0,
    relics: [...params.relics],
    spotterUsedThisFight: false,
    turnNumber: 1,
    status: "playing",
    lastActionText: `Floor ${cfg.floor}: ${firstIntent.taunt}`,
    bossSpeech: firstIntent.taunt,
    turnsWon: params.turnsWon ?? 0,
    totalDamageDealt: params.totalDamageDealt ?? 0,
    heroClass: params.heroClass,
    heroName: params.heroName,
    archetypeId: params.archetypeId,
  };
}

export function playCard(
  state: DeckCombatState,
  cardUid: string,
  rng: () => number = Math.random
): DeckCombatState {
  if (state.status !== "playing") return state;

  const handIdx = state.hand.findIndex((c) => c.uid === cardUid);
  if (handIdx === -1) return state;

  const card = state.hand[handIdx];
  if (card.cost > state.energy) return state;

  const preview = previewCardValues(card, state);
  const consumedSuperset = preview.boostedBySuperset;

  const nextHand = state.hand.filter((_, i) => i !== handIdx);
  let nextDraw = [...state.drawPile];
  let nextDiscard = [...state.discardPile, card];

  // Apply energy cost + gain
  let nextEnergy = state.energy - card.cost + (card.energyGain ?? 0);

  // Damage vs Boss Block
  let nextBossBlock = state.bossBlock;
  let nextBossHp = state.bossHp;
  let actualHpDamage = 0;

  if (preview.damage > 0) {
    const blocked = Math.min(nextBossBlock, preview.damage);
    nextBossBlock -= blocked;
    actualHpDamage = preview.damage - blocked;
    nextBossHp = Math.max(0, nextBossHp - actualHpDamage);
  }

  // Player Block & Heal
  const nextPlayerBlock = state.playerBlock + preview.block;
  const nextPlayerHp = Math.min(
    state.playerMaxHp,
    state.playerHp + (card.heal ?? 0)
  );

  // Boss Weak debuff
  const nextBossWeak = state.bossWeakTurns + (card.weakTurns ?? 0);

  // Draw cards
  if (card.draw && card.draw > 0) {
    const res = drawFromPiles(nextDraw, nextDiscard, card.draw, rng);
    nextHand.push(...res.drawn);
    nextDraw = res.drawPile;
    nextDiscard = res.discardPile;
  }

  // Superset tracking: Push + Pull in same turn activates Superset for the NEXT card
  const nextPlayedPush = state.playedPushThisTurn || card.category === "push";
  const nextPlayedPull = state.playedPullThisTurn || card.category === "pull";
  const nextPlayedLegs = state.playedLegsThisTurn || card.category === "legs";

  let nextSupersetReady = consumedSuperset ? false : state.supersetReady;
  const justTriggeredSuperset =
    !state.supersetReady &&
    !consumedSuperset &&
    !(state.playedPushThisTurn && state.playedPullThisTurn) &&
    nextPlayedPush &&
    nextPlayedPull;

  if (justTriggeredSuperset) {
    nextSupersetReady = true;
  }

  // Pump builds on every card played (+2 base + card.pumpGain)
  const nextPump = state.pump + 2 + (card.pumpGain ?? 0);

  // Build concise action caption
  const parts: string[] = [`Played ${card.name}`];
  if (preview.damage > 0) {
    parts.push(
      actualHpDamage < preview.damage
        ? `${preview.damage} dmg (${actualHpDamage} past block)`
        : `${preview.damage} dmg`
    );
  }
  if (preview.block > 0) parts.push(`+${preview.block} block`);
  if (card.heal) parts.push(`+${card.heal} HP`);
  if (card.draw) parts.push(`drew ${card.draw}`);
  if (card.weakTurns) parts.push(`weak ${card.weakTurns}`);
  if (consumedSuperset) parts.push("Superset!");
  else if (justTriggeredSuperset) parts.push("Superset ready!");

  const defeatedBoss = nextBossHp === 0;
  const nextStatus: CombatStatus = defeatedBoss
    ? state.floor >= FLOOR_CONFIGS.length
      ? "run_victory"
      : "relic_reward"
    : "playing";

  const nextSpeech = defeatedBoss
    ? "No… my iron form is broken!"
    : consumedSuperset
    ? "A superset? Unfair!"
    : card.isPR
    ? "A PR card?! Check the plates!"
    : justTriggeredSuperset
    ? "Uh oh. Push and pull?"
    : card.category === "legs"
    ? "Wait, you actually train legs?"
    : state.bossSpeech;

  return {
    ...state,
    bossHp: nextBossHp,
    bossBlock: nextBossBlock,
    bossWeakTurns: nextBossWeak,
    playerHp: nextPlayerHp,
    playerBlock: nextPlayerBlock,
    energy: nextEnergy,
    drawPile: nextDraw,
    hand: nextHand,
    discardPile: nextDiscard,
    playedPushThisTurn: nextPlayedPush,
    playedPullThisTurn: nextPlayedPull,
    playedLegsThisTurn: nextPlayedLegs,
    supersetReady: nextSupersetReady,
    pump: nextPump,
    cardsPlayedThisTurn: state.cardsPlayedThisTurn + 1,
    status: nextStatus,
    lastActionText: defeatedBoss
      ? `Floor ${state.floor} cleared! ${card.name} finished the boss.`
      : parts.join(" · "),
    bossSpeech: nextSpeech,
    turnsWon: defeatedBoss ? state.turnsWon + 1 : state.turnsWon,
    totalDamageDealt: state.totalDamageDealt + preview.damage,
  };
}

export function endPlayerTurn(
  state: DeckCombatState,
  rng: () => number = Math.random
): { nextState: DeckCombatState; bossDamageToPlayer: number; bossBlocked: number; bossHealed: number; spotterSaved: boolean } {
  if (state.status !== "playing") {
    return { nextState: state, bossDamageToPlayer: 0, bossBlocked: 0, bossHealed: 0, spotterSaved: false };
  }

  const cfg = getFloorConfig(state.floor);
  const intent = state.bossIntent;

  // Discard remaining hand
  let nextDiscard = [...state.discardPile, ...state.hand];
  let nextDraw = [...state.drawPile];

  let nextPlayerHp = state.playerHp;
  let nextPlayerBlock = state.playerBlock;
  let nextBossHp = state.bossHp;
  let nextBossBlock = 0; // Boss resets old block before taking its turn
  let bossDamageToPlayer = 0;
  let bossBlocked = 0;
  let bossHealed = 0;
  let spotterSaved = false;
  let nextSpotterUsed = state.spotterUsedThisFight;
  let summary = "";

  if (intent.type === "attack" || intent.type === "heavy_attack") {
    const incoming = getEffectiveBossAttackValue(intent, state.bossWeakTurns);
    bossBlocked = Math.min(nextPlayerBlock, incoming);
    nextPlayerBlock -= bossBlocked;
    bossDamageToPlayer = incoming - bossBlocked;
    nextPlayerHp = Math.max(0, nextPlayerHp - bossDamageToPlayer);

    if (
      nextPlayerHp <= 0 &&
      state.relics.includes("gym_bro_spotter") &&
      !state.spotterUsedThisFight
    ) {
      nextPlayerHp = 10;
      nextSpotterUsed = true;
      spotterSaved = true;
    }

    summary = spotterSaved
      ? `Spotter saved you at 10 HP from ${intent.label}!`
      : bossDamageToPlayer > 0
      ? `Boss used ${intent.label} (${incoming}) — ${bossBlocked} blocked, ${bossDamageToPlayer} HP lost.`
      : `Blocked all ${incoming} damage from ${intent.label}!`;
  } else if (intent.type === "block") {
    nextBossBlock = intent.value;
    summary = `Boss used ${intent.label} and gained ${intent.value} block.`;
  } else if (intent.type === "heal_curse") {
    const bonusNoLegs = state.playedLegsThisTurn ? 0 : 4;
    bossHealed = intent.value + bonusNoLegs;
    nextBossHp = Math.min(state.bossMaxHp, nextBossHp + bossHealed);
    summary = state.playedLegsThisTurn
      ? `Boss cast ${intent.label} (+${bossHealed} HP).`
      : `No legs played! Boss cast ${intent.label} (+${bossHealed} HP).`;
  }

  // Player defeated?
  if (nextPlayerHp <= 0) {
    return {
      nextState: {
        ...state,
        hand: [],
        drawPile: nextDraw,
        discardPile: nextDiscard,
        playerHp: 0,
        playerBlock: 0,
        bossHp: nextBossHp,
        bossBlock: nextBossBlock,
        status: "defeated",
        lastActionText: summary,
        bossSpeech: "Rack your weights. Try again.",
      },
      bossDamageToPlayer,
      bossBlocked,
      bossHealed,
      spotterSaved,
    };
  }

  // Start next player turn
  const drawRes = drawFromPiles(nextDraw, nextDiscard, 5, rng);
  const nextIntentIdx = (state.bossIntentIndex + 1) % cfg.intents.length;
  const nextIntent = cfg.intents[nextIntentIdx];
  const hasBelt = state.relics.includes("lifting_belt");

  return {
    nextState: {
      ...state,
      bossHp: nextBossHp,
      bossBlock: nextBossBlock,
      bossWeakTurns: Math.max(0, state.bossWeakTurns - 1),
      bossIntentIndex: nextIntentIdx,
      bossIntent: nextIntent,
      playerHp: nextPlayerHp,
      playerBlock: hasBelt ? 4 : 0,
      energy: state.maxEnergy,
      drawPile: drawRes.drawPile,
      hand: drawRes.drawn,
      discardPile: drawRes.discardPile,
      playedPushThisTurn: false,
      playedPullThisTurn: false,
      playedLegsThisTurn: false,
      supersetReady: false,
      pump: 0,
      cardsPlayedThisTurn: 0,
      spotterUsedThisFight: nextSpotterUsed,
      turnNumber: state.turnNumber + 1,
      status: "playing",
      lastActionText: summary,
      bossSpeech: nextIntent.taunt,
    },
    bossDamageToPlayer,
    bossBlocked,
    bossHealed,
    spotterSaved,
  };
}

export function applyRelicAndAdvance(
  state: DeckCombatState,
  relicId: RelicId,
  baseDeck: GymCard[],
  rng: () => number = Math.random
): DeckCombatState {
  const nextRelics = state.relics.includes(relicId)
    ? [...state.relics]
    : [...state.relics, relicId];

  const maxHpBonus = relicId === "creatine_tub" ? 15 : 0;
  const nextMaxHp = state.playerMaxHp + maxHpBonus;
  const restHeal = Math.round(nextMaxHp * 0.25);
  const nextHp = Math.min(nextMaxHp, state.playerHp + restHeal + maxHpBonus);

  return createFloorState({
    floor: state.floor + 1,
    baseDeck,
    playerMaxHp: nextMaxHp,
    playerHp: nextHp,
    relics: nextRelics,
    heroClass: state.heroClass,
    heroName: state.heroName,
    archetypeId: state.archetypeId,
    turnsWon: state.turnsWon,
    totalDamageDealt: state.totalDamageDealt,
    rng,
  });
}
