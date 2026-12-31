"use client";

import type { CardCategory, CardPreviewValues, GymCard } from "@/lib/deck-engine";
import { Shield, Sparkles, Swords, Wind, Heart } from "lucide-react";

const CATEGORY_THEME: Record<
  CardCategory,
  { label: string; badge: string; border: string; accent: string; Icon: typeof Swords }
> = {
  push: {
    label: "Push",
    badge: "bg-[#dc4c4c]/18 text-[#f7a8a8]",
    border: "border-[#dc4c4c]/40 hover:border-[#f07070]",
    accent: "#dc4c4c",
    Icon: Swords,
  },
  pull: {
    label: "Pull",
    badge: "bg-[#34b37a]/18 text-[#86e3b9]",
    border: "border-[#34b37a]/40 hover:border-[#52d198]",
    accent: "#34b37a",
    Icon: Wind,
  },
  legs: {
    label: "Legs",
    badge: "bg-[#38bdf8]/18 text-[#93dcfb]",
    border: "border-[#38bdf8]/40 hover:border-[#60ccfa]",
    accent: "#38bdf8",
    Icon: Shield,
  },
  core: {
    label: "Core",
    badge: "bg-[#a78bfa]/18 text-[#d0c1fd]",
    border: "border-[#a78bfa]/40 hover:border-[#c4b5fd]",
    accent: "#a78bfa",
    Icon: Heart,
  },
};

interface PlayingCardProps {
  card: GymCard;
  preview: CardPreviewValues;
  playable: boolean;
  onPlay?: () => void;
  compact?: boolean;
  rotationDeg?: number;
}

export function PlayingCard({
  card,
  preview,
  playable,
  onPlay,
  compact = false,
  rotationDeg = 0,
}: PlayingCardProps) {
  const theme = CATEGORY_THEME[card.category];
  const Icon = theme.Icon;
  const isPR = Boolean(card.isPR);

  const effectLines: Array<{ text: string; boosted?: boolean }> = [];
  if ((card.damage ?? 0) > 0) {
    effectLines.push({
      text: `Deal ${preview.damage} dmg`,
      boosted: preview.boostedBySuperset || preview.boostedByPump,
    });
  }
  if ((card.block ?? 0) > 0) {
    effectLines.push({
      text: `+${preview.block} block`,
      boosted: preview.boostedBySuperset,
    });
  }
  if (card.draw) effectLines.push({ text: `Draw ${card.draw}` });
  if (card.weakTurns) effectLines.push({ text: `Weak ${card.weakTurns}t` });
  if (card.energyGain) effectLines.push({ text: `+${card.energyGain} energy` });
  if (card.heal) effectLines.push({ text: `Heal ${card.heal} HP` });
  if (card.pumpGain) effectLines.push({ text: `+${card.pumpGain} pump` });

  const cardClasses = [
    "group relative flex select-none flex-col justify-between rounded-xl border-2 text-left transition-all duration-150",
    compact ? "h-40 w-[138px] p-2.5" : "h-[168px] w-[142px] p-2.5 sm:h-[178px] sm:w-[152px] sm:p-3",
    isPR
      ? "border-[#e5a93c] bg-gradient-to-b from-[#2b2418] to-[#1a1614] shadow-[0_6px_18px_rgba(229,169,60,0.25)] hover:border-[#f6cf73]"
      : `${theme.border} bg-gradient-to-b from-[#211d28] to-[#15121b] shadow-[0_6px_16px_rgba(0,0,0,0.5)]`,
    playable
      ? "cursor-pointer hover:z-30 hover:-translate-y-4 hover:scale-[1.05] hover:shadow-[0_14px_26px_rgba(0,0,0,0.7)] active:translate-y-0"
      : "cursor-not-allowed opacity-45 saturate-50",
  ].join(" ");

  return (
    <button
      type="button"
      onClick={playable ? onPlay : undefined}
      disabled={!playable && Boolean(onPlay)}
      className={cardClasses}
      style={rotationDeg !== 0 && !compact ? { transform: `rotate(${rotationDeg}deg)` } : undefined}
    >
      {/* Top row: Energy Orb + Category pill */}
      <div className="flex items-center justify-between gap-1">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-pixel text-[11px] shadow-md ${
            isPR
              ? "bg-[#e5a93c] text-[#16131a]"
              : "bg-[#f4efe6] text-[#16131a]"
          }`}
        >
          {card.cost}
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${theme.badge}`}
        >
          {isPR ? <Sparkles className="h-2.5 w-2.5 text-[#e5a93c]" /> : <Icon className="h-2.5 w-2.5" />}
          {isPR ? "PR" : theme.label}
        </span>
      </div>

      {/* Title & exercise subtitle */}
      <div className="my-1">
        <p className="line-clamp-2 text-[13px] font-bold leading-tight text-[#f4efe6]">
          {card.name}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-[#9e96a8]">
          {card.exerciseSubtitle}
        </p>
      </div>

      {/* Divider + Effect stats */}
      <div className="rounded-lg bg-black/35 px-2 py-1.5">
        {effectLines.map((line) => (
          <p
            key={line.text}
            className={`text-[11px] font-semibold leading-snug ${
              line.boosted ? "text-[#e5a93c]" : "text-[#e8e1d5]"
            }`}
          >
            {line.text}
            {preview.boostedBySuperset && line.boosted ? " ↑" : ""}
          </p>
        ))}
      </div>
    </button>
  );
}
