import type { AvatarClass, WorkoutInput } from "./types";

const LEG_MUSCLES = new Set([
  "quadriceps",
  "quads",
  "hamstrings",
  "glutes",
  "calves",
  "adductors",
  "abductors",
]);

const BODYWEIGHT_KEYWORDS = [
  "bodyweight",
  "none",
  "calisthenics",
  "pull up",
  "chin up",
  "push up",
  "dip",
  "plank",
  "abs",
];

export interface DamageBreakdown {
  validSets: number;
  workoutVolume: number;
  relativeVolumeFactor: number;
  baseDamage: number;
  classMultiplier: number;
  prCount: number;
  critBonus: number;
  comboBonus: number;
  totalDamage: number;
  includesLegDay: boolean;
  topExercise: string;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function isLegWorkout(workout: WorkoutInput): boolean {
  return workout.exercises.some((ex) => {
    const group = (ex.primaryMuscleGroup ?? "").toLowerCase();
    if (LEG_MUSCLES.has(group)) return true;
    const title = ex.title.toLowerCase();
    return (
      title.includes("squat") ||
      title.includes("leg press") ||
      title.includes("lunge") ||
      title.includes("rdl") ||
      title.includes("hamstring") ||
      title.includes("calf")
    );
  });
}

export function calculateBossMaxHp(partySize: number): number {
  const safeSize = Math.max(1, Math.min(10, partySize));
  return 2400 * safeSize;
}

export function calculateWorkoutDamage(params: {
  workout: WorkoutInput;
  avatarClass: AvatarClass;
  playerAvgVolume: number;
  workoutsThisWeekBefore: number;
}): DamageBreakdown {
  const { workout, avatarClass, playerAvgVolume, workoutsThisWeekBefore } =
    params;

  let rawValidSets = 0;
  let workoutVolume = 0;
  let rawPrCount = 0;
  let heavyLowRepSets = 0;
  let bodyweightSets = 0;
  let topExercise = workout.exercises[0]?.title ?? "Iron Session";
  let topExerciseVolume = -1;

  for (const exercise of workout.exercises) {
    let exerciseVolume = 0;
    const lowerTitle = exercise.title.toLowerCase();
    const lowerEquip = (exercise.equipment ?? "").toLowerCase();
    const isBodyweight =
      BODYWEIGHT_KEYWORDS.some((kw) => lowerTitle.includes(kw)) ||
      lowerEquip === "none" ||
      lowerEquip === "bodyweight";

    for (const set of exercise.sets) {
      if (set.type === "warmup") continue;
      rawValidSets += 1;

      const reps = Math.max(0, set.reps ?? 0);
      const weight = Math.max(0, set.weightKg ?? 0);
      const setVolume = weight > 0 ? weight * reps : reps * 12; // fair bodyweight proxy

      workoutVolume += setVolume;
      exerciseVolume += setVolume;

      if (reps >= 1 && reps <= 6 && weight > 0) heavyLowRepSets += 1;
      if (isBodyweight) bodyweightSets += 1;
      if (set.isPR) rawPrCount += 1;
    }

    if (exerciseVolume > topExerciseVolume) {
      topExerciseVolume = exerciseVolume;
      topExercise = exercise.title;
    }
  }

  // Sanity caps so marathon logs / glitches can't break a raid
  const validSets = Math.min(45, rawValidSets);
  const prCount = Math.min(5, rawPrCount);

  const baseDamage = validSets * 18;
  const relativeVolumeFactor =
    playerAvgVolume > 0
      ? clamp(workoutVolume / playerAvgVolume, 0.75, 1.5)
      : 1.0;

  let classMultiplier = 1.0;
  if (avatarClass === "warrior" && heavyLowRepSets >= 4) {
    classMultiplier = 1.15;
  } else if (avatarClass === "mage" && validSets >= 16) {
    classMultiplier = 1.15;
  } else if (avatarClass === "rogue" && bodyweightSets >= 4) {
    classMultiplier = 1.12;
  }

  const critMultiplier = avatarClass === "rogue" && bodyweightSets >= 4 ? 1.12 : 1;
  const critBonus = Math.round(prCount * 120 * critMultiplier);

  const preCombo = baseDamage * relativeVolumeFactor * classMultiplier + critBonus;
  const comboBonus = workoutsThisWeekBefore >= 2 ? Math.round(preCombo * 0.1) : 0;
  const totalDamage = Math.max(40, Math.round(preCombo + comboBonus));

  return {
    validSets,
    workoutVolume: Math.round(workoutVolume),
    relativeVolumeFactor: Number(relativeVolumeFactor.toFixed(2)),
    baseDamage,
    classMultiplier,
    prCount,
    critBonus,
    comboBonus,
    totalDamage,
    includesLegDay: isLegWorkout(workout),
    topExercise,
  };
}

export function inferClassFromWorkouts(workouts: WorkoutInput[]): AvatarClass {
  if (workouts.length === 0) return "warrior";

  let heavySets = 0;
  let hypertrophySets = 0;
  let bodyweightSets = 0;
  let totalValidSets = 0;
  let cardioSessions = 0;

  for (const workout of workouts) {
    const titleLower = workout.title.toLowerCase();
    if (
      titleLower.includes("cardio") ||
      titleLower.includes("run") ||
      titleLower.includes("mobility") ||
      titleLower.includes("full body")
    ) {
      cardioSessions += 1;
    }

    for (const exercise of workout.exercises) {
      const equip = (exercise.equipment ?? "").toLowerCase();
      const exTitle = exercise.title.toLowerCase();
      const isBw =
        BODYWEIGHT_KEYWORDS.some((kw) => exTitle.includes(kw)) ||
        equip === "none" ||
        equip === "bodyweight";

      for (const set of exercise.sets) {
        if (set.type === "warmup") continue;
        totalValidSets += 1;
        const reps = set.reps ?? 0;
        if (isBw) bodyweightSets += 1;
        else if (reps >= 1 && reps <= 6) heavySets += 1;
        else if (reps >= 8 && reps <= 15) hypertrophySets += 1;
      }
    }
  }

  if (cardioSessions >= Math.max(2, workouts.length * 0.45)) return "cleric";
  if (totalValidSets > 0 && bodyweightSets / totalValidSets >= 0.35) return "rogue";
  if (heavySets >= hypertrophySets) return "warrior";
  return "mage";
}

export function calculateBossHeal(params: {
  maxHp: number;
  percent: number;
  hasClericInParty: boolean;
}): number {
  const rawHeal = Math.round(params.maxHp * params.percent);
  return params.hasClericInParty ? Math.round(rawHeal * 0.75) : rawHeal;
}
