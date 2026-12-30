import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { buildHevyAuthorizeUrl } from "@/lib/hevy";

export async function GET(req: NextRequest) {
  if (!process.env.HEVY_CLIENT_ID || !process.env.HEVY_REDIRECT_URI) {
    return NextResponse.json(
      {
        error: "Hevy OAuth is not configured yet.",
        hint: "Set HEVY_CLIENT_ID, HEVY_CLIENT_SECRET, and HEVY_REDIRECT_URI in .env.local (create an OAuth app at https://developers.hevy.com).",
      },
      { status: 503 }
    );
  }

  const invite = req.nextUrl.searchParams.get("invite") ?? "";
  const nonce = crypto.randomBytes(16).toString("hex");
  const state = invite ? `${nonce}:${invite}` : nonce;

  const response = NextResponse.redirect(buildHevyAuthorizeUrl(state));
  response.cookies.set("hevy_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return response;
}
