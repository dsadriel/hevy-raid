import type { RaidState, WorkoutInput } from "./types";

export const INITIAL_DEMO_RAID: RaidState = {
  id: "demo-raid-week-1",
  partyName: "Iron Fellowship",
  inviteCode: "DEMO-RAID",
  weekStart: "2026-12-28",
  bossSlug: "lord_plateau",
  maxHp: 5000,
  currentHp: 1840,
  status: "active",
  daysSinceLegDay: 4,
  party: [
    {
      id: "alex",
      displayName: "Alex",
      avatarClass: "warrior",
      totalDamage: 1240,
      workoutsThisWeek: 3,
      isYou: true,
    },
    {
      id: "maya",
      displayName: "Maya",
      avatarClass: "mage",
      totalDamage: 920,
      workoutsThisWeek: 2,
    },
    {
      id: "leo",
      displayName: "Leo",
      avatarClass: "rogue",
      totalDamage: 610,
      workoutsThisWeek: 2,
    },
    {
      id: "sam",
      displayName: "Sam",
      avatarClass: "cleric",
      totalDamage: 390,
      workoutsThisWeek: 1,
    },
  ],
  logs: [
    {
      id: "log-1",
      eventType: "crit",
      actorName: "Alex",
      actorClass: "warrior",
      damageDelta: -420,
      message: "Alex used Incline Bench Press! CRITICAL HIT (New e1RM PR) — 420 DMG!",
      occurredAt: "2026-12-30T18:10:00Z",
      exerciseTitle: "Incline Bench Press",
      prCount: 1,
    },
    {
      id: "log-2",
      eventType: "boss_taunt",
      actorName: "LORD PLATEAU",
      damageDelta: 0,
      message: 'LORD PLATEAU mocks the party: "Same weight as last Tuesday? Bold strategy."',
      occurredAt: "2026-12-30T12:00:00Z",
    },
    {
      id: "log-3",
      eventType: "attack",
      actorName: "Maya",
      actorClass: "mage",
      damageDelta: -368,
      message: "Maya cast High-Volume Push Day (18 valid sets) — 368 DMG!",
      occurredAt: "2026-12-29T19:45:00Z",
      exerciseTitle: "Shoulder Press (Dumbbell)",
    },
    {
      id: "log-4",
      eventType: "attack",
      actorName: "Leo",
      actorClass: "rogue",
      damageDelta: -310,
      message: "Leo struck from the pull-up bar with Weighted Pull Ups — 310 DMG!",
      occurredAt: "2026-12-29T07:30:00Z",
      exerciseTitle: "Pull Up",
    },
  ],
};

export const DEMO_WORKOUT_DECK: WorkoutInput[] = [
  {
    id: "sim-push-pr",
    title: "Heavy Push Day",
    occurredAt: new Date().toISOString(),
    exercises: [
      {
        title: "Bench Press (Barbell)",
        primaryMuscleGroup: "chest",
        equipment: "barbell",
        sets: [
          { type: "warmup", weightKg: 60, reps: 8 },
          { type: "normal", weightKg: 95, reps: 5 },
          { type: "normal", weightKg: 100, reps: 5, isPR: true },
          { type: "normal", weightKg: 100, reps: 4 },
        ],
      },
      {
        title: "Overhead Press (Barbell)",
        primaryMuscleGroup: "shoulders",
        equipment: "barbell",
        sets: [
          { type: "normal", weightKg: 60, reps: 5 },
          { type: "normal", weightKg: 60, reps: 5 },
          { type: "normal", weightKg: 62.5, reps: 4, isPR: true },
        ],
      },
      {
        title: "Triceps Pushdown",
        primaryMuscleGroup: "triceps",
        equipment: "cable",
        sets: [
          { type: "normal", weightKg: 35, reps: 12 },
          { type: "normal", weightKg: 35, reps: 12 },
          { type: "normal", weightKg: 37.5, reps: 10 },
        ],
      },
    ],
  },
  {
    id: "sim-leg-day",
    title: "Leg Day Redemption",
    occurredAt: new Date().toISOString(),
    exercises: [
      {
        title: "Squat (Barbell)",
        primaryMuscleGroup: "quadriceps",
        equipment: "barbell",
        sets: [
          { type: "warmup", weightKg: 60, reps: 8 },
          { type: "normal", weightKg: 120, reps: 5 },
          { type: "normal", weightKg: 125, reps: 5, isPR: true },
          { type: "normal", weightKg: 125, reps: 5 },
          { type: "normal", weightKg: 125, reps: 4 },
        ],
      },
      {
        title: "Romanian Deadlift",
        primaryMuscleGroup: "hamstrings",
        equipment: "barbell",
        sets: [
          { type: "normal", weightKg: 100, reps: 8 },
          { type: "normal", weightKg: 100, reps: 8 },
          { type: "normal", weightKg: 100, reps: 8 },
        ],
      },
      {
        title: "Standing Calf Raise",
        primaryMuscleGroup: "calves",
        equipment: "machine",
        sets: [
          { type: "normal", weightKg: 80, reps: 15 },
          { type: "normal", weightKg: 80, reps: 15 },
          { type: "normal", weightKg: 80, reps: 15 },
        ],
      },
    ],
  },
  {
    id: "sim-pull-calisthenics",
    title: "Back & Calisthenics",
    occurredAt: new Date().toISOString(),
    exercises: [
      {
        title: "Pull Up",
        primaryMuscleGroup: "lats",
        equipment: "bodyweight",
        sets: [
          { type: "normal", weightKg: 0, reps: 12 },
          { type: "normal", weightKg: 0, reps: 11 },
          { type: "normal", weightKg: 0, reps: 10 },
          { type: "normal", weightKg: 0, reps: 9 },
        ],
      },
      {
        title: "Barbell Row",
        primaryMuscleGroup: "upper_back",
        equipment: "barbell",
        sets: [
          { type: "normal", weightKg: 80, reps: 8 },
          { type: "normal", weightKg: 80, reps: 8 },
          { type: "normal", weightKg: 85, reps: 6 },
        ],
      },
      {
        title: "Hanging Leg Raise",
        primaryMuscleGroup: "abdominals",
        equipment: "bodyweight",
        sets: [
          { type: "normal", weightKg: 0, reps: 15 },
          { type: "normal", weightKg: 0, reps: 15 },
          { type: "normal", weightKg: 0, reps: 12 },
        ],
      },
    ],
  },
];
