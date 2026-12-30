import Link from "next/link";
import { BOSSES } from "@/lib/bosses";

export default async function JoinPartyPage({
  params,
}: {
  params: Promise<{ inviteCode: string }>;
}) {
  const { inviteCode } = await params;
  const boss = BOSSES.lord_plateau;

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 py-10 text-center">
      <div className="pixel-panel w-full p-6">
        <p className="font-pixel text-[10px] text-amber-300">PARTY INVITE</p>
        <h1 className="font-pixel mt-3 text-lg text-white">
          JOIN RAID: {inviteCode.toUpperCase()}
        </h1>
        <p className="mt-2 text-xs text-slate-300">
          Your friends are battling <strong className="text-rose-400">{boss.name}</strong>.
          Connect your Hevy account to deal damage with your next workout.
        </p>

        <div className="my-5 flex justify-center border-2 border-slate-700 bg-[#111124] p-4">
          <img
            src={boss.spritePath}
            alt={boss.name}
            className="pixel-sprite animate-boss-idle h-40 w-40 object-contain"
          />
        </div>

        <div className="flex flex-col gap-3">
          <a
            href={`/api/auth/hevy/login?invite=${encodeURIComponent(inviteCode)}`}
            className="pixel-btn bg-indigo-600 py-3 text-xs font-bold uppercase text-white"
          >
            Connect Hevy &amp; Join Party
          </a>
          <Link
            href="/demo"
            className="pixel-btn bg-slate-800 py-2.5 text-xs uppercase text-slate-200"
          >
            Preview Demo Raid First
          </Link>
        </div>
      </div>
    </main>
  );
}
