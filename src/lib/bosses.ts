import type { AvatarClass, BossDefinition, BossSlug, ClassMeta } from "./types";

export const CLASSES: Record<AvatarClass, ClassMeta> = {
  warrior: {
    id: "warrior",
    label: "Warrior",
    shortTag: "WAR",
    color: "#f97316",
    bonusDescription: "+15% DMG on heavy compound sessions (1–6 reps)",
    icon: "⚔️",
    spritePath: "/heroes/warrior.png",
  },
  mage: {
    id: "mage",
    label: "Mage",
    shortTag: "MAG",
    color: "#a855f7",
    bonusDescription: "+15% DMG on high-volume sessions (16+ valid sets)",
    icon: "🔮",
    spritePath: "/heroes/mage.png",
  },
  rogue: {
    id: "rogue",
    label: "Rogue",
    shortTag: "ROG",
    color: "#22c55e",
    bonusDescription: "+12% CRIT bonus on bodyweight & core workouts",
    icon: "🗡️",
    spritePath: "/heroes/rogue.png",
  },
  cleric: {
    id: "cleric",
    label: "Cleric",
    shortTag: "CLR",
    color: "#38bdf8",
    bonusDescription: "Reduces Boss healing curses on the party by 25%",
    icon: "🛡️",
    spritePath: "/heroes/cleric.png",
  },
};

export const BOSSES: Record<BossSlug, BossDefinition> = {
  lord_plateau: {
    slug: "lord_plateau",
    name: "LORD PLATEAU",
    title: "Keeper of the Stalled Bench",
    spritePath: "/bosses/lord_plateau.png",
    accentColor: "#ef4444",
    passiveName: "Eternal Deload",
    passiveDescription: "Mocks parties who repeat the exact same weight every week.",
    curseName: "Gravity Spike",
    taunts: [
      "Same weight as last Tuesday? Bold strategy.",
      "Your 1RM called. It left a voicemail.",
      "Warm-up sets do not count as heroics, mortal.",
      "Add 2.5 kg if you dare!",
    ],
    victoryLine: "LORD PLATEAU shatters into 20kg bumper plates! New PR energy surges through the gym!",
  },
  skipper_of_legs: {
    slug: "skipper_of_legs",
    name: "THE SKIPPER OF LEGS",
    title: "Emperor of Chest Day",
    spritePath: "/bosses/skipper_of_legs.png",
    accentColor: "#f59e0b",
    passiveName: "Upper-Body Bias",
    passiveDescription: "Heals +10% HP if the party skips leg day for 5 straight days.",
    curseName: "Chicken Legs Curse",
    taunts: [
      "Nice mirror muscles. Where are the squats?",
      "Calves are just rumors in this party.",
      "Every bench press without legs feeds my ego.",
      "Five days without quads? Delicious.",
    ],
    victoryLine: "THE SKIPPER OF LEGS collapses under a single parallel squat!",
  },
  sir_cardio: {
    slug: "sir_cardio",
    name: "SIR CARDIO",
    title: "Knight of the Endless Incline",
    spritePath: "/bosses/sir_cardio.png",
    accentColor: "#f43f5e",
    passiveName: "Zone 2 Aura",
    passiveDescription: "Taunts lifters who take 6-minute rest breaks to scroll.",
    curseName: "Stairmaster Hex",
    taunts: [
      "Is your resting heart rate ready for round two?",
      "Put the phone down. The treadmill awaits.",
      "Six minutes of rest between curls? Brave.",
    ],
    victoryLine: "SIR CARDIO unplugs the treadmill and vanishes in a puff of chalk!",
  },
  hydra_of_doms: {
    slug: "hydra_of_doms",
    name: "HYDRA OF DOMS",
    title: "Three-Headed Beast of Soreness",
    spritePath: "/bosses/hydra_of_doms.png",
    accentColor: "#a855f7",
    passiveName: "Delayed Regeneration",
    passiveDescription: "Regenerates +4% HP for every consecutive rest day with no party workouts.",
    curseName: "Stairway Agony",
    taunts: [
      "Good luck sitting down tomorrow.",
      "Foam rolling only makes me angry.",
      "One leg day down. Two days of hobbling to go!",
    ],
    victoryLine: "All three heads of HYDRA OF DOMS tap out and reach for the ice pack!",
  },
};

export const BOSS_ORDER: BossSlug[] = [
  "lord_plateau",
  "skipper_of_legs",
  "sir_cardio",
  "hydra_of_doms",
];

export function getBossForWeek(weekStartIso: string): BossDefinition {
  const date = new Date(weekStartIso);
  const weekNumber = Math.floor(date.getTime() / (7 * 24 * 60 * 60 * 1000));
  const slug = BOSS_ORDER[Math.abs(weekNumber) % BOSS_ORDER.length];
  return BOSSES[slug];
}
