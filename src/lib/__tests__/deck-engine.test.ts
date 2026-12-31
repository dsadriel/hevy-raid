import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyRelicAndAdvance,
  buildDeckFromWorkouts,
  createFloorState,
  endPlayerTurn,
  playCard,
  previewCardValues,
  type GymCard,
} from "../deck-engine.ts";
import type { WorkoutInput } from "../types.ts";

const fixedRng = () => 0.5;

const SAMPLE_DECK: GymCard[] = [
  {
    uid: "c-push",
    id: "push-1",
    name: "Bench Press",
    exerciseSubtitle: "100 kg",
    category: "push",
    cost: 1,
    damage: 10,
    description: "Deal 10.",
  },
  {
    uid: "c-pull",
    id: "pull-1",
    name: "Pull-Up",
    exerciseSubtitle: "BW",
    category: "pull",
    cost: 0,
    damage: 4,
    draw: 1,
    weakTurns: 1,
    description: "Deal 4. Draw 1. Weak 1.",
  },
  {
    uid: "c-legs",
    id: "legs-1",
    name: "Barbell Squat",
    exerciseSubtitle: "120 kg",
    category: "legs",
    cost: 1,
    block: 10,
    damage: 4,
    description: "+10 block. Deal 4.",
  },
  {
    uid: "c-pr",
    id: "pr-1",
    name: "PR Overhead Press",
    exerciseSubtitle: "70 kg · PR",
    category: "push",
    cost: 1,
    damage: 12,
    isPR: true,
    description: "Deal 12 PR.",
  },
  {
    uid: "c-core",
    id: "core-1",
    name: "Plank",
    exerciseSubtitle: "90s",
    category: "core",
    cost: 1,
    heal: 6,
    pumpGain: 2,
    description: "Heal 6. +2 pump.",
  },
];

describe("deck-engine", () => {
  it("maps Hevy workouts into Push, Pull, Legs, Core, and Golden PR cards", () => {
    const workouts: WorkoutInput[] = [
      {
        id: "w1",
        title: "Full Session",
        occurredAt: "2026-12-30T10:00:00Z",
        exercises: [
          {
            title: "Bench Press",
            primaryMuscleGroup: "chest",
            sets: [
              { type: "warmup", weightKg: 40, reps: 10 },
              { type: "normal", weightKg: 100, reps: 5, isPR: true },
            ],
          },
          {
            title: "Barbell Squat",
            primaryMuscleGroup: "quadriceps",
            sets: [{ type: "normal", weightKg: 120, reps: 5 }],
          },
          {
            title: "Pull Up",
            primaryMuscleGroup: "lats",
            sets: [{ type: "normal", weightKg: 0, reps: 10 }],
          },
          {
            title: "Plank Hold",
            primaryMuscleGroup: "abdominals",
            sets: [{ type: "normal", weightKg: 0, reps: 1 }],
          },
        ],
      },
    ];

    const deck = buildDeckFromWorkouts(workouts);
    assert.equal(deck.length, 4);
    assert.equal(deck[0].category, "push");
    assert.equal(deck[0].isPR, true);
    assert.equal(deck[1].category, "legs");
    assert.ok((deck[1].block ?? 0) > 0);
    assert.equal(deck[2].category, "pull");
    assert.equal(deck[2].draw, 1);
    assert.equal(deck[3].category, "core");
  });

  it("triggers Superset on Push + Pull and boosts the next card by +50%", () => {
    const start = createFloorState({
      floor: 1,
      baseDeck: SAMPLE_DECK,
      playerMaxHp: 80,
      playerHp: 80,
      relics: [],
      heroClass: "warrior",
      heroName: "Alex",
      archetypeId: "test",
      rng: fixedRng,
    });

    const pushCard = start.hand.find((c) => c.category === "push" && !c.isPR)!;
    const pullCard = start.hand.find((c) => c.category === "pull")!;
    const prCard = start.hand.find((c) => c.isPR)!;

    let s = playCard(start, pushCard.uid, fixedRng);
    assert.equal(s.playedPushThisTurn, true);
    assert.equal(s.supersetReady, false);
    assert.equal(s.pump, 2);

    s = playCard(s, pullCard.uid, fixedRng);
    assert.equal(s.playedPullThisTurn, true);
    assert.equal(s.supersetReady, true);
    assert.equal(s.pump, 4);

    // Next card receives Pump (+4) and Superset (x1.5)
    const preview = previewCardValues(prCard, s);
    assert.equal(preview.boostedBySuperset, true);
    assert.equal(preview.damage, Math.round((12 + 4) * 1.5));

    s = playCard(s, prCard.uid, fixedRng);
    assert.equal(s.supersetReady, false); // consumed
  });

  it("applies Weak -25% and player Block during boss attack turn", () => {
    const start = createFloorState({
      floor: 1,
      baseDeck: SAMPLE_DECK,
      playerMaxHp: 80,
      playerHp: 80,
      relics: ["lifting_belt"],
      heroClass: "warrior",
      heroName: "Alex",
      archetypeId: "test",
      rng: fixedRng,
    });

    assert.equal(start.playerBlock, 4); // Lifting Belt

    const pullCard = start.hand.find((c) => c.category === "pull")!;
    const afterPull = playCard(start, pullCard.uid, fixedRng);
    assert.equal(afterPull.bossWeakTurns, 1);

    const { nextState, bossBlocked, bossDamageToPlayer } = endPlayerTurn(
      afterPull,
      fixedRng
    );
    // Floor 1 intent 0 is attack 11; Weak -> round(11 * 0.75) = 8
    assert.equal(bossBlocked, 4);
    assert.equal(bossDamageToPlayer, 4);
    assert.equal(nextState.playerHp, 76);
    assert.equal(nextState.playerBlock, 4); // Lifting Belt re-applied next turn
    assert.equal(nextState.turnNumber, 2);
    assert.equal(nextState.hand.length, 5);
  });

  it("saves lethal damage with Gym Bro Spotter once per fight", () => {
    const start = createFloorState({
      floor: 1,
      baseDeck: SAMPLE_DECK,
      playerMaxHp: 80,
      playerHp: 5,
      relics: ["gym_bro_spotter"],
      heroClass: "warrior",
      heroName: "Alex",
      archetypeId: "test",
      rng: fixedRng,
    });

    const { nextState, spotterSaved } = endPlayerTurn(start, fixedRng);
    assert.equal(spotterSaved, true);
    assert.equal(nextState.playerHp, 10);
    assert.equal(nextState.spotterUsedThisFight, true);
    assert.equal(nextState.status, "playing");
  });

  it("transitions to relic_reward on boss defeat and advances with Creatine Tub", () => {
    const almostDead = {
      ...createFloorState({
        floor: 1,
        baseDeck: SAMPLE_DECK,
        playerMaxHp: 80,
        playerHp: 40,
        relics: [],
        heroClass: "warrior",
        heroName: "Alex",
        archetypeId: "test",
        rng: fixedRng,
      }),
      bossHp: 5,
    };

    const pushCard = almostDead.hand.find((c) => c.category === "push")!;
    const won = playCard(almostDead, pushCard.uid, fixedRng);
    assert.equal(won.status, "relic_reward");

    const floor2 = applyRelicAndAdvance(won, "creatine_tub", SAMPLE_DECK, fixedRng);
    assert.equal(floor2.floor, 2);
    assert.equal(floor2.playerMaxHp, 95); // +15 max HP
    assert.ok(floor2.relics.includes("creatine_tub"));
    assert.equal(floor2.status, "playing");
  });
});
