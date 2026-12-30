import type { WorkoutInput } from "./types";

const HEVY_API_BASE = "https://api.hevyapp.com";
const HEVY_OAUTH_AUTHORIZE = "https://hevy.com/oauth/authorize";
const HEVY_OAUTH_TOKEN = "https://hevy.com/api/token";
const HEVY_OAUTH_SCOPES = "read-workout read-exercise read-profile";

export function buildHevyAuthorizeUrl(state: string): string {
  const clientId = process.env.HEVY_CLIENT_ID ?? "";
  const redirectUri = process.env.HEVY_REDIRECT_URI ?? "";
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: HEVY_OAUTH_SCOPES,
    state,
  });
  return `${HEVY_OAUTH_AUTHORIZE}?${params.toString()}`;
}

export interface HevyTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

export async function exchangeHevyCode(code: string): Promise<HevyTokenResponse> {
  const res = await fetch(HEVY_OAUTH_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code,
      client_id: process.env.HEVY_CLIENT_ID,
      client_secret: process.env.HEVY_CLIENT_SECRET,
      redirect_uri: process.env.HEVY_REDIRECT_URI,
    }),
  });
  if (!res.ok) {
    throw new Error(`Hevy OAuth token exchange failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchHevyUserInfo(accessToken: string): Promise<{
  id: string;
  name?: string;
  username?: string;
}> {
  const res = await fetch(`${HEVY_API_BASE}/v1/user/info`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Hevy user info failed: ${res.status}`);
  }
  const data = await res.json();
  return data.data ?? data;
}

export async function fetchHevyWorkouts(
  accessToken: string,
  page = 1,
  pageSize = 10
): Promise<WorkoutInput[]> {
  const res = await fetch(
    `${HEVY_API_BASE}/v1/workouts?page=${page}&pageSize=${pageSize}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Hevy workouts fetch failed: ${res.status}`);
  }
  const payload = await res.json();
  const list = Array.isArray(payload.workouts) ? payload.workouts : [];

  return list.map(
    (w: {
      id: string;
      title?: string;
      start_time?: string;
      exercises?: Array<{
        title?: string;
        primary_muscle_group?: string;
        equipment?: string;
        sets?: Array<{
          type?: string;
          weight_kg?: number | null;
          reps?: number | null;
        }>;
      }>;
    }) => ({
      id: String(w.id),
      title: w.title ?? "Workout",
      occurredAt: w.start_time ?? new Date().toISOString(),
      exercises: (w.exercises ?? []).map((ex) => ({
        title: ex.title ?? "Exercise",
        primaryMuscleGroup: ex.primary_muscle_group,
        equipment: ex.equipment,
        sets: (ex.sets ?? []).map((s) => ({
          type: s.type ?? "normal",
          weightKg: s.weight_kg ?? 0,
          reps: s.reps ?? 0,
        })),
      })),
    })
  );
}
