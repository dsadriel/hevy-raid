export type AvatarClass = "warrior" | "mage" | "rogue" | "cleric";

export type BossSlug =
  | "lord_plateau"
  | "skipper_of_legs"
  | "sir_cardio"
  | "hydra_of_doms";

export type BattleEventType =
  | "attack"
  | "crit"
  | "boss_heal"
  | "boss_taunt"
  | "victory";

export interface ClassMeta {
  id: AvatarClass;
  label: string;
  shortTag: string;
  color: string;
  bonusDescription: string;
  icon: string;
  spritePath: string;
}

export interface BossDefinition {
  slug: BossSlug;
  name: string;
  title: string;
  spritePath: string;
  accentColor: string;
  passiveName: string;
  passiveDescription: string;
  curseName: string;
  taunts: string[];
  victoryLine: string;
}

export interface WorkoutSetInput {
  type?: string; // "normal" | "warmup" | "dropset" | "failure"
  weightKg?: number | null;
  reps?: number | null;
  isPR?: boolean;
}

export interface WorkoutExerciseInput {
  title: string;
  primaryMuscleGroup?: string;
  equipment?: string;
  sets: WorkoutSetInput[];
}

export interface WorkoutInput {
  id: string;
  title: string;
  occurredAt: string;
  exercises: WorkoutExerciseInput[];
}

export interface PartyMember {
  id: string;
  displayName: string;
  avatarClass: AvatarClass;
  totalDamage: number;
  workoutsThisWeek: number;
  isYou?: boolean;
}

export interface BattleLogEntry {
  id: string;
  eventType: BattleEventType;
  actorName: string;
  actorClass?: AvatarClass;
  heroId?: string;
  comboCount?: number;
  damageDelta: number; // negative = damage dealt to boss, positive = boss healed
  message: string;
  occurredAt: string;
  exerciseTitle?: string;
  prCount?: number;
}

export interface RaidState {
  id: string;
  partyName: string;
  inviteCode: string;
  weekStart: string;
  bossSlug: BossSlug;
  maxHp: number;
  currentHp: number;
  status: "active" | "defeated" | "escaped";
  daysSinceLegDay: number;
  party: PartyMember[];
  logs: BattleLogEntry[];
}
