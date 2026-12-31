"use client";

import Link from "next/link";
import { CLASSES } from "@/lib/bosses";
import { DECK_ARCHETYPES, type DeckArchetype } from "@/lib/deck-presets";
import { ArrowRight } from "lucide-react";

interface DeckSelectProps {
  onSelectArchetype: (archetype: DeckArchetype) => void;
}

export function DeckSelect({ onSelectArchetype }: DeckSelectProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-5 py-8 sm:px-8">
      <header className="mb-8 flex items-center justify-between">
        <Link
          href="/"
          className="font-pixel text-xs tracking-tight text-[#f4efe6] transition hover:text-[#e5a93c] sm:text-sm"
        >
          HEVY RAID
        </Link>
        <a
          href="/api/auth/hevy/login"
          className="text-xs font-medium text-[#9e96a8] transition hover:text-[#f4efe6]"
        >
          Or connect real Hevy →
        </a>
      </header>

      <div className="mb-8 max-w-xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#f4efe6] sm:text-4xl">
          Pick your lifter deck
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#a8a0b2] sm:text-base">
          Four bosses stand between you and the rack. Push cards deal damage,
          Legs give you block, and Pull unlocks Superset combos.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {DECK_ARCHETYPES.map((arch) => {
          const cls = CLASSES[arch.heroClass];
          const pushCount = arch.cards.filter((c) => c.category === "push").length;
          const pullCount = arch.cards.filter((c) => c.category === "pull").length;
          const legsCount = arch.cards.filter((c) => c.category === "legs").length;
          const prCount = arch.cards.filter((c) => c.isPR).length;

          return (
            <button
              key={arch.id}
              type="button"
              onClick={() => onSelectArchetype(arch)}
              className="surface-card group flex flex-col justify-between p-5 text-left transition hover:border-[#e5a93c]/60 hover:bg-[#1f1b26]"
            >
              <div>
                <div className="mb-4 flex h-28 items-end justify-center rounded-lg bg-[#110f14] bg-[radial-gradient(ellipse_at_bottom,rgba(229,169,60,0.08),transparent_70%)] p-2">
                  <img
                    src={cls.spritePath}
                    alt={arch.name}
                    className="pixel-sprite h-24 w-auto object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.7)] transition-transform group-hover:-translate-y-1"
                  />
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#f4efe6]">
                    {arch.name}
                  </h2>
                  <span className="text-xs font-medium text-[#9e96a8]">
                    {arch.maxHp} HP
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-[#9e96a8]">
                  {arch.tagline}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-medium">
                  <span className="rounded-md bg-[#dc4c4c]/15 px-2 py-0.5 text-[#f7a8a8]">
                    {pushCount} Push
                  </span>
                  <span className="rounded-md bg-[#34b37a]/15 px-2 py-0.5 text-[#86e3b9]">
                    {pullCount} Pull
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 ${
                      legsCount === 0
                        ? "bg-[#dc4c4c]/25 text-[#fca5a5]"
                        : "bg-[#38bdf8]/15 text-[#93dcfb]"
                    }`}
                  >
                    {legsCount === 0 ? "0 Legs!" : `${legsCount} Legs`}
                  </span>
                  {prCount > 0 && (
                    <span className="rounded-md bg-[#e5a93c]/18 px-2 py-0.5 text-[#e5a93c]">
                      {prCount} PR
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#f4efe6]/8 pt-3.5 text-sm font-semibold text-[#e5a93c]">
                <span>Start Floor 1</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
}
