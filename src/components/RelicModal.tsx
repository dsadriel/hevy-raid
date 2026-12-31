"use client";

import type { RelicDef, RelicId } from "@/lib/deck-engine";
import { Trophy } from "lucide-react";

interface RelicModalProps {
  floorCleared: number;
  healAmount: number;
  choices: RelicDef[];
  onPickRelic: (relicId: RelicId) => void;
}

export function RelicModal({
  floorCleared,
  healAmount,
  choices,
  onPickRelic,
}: RelicModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0b11]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a relic"
    >
      <div className="surface-card w-full max-w-2xl p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#e5a93c]/15 text-[#e5a93c]">
          <Trophy className="h-5 w-5" />
        </div>
        <h2 className="font-pixel text-sm text-[#f4efe6]">
          Floor {floorCleared} cleared!
        </h2>
        <p className="mt-2 text-sm text-[#a8a0b2]">
          You rested and healed <strong className="text-[#86e3b9]">+{healAmount} HP</strong>.
          Pick one relic before Floor {floorCleared + 1}:
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {choices.map((relic) => (
            <button
              key={relic.id}
              type="button"
              onClick={() => onPickRelic(relic.id)}
              className="group flex flex-col items-center rounded-xl border border-[#f4efe6]/12 bg-[#211d28]/80 p-4 text-center transition hover:-translate-y-1 hover:border-[#e5a93c] hover:bg-[#2a2433]"
            >
              <span className="text-3xl">{relic.icon}</span>
              <p className="mt-2.5 text-sm font-semibold text-[#f4efe6] group-hover:text-[#e5a93c]">
                {relic.name}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#9e96a8]">
                {relic.shortDesc}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
