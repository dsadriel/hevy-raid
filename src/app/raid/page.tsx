import Link from "next/link";

export default function RaidDashboardPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 py-10 text-center">
      <div className="pixel-panel w-full p-6">
        <h1 className="font-pixel text-base text-amber-300">
          CONNECT HEVY TO PLAY
        </h1>
        <p className="mt-3 text-xs leading-relaxed text-slate-300">
          Configure your Hevy OAuth credentials and Supabase database in{" "}
          <code className="text-amber-200">.env.local</code> to activate live
          raids, or jump straight into the playable Demo Raid.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href="/api/auth/hevy/login"
            className="pixel-btn bg-indigo-600 px-4 py-2.5 text-xs font-bold uppercase text-white"
          >
            Connect Hevy OAuth
          </a>
          <Link
            href="/demo"
            className="pixel-btn bg-emerald-500 px-4 py-2.5 text-xs font-bold uppercase text-slate-950"
          >
            Try Demo Raid
          </Link>
        </div>
      </div>
    </main>
  );
}
