"use client";

import { useMemo, useState } from "react";
import { CLASSES } from "@/lib/bosses";
import { calculateWorkoutDamage } from "@/lib/combat";
import type { AvatarClass, PartyMember, WorkoutInput } from "@/lib/types";
import { RotateCcw, ShieldAlert, Zap } from "lucide-react";

export interface MoveDefinition {
  id: string;
  label: string;
  heroId: string;
  fallbackClass: AvatarClass;
  exerciseSummary: string;
  tag?: string;
  workout: WorkoutInput;
}

export const MOVE_PRESETS: MoveDefinition[] = [
  {
    id: "heavy-bench-pr",
    label: "Heavy bench PR",
    heroId: "alex",
    fallbackClass: "warrior",
    exerciseSummary: "Bench 100 kg × 5, OHP, pushdowns",
    tag: "PR",
    workout: {
      id: "move-heavy-bench-pr",
      title: "Heavy Bench PR",
      occurredAt: "2026-12-30T19:00:00Z",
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
          ],
        },
      ],
    },
  },
  {
    id: "squat-redemption",
    label: "Squat day redemption",
    heroId: "alex",
    fallbackClass: "warrior",
    exerciseSummary: "Squat 125 kg, RDL, calves",
    tag: "Leg day",
    workout: {
      id: "move-squat-redemption",
      title: "Squat Day Redemption",
      occurredAt: "2026-12-30T19:00:00Z",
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
          ],
        },
      ],
    },
  },
  {
    id: "high-vol-push",
    label: "High-volume push",
    heroId: "maya",
    fallbackClass: "mage",
    exerciseSummary: "Incline DB, shoulder press, laterals",
    tag: "Volume",
    workout: {
      id: "move-high-vol-push",
      title: "High-Volume Push",
      occurredAt: "2026-12-30T19:00:00Z",
      exercises: [
        {
          title: "Incline Dumbbell Press",
          primaryMuscleGroup: "chest",
          equipment: "dumbbell",
          sets: [
            { type: "normal", weightKg: 50, reps: 10 },
            { type: "normal", weightKg: 50, reps: 10 },
            { type: "normal", weightKg: 50, reps: 9 },
            { type: "normal", weightKg: 50, reps: 9 },
            { type: "normal", weightKg: 45, reps: 11 },
            { type: "normal", weightKg: 45, reps: 10 },
          ],
        },
        {
          title: "Shoulder Press (Dumbbell)",
          primaryMuscleGroup: "shoulders",
          equipment: "dumbbell",
          sets: [
            { type: "normal", weightKg: 36, reps: 12 },
            { type: "normal", weightKg: 36, reps: 12 },
            { type: "normal", weightKg: 36, reps: 11 },
            { type: "normal", weightKg: 36, reps: 10 },
            { type: "normal", weightKg: 32, reps: 12 },
            { type: "normal", weightKg: 32, reps: 12 },
          ],
        },
        {
          title: "Lateral Raise",
          primaryMuscleGroup: "shoulders",
          equipment: "dumbbell",
          sets: [
            { type: "normal", weightKg: 20, reps: 15 },
            { type: "normal", weightKg: 20, reps: 15 },
            { type: "normal", weightKg: 20, reps: 14 },
            { type: "normal", weightKg: 20, reps: 14 },
            { type: "normal", weightKg: 18, reps: 16 },
            { type: "normal", weightKg: 18, reps: 16 },
          ],
        },
      ],
    },
  },
  {
    id: "calisthenics-finisher",
    label: "Calisthenics finisher",
    heroId: "leo",
    fallbackClass: "rogue",
    exerciseSummary: "Pull-ups, dips, hanging leg raises",
    workout: {
      id: "move-calisthenics-finisher",
      title: "Calisthenics Finisher",
      occurredAt: "2026-12-30T19:00:00Z",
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
          title: "Chest Dip",
          primaryMuscleGroup: "chest",
          equipment: "bodyweight",
          sets: [
            { type: "normal", weightKg: 0, reps: 15 },
            { type: "normal", weightKg: 0, reps: 14 },
            { type: "normal", weightKg: 0, reps: 12 },
          ],
        },
        {
          title: "Hanging Leg Raise",
          primaryMuscleGroup: "abdominals",
          equipment: "bodyweight",
          sets: [
            { type: "normal", weightKg: 0, reps: 16 },
            { type: "normal", weightKg: 0, reps: 15 },
            { type: "normal", weightKg: 0, reps: 14 },
          ],
        },
      ],
    },
  },
];

