import { NextRequest, NextResponse } from "next/server";
import { encryptToken } from "@/lib/crypto";
import {
  exchangeHevyCode,
  fetchHevyUserInfo,
  fetchHevyWorkouts,
} from "@/lib/hevy";
import { inferClassFromWorkouts } from "@/lib/combat";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("hevy_oauth_state")?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/?auth=invalid_state", req.url));
  }

  try {
    const tokens = await exchangeHevyCode(code);
    const profile = await fetchHevyUserInfo(tokens.access_token);
    const recentWorkouts = await fetchHevyWorkouts(tokens.access_token, 1, 10);
    const avatarClass = inferClassFromWorkouts(recentWorkouts);

    const supabase = getSupabaseAdmin();
    const { data: user, error } = await supabase
      .from("users")
      .upsert(
        {
          hevy_user_id: String(profile.id),
          display_name: profile.username ?? profile.name ?? "Lifter",
          avatar_class: avatarClass,
          access_token_enc: encryptToken(tokens.access_token),
          refresh_token_enc: tokens.refresh_token
            ? encryptToken(tokens.refresh_token)
            : null,
          token_expires_at: tokens.expires_in
            ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
            : null,
        },
        { onConflict: "hevy_user_id" }
      )
      .select("id")
      .single();

    if (error || !user) {
      throw new Error(error?.message ?? "Failed to save user");
    }

    const response = NextResponse.redirect(new URL("/raid", req.url));
    response.cookies.set("hevy_raid_uid", user.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    response.cookies.delete("hevy_oauth_state");
    return response;
  } catch (err) {
    console.error("Hevy OAuth callback error:", err);
    return NextResponse.redirect(new URL("/?auth=failed", req.url));
  }
}
