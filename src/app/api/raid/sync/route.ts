import { NextRequest, NextResponse } from "next/server";
import { decryptToken } from "@/lib/crypto";
import { calculateWorkoutDamage } from "@/lib/combat";
import { fetchHevyWorkouts } from "@/lib/hevy";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const userId = req.cookies.get("hevy_raid_uid")?.value;
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: user, error: userErr } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (userErr || !user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const accessToken = decryptToken(user.access_token_enc);
    const workouts = await fetchHevyWorkouts(accessToken, 1, 10);

    const results = workouts.map((workout) => ({
      workoutId: workout.id,
      title: workout.title,
      occurredAt: workout.occurredAt,
      breakdown: calculateWorkoutDamage({
        workout,
        avatarClass: user.avatar_class,
        playerAvgVolume: Number(user.avg_workout_volume ?? 0),
        workoutsThisWeekBefore: 0,
      }),
    }));

    return NextResponse.json({ synced: results.length, results });
  } catch (err) {
    console.error("Raid sync error:", err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
