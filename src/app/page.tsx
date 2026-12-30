import Link from "next/link";
import { BOSSES, CLASSES } from "@/lib/bosses";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  const heroBoss = BOSSES.lord_plateau;
  const heroWarrior = CLASSES.warrior;
  const classList = Object.values(CLASSES);

  return (
    <main className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-10">
      {/* Quiet Header */}
      <nav className="mb-12 flex items-center justify-between sm:mb-16">
        <span className="font-pixel text-xs tracking-tight text-[#f4efe6] sm:text-sm">
          HEVY RAID
        </span>
        <div className="flex items-center gap-5">
          <Link
            href="/demo"
            className="text-sm font-medium text-[#c9c2d1] transition hover:text-[#f4efe6]"
          >
            Demo
          </Link>
          <a
            href="/api/auth/hevy/login"
            className="btn-secondary px-3.5 py-2 text-sm"
          >
            Connect Hevy
          </a>
        </div>
      </nav>

      {/* Editorial Asymmetric Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-[#f4efe6] sm:text-5xl">
            Turn your Hevy workouts into weekly boss raids.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#a8a0b2]">
            Log your lifts like normal. Every set chips away at a 16-bit dungeon
            boss, PRs land critical hits, and skipping leg day heals the enemy.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/demo"
              className="btn-primary inline-flex h-11 items-center gap-2 px-5 text-sm"
            >
              Play live demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/api/auth/hevy/login"
              className="btn-secondary inline-flex h-11 items-center px-5 text-sm"
            >
              Connect your Hevy
            </a>
          </div>

          <p className="mt-5 text-xs text-[#7c7487]">
            Read-only Hevy access. Solo or up to 10 friends in a party.
          </p>
        </div>

        {/* Clean Arena Preview */}
        <div className="lg:col-span-6">
          <Link
            href="/demo"
            className="group block overflow-hidden rounded-xl border border-[#f4efe6]/12 bg-[#110f14] shadow-2xl transition hover:border-[#e5a93c]/40"
          >
            <div
              className="relative flex min-h-[300px] flex-col justify-between bg-cover bg-center p-4 sm:min-h-[330px] sm:p-5"
              style={{ backgroundImage: "url('/arena/gym_dungeon.jpg')" }}
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(12,10,16,0.62)_100%)]" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0e0c12]/88 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0e0c12]/90 to-transparent" />
              <div className="scanlines absolute inset-0 opacity-15" />

              <div className="relative z-20">
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <span className="font-pixel text-[10px] text-[#f4efe6]">
                    {heroBoss.name}
                  </span>
                  <span className="font-pixel text-[9px] tabular-nums text-[#d6cfc4]">
                    1,840 / 5,000
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-black/70 ring-1 ring-white/20">
                  <div className="h-full w-[37%] bg-[#dc4c4c]" />
                </div>
              </div>

              <div className="relative z-20 mt-4 flex items-end justify-around gap-3">
                <div className="flex flex-col items-center">
                  <img
                    src={heroWarrior.spritePath}
                    alt="Warrior hero"
                    className="pixel-sprite h-28 w-auto object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.75)] transition-transform group-hover:-translate-y-1 sm:h-32"
                  />
                  <span className="mt-1 text-xs font-medium text-[#d6cfc4]">
                    Alex
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="relative z-20 mb-2.5 w-fit max-w-[200px] rounded-lg bg-[#f6efe0] px-3 py-1 text-center text-xs font-medium text-[#1c1822] shadow-lg">
                    Add 2.5 kg if you dare.
                    <div className="pointer-events-none absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-[#f6efe0]" />
                  </div>
                  <img
                    src={heroBoss.spritePath}
                    alt={heroBoss.name}
                    className="pixel-sprite animate-boss-idle h-32 w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.75)] sm:h-36"
                  />
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Editorial 3-step explanation (no boxed icon cards) */}
      <section className="mt-20 grid gap-8 border-t border-[#f4efe6]/10 pt-12 md:grid-cols-3">
        <div>
          <p className="text-xs font-semibold text-[#e5a93c]">01</p>
          <h2 className="mt-2 text-base font-semibold text-[#f4efe6]">
            Fair damage for every lifter
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#9e96a8]">
            Damage scales with valid sets, volume against your own average, and
            PR crits—so beginners pull real weight next to veterans.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-[#e5a93c]">02</p>
          <h2 className="mt-2 text-base font-semibold text-[#f4efe6]">
            Built for small gym crews
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#9e96a8]">
            Start solo right away or share one invite link with up to nine
            friends. Boss HP scales cleanly with your party size.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-[#e5a93c]">03</p>
          <h2 className="mt-2 text-base font-semibold text-[#f4efe6]">
            Don&apos;t skip leg day
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#9e96a8]">
            Go five days without squats or hamstrings and the boss casts Chicken
            Legs Curse to heal back 10% HP.
          </p>
        </div>
      </section>

      {/* Compact 4-class sprite strip */}
      <section className="mt-16 border-t border-[#f4efe6]/10 pt-12">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#f4efe6]">
            Four classes, assigned automatically
          </h2>
          <p className="text-sm text-[#9e96a8]">
            Based on your last 30 days in Hevy
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {classList.map((cls) => (
            <div key={cls.id} className="flex items-start gap-3.5">
              <div className="flex h-16 w-14 shrink-0 items-end justify-center rounded-lg bg-[#19161f] p-1">
                <img
                  src={cls.spritePath}
                  alt={cls.label}
                  className="pixel-sprite h-14 w-auto object-contain"
                />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#f4efe6]">
                  {cls.label}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9e96a8]">
                  {cls.bonusDescription}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