interface CustomExerciseOption {
  label: string;
  muscle: string;
  equipment: string;
  defaultWeight: number;
  defaultReps: number;
}

const CUSTOM_EXERCISES: CustomExerciseOption[] = [
  { label: "Bench Press", muscle: "chest", equipment: "barbell", defaultWeight: 90, defaultReps: 6 },
  { label: "Squat", muscle: "quadriceps", equipment: "barbell", defaultWeight: 120, defaultReps: 5 },
  { label: "Deadlift", muscle: "hamstrings", equipment: "barbell", defaultWeight: 140, defaultReps: 5 },
  { label: "Pull Up", muscle: "lats", equipment: "bodyweight", defaultWeight: 0, defaultReps: 10 },
  { label: "Overhead Press", muscle: "shoulders", equipment: "barbell", defaultWeight: 60, defaultReps: 6 },
  { label: "Leg Press", muscle: "quadriceps", equipment: "machine", defaultWeight: 180, defaultReps: 10 },
];

interface MoveDeckProps {
  party: PartyMember[];
  disabled: boolean;
  isChaining: boolean;
  onExecuteWorkout: (params: {
    heroId: string;
    workout: WorkoutInput;
    moveLabel: string;
  }) => void;
  onPartyChainAttack: () => void;
  onLegDayCurse: () => void;
  onReset: () => void;
  isDemo?: boolean;
}

