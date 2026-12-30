import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateBossHeal,
  calculateBossMaxHp,
  calculateWorkoutDamage,
  clamp,
  inferClassFromWorkouts,
  isLegWorkout,
} from "../combat.ts";
import type { WorkoutInput } from "../types.ts";

describe("combat helpers", () => {
  it("clamps numbers to [min, max]", () => {
    assert.equal(clamp(0.5, 0.75, 1.5), 0.75);
    assert.equal(clamp(2.0, 0.75, 1.5), 1.5);
    assert.equal(clamp(1.1, 0.75, 1.5), 1.1);
  });

  it("scales boss HP between 1 and 10 party members", () => {
    assert.equal(calculateBossMaxHp(0), 2400);
    assert.equal(calculateBossMaxHp(4), 9600);
    assert.equal(calculateBossMaxHp(20), 24000);
  });

  it("detects leg day workouts by muscle group or exercise name", () => {
    const legWorkout: WorkoutInput = {
      id: "w1",
      title: "Lower",
      occurredAt: "2026-12-30T10:00:00Z",
      exercises: [
        {
          title: "Barbell Squat",
          primaryMuscleGroup: "quadriceps",
          sets: [{ type: "normal", weightKg: 100, reps: 5 }],
        },
      ],
    };
    const pushWorkout: WorkoutInput = {
      id: "w2",
      title: "Push",
      occurredAt: "2026-12-30T10:00:00Z",
      exercises: [
        {
          title: "Bench Press",
          primaryMuscleGroup: "chest",
          sets: [{ type: "normal", weightKg: 80, reps: 8 }],
        },
      ],
    };
    assert.equal(isLegWorkout(legWorkout), true);
    assert.equal(isLegWorkout(pushWorkout), false);
  });

  it("ignores warmups and caps valid sets & PRs in calculateWorkoutDamage", () => {
    const marathon: WorkoutInput = {
      id: "m1",
      title: "Marathon",
      occurredAt: "2026-12-30T10:00:00Z",
      exercises: [
        {
          title: "Bench Press",
          primaryMuscleGroup: "chest",
          equipment: "barbell",
          sets: [
            { type: "warmup", weightKg: 40, reps: 10, isPR: true },
            ...Array.from({ length: 60 }, () => ({
              type: "normal",
              weightKg: 60,
              reps: 10,
              isPR: true,
            })),
          ],
        },
      ],
    };

    const result = calculateWorkoutDamage({
      workout: marathon,
      avatarClass: "mage",
      playerAvgVolume: 0,
      workoutsThisWeekBefore: 0,
    });

    assert.equal(result.validSets, 45);
    assert.equal(result.prCount, 5);
    assert.equal(result.relativeVolumeFactor, 1);
    assert.equal(result.classMultiplier, 1.15);
    assert.equal(result.critBonus, 600);
    assert.equal(result.totalDamage, Math.round(45 * 18 * 1.15 + 600));
  });

  it("applies Warrior, Rogue, and weekly combo bonuses accurately", () => {
    const bwWorkout: WorkoutInput = {
      id: "bw1",
      title: "Calisthenics",
      occurredAt: "2026-12-30T10:00:00Z",
      exercises: [
        {
          title: "Pull Up",
          primaryMuscleGroup: "lats",
          equipment: "bodyweight",
          sets: Array.from({ length: 4 }, (_, i) => ({
            type: "normal",
            weightKg: 0,
            reps: 10,
            isPR: i === 0,
          })),
        },
      ],
    };

    const rogueResult = calculateWorkoutDamage({
      workout: bwWorkout,
      avatarClass: "rogue",
      playerAvgVolume: 1000,
      workoutsThisWeekBefore: 2,
    });

    assert.equal(rogueResult.classMultiplier, 1.12);
    assert.equal(rogueResult.critBonus, Math.round(120 * 1.12));
    assert.ok(rogueResult.comboBonus > 0);
    assert.equal(rogueResult.relativeVolumeFactor, 0.75); // clamped floor
  });

  it("reduces boss heal by 25% when a Cleric is in the party", () => {
    assert.equal(
      calculateBossHeal({ maxHp: 5000, percent: 0.1, hasClericInParty: false }),
      500
    );
    assert.equal(
      calculateBossHeal({ maxHp: 5000, percent: 0.1, hasClericInParty: true }),
      375
    );
  });

  it("infers RPG classes from workout profiles", () => {
    const warriorHistory: WorkoutInput[] = [
      {
        id: "wh1",
        title: "Strength",
        occurredAt: "2026-12-30T10:00:00Z",
        exercises: [
          {
            title: "Deadlift",
            equipment: "barbell",
            sets: Array.from({ length: 5 }, () => ({
              type: "normal",
              weightKg: 140,
              reps: 3,
            })),
          },
        ],
      },
    ];
    const clericHistory: WorkoutInput[] = [
      {
        id: "ch1",
        title: "Morning Cardio & Mobility",
        occurredAt: "2026-12-29T10:00:00Z",
        exercises: [],
      },
      {
        id: "ch2",
        title: "Easy Run",
        occurredAt: "2026-12-30T10:00:00Z",
        exercises: [],
      },
    ];
    assert.equal(inferClassFromWorkouts(warriorHistory), "warrior");
    assert.equal(inferClassFromWorkouts(clericHistory), "cleric");
  });
});
