import Link from "next/link";

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/demo" className="font-pixel text-xs text-amber-300">
          ← BACK TO RAID
        </Link>
        <span className="font-pixel text-xs text-slate-400">SETTINGS</span>
      </div>
      <div className="pixel-panel p-6">
        <h1 className="font-pixel text-sm text-white">PRIVACY &amp; ACCOUNT</h1>
        <p className="mt-3 text-xs leading-relaxed text-slate-300">
          Hevy Raid only requests read-only access to your Hevy workouts to
          calculate boss damage. Your data is never sold, shared outside your
          raid party, or used to train AI models.
        </p>
        <p className="mt-4 text-xs text-slate-400">
          Class switching and one-click account deletion will activate once
          Supabase &amp; Hevy OAuth are connected.
        </p>
      </div>
    </main>
  );
}