export function MoveDeck({
  party,
  disabled,
  isChaining,
  onExecuteWorkout,
  onPartyChainAttack,
  onLegDayCurse,
  onReset,
  isDemo = true,
}: MoveDeckProps) {
  const [tab, setTab] = useState<"moves" | "custom">("moves");
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [weightKg, setWeightKg] = useState(CUSTOM_EXERCISES[0].defaultWeight);
  const [reps, setReps] = useState(CUSTOM_EXERCISES[0].defaultReps);
  const [sets, setSets] = useState(4);
  const [isPR, setIsPR] = useState(true);

  const selectedExercise = CUSTOM_EXERCISES[exerciseIdx];
  const playerHero = party[0];

  const customWorkout: WorkoutInput = useMemo(
    () => ({
      id: `custom-${selectedExercise.label.toLowerCase().replace(/\s+/g, "-")}`,
      title: `Custom ${selectedExercise.label}`,
      occurredAt: new Date().toISOString(),
      exercises: [
        {
          title: selectedExercise.label,
          primaryMuscleGroup: selectedExercise.muscle,
          equipment: selectedExercise.equipment,
          sets: Array.from({ length: sets }, (_, i) => ({
            type: "normal",
            weightKg:
              selectedExercise.equipment === "bodyweight" && weightKg === 0
                ? 0
                : weightKg,
            reps,
            isPR: isPR && i === sets - 1,
          })),
        },
      ],
    }),
    [selectedExercise, weightKg, reps, sets, isPR]
  );

  const customPreview = useMemo(
    () =>
      calculateWorkoutDamage({
        workout: customWorkout,
        avatarClass: playerHero?.avatarClass ?? "warrior",
        playerAvgVolume: 2100,
        workoutsThisWeekBefore: playerHero?.workoutsThisWeek ?? 0,
      }),
    [customWorkout, playerHero]
  );

  function handleSelectExercise(idx: number) {
    setExerciseIdx(idx);
    const next = CUSTOM_EXERCISES[idx];
    setWeightKg(next.defaultWeight);
    setReps(next.defaultReps);
  }

  return (
    <div className="surface-card p-3.5 sm:p-4">
      {/* Clean segmented tab header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-lg bg-[#110f14] p-1 ring-1 ring-white/8"
          role="tablist"
          aria-label="Battle commands"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "moves"}
            onClick={() => setTab("moves")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === "moves"
                ? "bg-[#26212e] text-[#f4efe6] shadow-sm"
                : "text-[#9e96a8] hover:text-[#f4efe6]"
            }`}
          >
            Workouts
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "custom"}
            onClick={() => setTab("custom")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === "custom"
                ? "bg-[#26212e] text-[#f4efe6] shadow-sm"
                : "text-[#9e96a8] hover:text-[#f4efe6]"
            }`}
          >
            Custom set
          </button>
        </div>

        <span className="hidden text-xs text-[#9e96a8] sm:inline">
          {tab === "moves"
            ? "Pick a workout to hit the boss"
            : "Log a set to preview damage"}
        </span>
      </div>

      {/* Tab 1: Workout cards */}
      {tab === "moves" && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {MOVE_PRESETS.map((move) => {
            const hero = party.find((m) => m.id === move.heroId) ?? party[0];
            const cls = CLASSES[hero?.avatarClass ?? move.fallbackClass];
            const preview = calculateWorkoutDamage({
              workout: move.workout,
              avatarClass: cls.id,
              playerAvgVolume: 2100,
              workoutsThisWeekBefore: hero?.workoutsThisWeek ?? 0,
            });
            const isCrit = preview.prCount > 0;

            return (
              <button
                key={move.id}
                type="button"
                disabled={disabled}
                onClick={() =>
                  onExecuteWorkout({
                    heroId: hero?.id ?? move.heroId,
                    workout: {
                      ...move.workout,
                      occurredAt: new Date().toISOString(),
                    },
                    moveLabel: move.label,
                  })
                }
                className="group flex items-center gap-3 rounded-lg border border-[#f4efe6]/8 bg-[#211d28]/70 p-2.5 text-left transition hover:border-[#e5a93c]/50 hover:bg-[#26212e] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <div className="flex h-12 w-11 shrink-0 items-end justify-center overflow-hidden rounded-md bg-[#131018]">
                  <img
                    src={cls.spritePath}
                    alt={cls.label}
                    className="pixel-sprite h-11 w-auto object-contain transition-transform group-hover:-translate-y-0.5"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-[#f4efe6] group-hover:text-white">
                      {move.label}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-semibold tabular-nums ${
                        isCrit ? "text-[#e5a93c]" : "text-[#86e3b9]"
                      }`}
                    >
                      −{preview.totalDamage}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#9e96a8]">
                    {move.exerciseSummary}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[#7c7487]">
                    <span>{hero?.displayName ?? cls.label}</span>
                    <span>·</span>
                    <span>{preview.validSets} sets</span>
                    {move.tag && (
                      <>
                        <span>·</span>
                        <span
                          className={
                            move.tag === "PR"
                              ? "font-medium text-[#e5a93c]"
                              : "font-medium text-[#86e3b9]"
                          }
                        >
                          {move.tag}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Tab 2: Custom Set */}
      {tab === "custom" && (
        <div className="grid gap-4 md:grid-cols-12">
          <div className="space-y-3 md:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#c9c2d1]">
                  Exercise
                </span>
                <select
                  value={exerciseIdx}
                  onChange={(e) => handleSelectExercise(Number(e.target.value))}
                  disabled={disabled}
                  className="w-full rounded-lg border border-[#f4efe6]/12 bg-[#110f14] px-3 py-2 text-sm text-[#f4efe6] focus:border-[#e5a93c] focus:outline-none"
                >
                  {CUSTOM_EXERCISES.map((ex, i) => (
                    <option key={ex.label} value={i}>
                      {ex.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#c9c2d1]">
                  Sets
                </span>
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={sets}
                    onChange={(e) => setSets(Number(e.target.value))}
                    disabled={disabled}
                    className="warm-slider w-full"
                  />
                  <input
                    type="number"
                    min={1}
                    max={10}
                    step={1}
                    value={sets}
                    onChange={(e) =>
                      setSets(
                        Math.max(1, Math.min(10, Number(e.target.value) || 1))
                      )
                    }
                    disabled={disabled}
                    className="w-14 rounded-lg border border-[#f4efe6]/12 bg-[#110f14] px-2 py-1.5 text-center text-sm tabular-nums text-[#f4efe6]"
                  />
                </div>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#c9c2d1]">
                  Weight (kg)
                </span>
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={0}
                    max={250}
                    step={1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    disabled={disabled}
                    className="warm-slider w-full"
                  />
                  <input
                    type="number"
                    min={0}
                    max={400}
                    step={1}
                    value={weightKg}
                    onChange={(e) =>
                      setWeightKg(
                        Math.max(0, Math.min(400, Number(e.target.value) || 0))
                      )
                    }
                    disabled={disabled}
                    className="w-16 rounded-lg border border-[#f4efe6]/12 bg-[#110f14] px-2 py-1.5 text-center text-sm tabular-nums text-[#f4efe6]"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#c9c2d1]">
                  Reps
                </span>
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={1}
                    max={20}
                    step={1}
                    value={reps}
                    onChange={(e) => setReps(Number(e.target.value))}
                    disabled={disabled}
                    className="warm-slider w-full"
                  />
                  <input
                    type="number"
                    min={1}
                    max={50}
                    step={1}
                    value={reps}
                    onChange={(e) =>
                      setReps(
                        Math.max(1, Math.min(50, Number(e.target.value) || 1))
                      )
                    }
                    disabled={disabled}
                    className="w-14 rounded-lg border border-[#f4efe6]/12 bg-[#110f14] px-2 py-1.5 text-center text-sm tabular-nums text-[#f4efe6]"
                  />
                </div>
              </label>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#d6cfc4]">
              <input
                type="checkbox"
                checked={isPR}
                onChange={(e) => setIsPR(e.target.checked)}
                disabled={disabled}
                className="h-4 w-4 rounded accent-[#e5a93c]"
              />
              <span>Counts as a new PR (critical hit)</span>
            </label>
          </div>

          {/* Damage Preview */}
          <div className="flex flex-col justify-between rounded-lg border border-[#f4efe6]/10 bg-[#110f14] p-3.5 md:col-span-4">
            <div>
              <p className="text-xs text-[#9e96a8]">Estimated damage</p>
              <p
                className={`font-pixel mt-1.5 text-base tabular-nums ${
                  isPR ? "text-[#e5a93c]" : "text-[#86e3b9]"
                }`}
              >
                {customPreview.totalDamage} dmg
              </p>
              <p className="mt-2 text-xs text-[#9e96a8]">
                {customPreview.validSets} sets
                {customPreview.classMultiplier > 1
                  ? ` · +${Math.round((customPreview.classMultiplier - 1) * 100)}% class`
                  : ""}
                {customPreview.prCount > 0 ? ` · +${customPreview.critBonus} PR` : ""}
                {customPreview.includesLegDay ? " · resets leg day" : ""}
              </p>
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onExecuteWorkout({
                  heroId: playerHero?.id ?? "alex",
                  workout: {
                    ...customWorkout,
                    occurredAt: new Date().toISOString(),
                  },
                  moveLabel: `${selectedExercise.label} (${sets}×${reps})`,
                })
              }
              className="btn-primary mt-3 flex h-10 w-full items-center justify-center gap-2 px-3 text-sm disabled:opacity-45"
            >
              <Zap className="h-4 w-4" />
              Strike boss
            </button>
          </div>
        </div>
      )}

      {/* Calm Action Row with clear hierarchy */}
      <div className="mt-3.5 flex flex-col gap-2 border-t border-[#f4efe6]/8 pt-3 sm:flex-row sm:items-center sm:gap-2.5">
        <button
          type="button"
          onClick={onPartyChainAttack}
          disabled={disabled}
          className="btn-primary flex h-11 w-full items-center justify-center gap-2 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto sm:flex-1"
        >
          <Zap className="h-4 w-4 shrink-0" />
          {isChaining ? "Party attacking…" : "Party chain attack"}
        </button>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-2">
          <button
            type="button"
            onClick={onLegDayCurse}
            disabled={disabled}
            className="btn-secondary flex h-11 flex-1 items-center justify-center gap-1.5 px-3.5 text-sm text-[#e8b4b4] hover:text-white disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#dc4c4c]" />
            Skip leg day
          </button>

          {isDemo && (
            <button
              type="button"
              onClick={onReset}
              className="btn-secondary flex h-11 shrink-0 items-center justify-center gap-1.5 px-3.5 text-sm text-[#c9c2d1]"
              title="Reset demo raid"
              aria-label="Reset demo raid"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
