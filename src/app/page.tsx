import Link from "next/link";
import { BOSSES, CLASSES } from "@/lib/bosses";
import { Swords, Users, ShieldAlert, Zap } from "lucide-react";

export default function HomePage() {
  const heroBoss = BOSSES.lord_plateau;
  const classList = Object.values(CLASSES);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-14">
      {/* Nav */}
      <nav className="mb-10 flex items-center justify-between">
        <span className="font-pixel text-sm text-amber-300 sm:text-base">
          HEVY RAID
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/demo"
            className="text-xs uppercase text-slate-300 hover:text-amber-300"
          >
            Demo
          </Link>
          <a
            href="/api/auth/hevy/login"
            className="pixel-btn bg-amber-400 px-3 py-1.5 text-xs font-bold uppercase text-slate-950"
          >
            Connect Hevy
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <span className="inline-block border-2 border-purple-400 bg-purple-500/15 px-2.5 py-1 text-[10px] uppercase tracking-wider text-purple-200">
            Built for Hevy Labs • 16-Bit RPG
          </span>
          <h1 className="font-pixel mt-4 text-2xl leading-relaxed text-white sm:text-4xl sm:leading-snug">
            Turn every Hevy workout into{" "}
            <span className="text-amber-300">boss damage.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Connect your Hevy account, get your RPG class, and raid weekly
            16-bit gym bosses solo or with up to 10 friends. Hit PRs for{" "}
            <strong className="text-amber-300">CRITICAL HITS</strong> — skip leg
            day and the boss heals.
          </p>

          <div className="mt-7 flex flex-wrap gap-4">
            <Link
              href="/demo"
              className="pixel-btn flex items-center gap-2 bg-emerald-500 px-5 py-3 text-xs font-bold uppercase text-slate-950 sm:text-sm"
            >
              <Swords className="h-4 w-4" />
              Try Demo Raid
            </Link>
            <a
              href="/api/auth/hevy/login"
              className="pixel-btn flex items-center gap-2 bg-indigo-600 px-5 py-3 text-xs font-bold uppercase text-white sm:text-sm"
            >
              <Zap className="h-4 w-4" />
              Connect Hevy OAuth
            </a>
          </div>

          <p className="mt-4 text-[11px] text-slate-400">
            Read-only Hevy API access. Zero AI training on your workouts.
          </p>
        </div>

        <div className="pixel-panel p-5 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between text-[10px] uppercase">
            <span className="font-pixel text-amber-300">{heroBoss.name}</span>
            <span className="text-rose-400">1,840 / 5,000 HP</span>
          </div>
          <div className="mb-4 h-4 w-full border-2 border-slate-300 bg-slate-950">
            <div className="h-full w-[37%] bg-red-500" />
          </div>
          <div className="flex justify-center border-2 border-slate-700 bg-[#111124] py-4">
            <img
              src={heroBoss.spritePath}
              alt={heroBoss.name}
              className="pixel-sprite animate-boss-idle h-56 w-56 object-contain"
            />
          </div>
          <p className="mt-3 border-l-4 border-amber-400 bg-amber-500/10 p-2 text-xs text-amber-100">
            Alex used Incline Bench! CRITICAL HIT (PR) — 420 DMG!
          </p>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="mt-14 grid gap-5 md:grid-cols-3">
        <div className="pixel-panel p-5">
          <Swords className="mb-3 h-6 w-6 text-emerald-400" />
          <h2 className="font-pixel text-xs text-white">FAIR HYBRID DMG</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Combines valid sets, volume relative to your own average, class
            bonuses, and PR crits—so beginners and pros both carry the party.
          </p>
        </div>
        <div className="pixel-panel p-5">
          <Users className="mb-3 h-6 w-6 text-indigo-400" />
          <h2 className="font-pixel text-xs text-white">SOLO OR 10-LIFTER PARTY</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Start fighting immediately solo, then send an invite link to rally
            up to 9 friends against scaled weekly bosses.
          </p>
        </div>
        <div className="pixel-panel p-5">
          <ShieldAlert className="mb-3 h-6 w-6 text-rose-400" />
          <h2 className="font-pixel text-xs text-white">LEG DAY CURSE</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Skip legs for 5 days and The Skipper of Legs heals +10% HP with a
            roast in your battle log. Clerics soften the blow!
          </p>
        </div>
      </section>

      {/* Classes */}
      <section className="mt-14">
        <h2 className="font-pixel mb-5 text-sm text-amber-300">
          AUTO-ASSIGNED CLASSES
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {classList.map((cls) => (
            <div key={cls.id} className="pixel-panel p-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{cls.icon}</span>
                <span
                  className="font-pixel text-xs"
                  style={{ color: cls.color }}
                >
                  {cls.label.toUpperCase()}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {cls.bonusDescription}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
