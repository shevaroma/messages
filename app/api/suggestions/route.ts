import { z } from "zod";
import generateSuggestions from "@/lib/ai/suggestions";

const MAX_MESSAGE_LENGTH = 2000;

const requestSchema = z.object({
  message: z.string().min(1).max(MAX_MESSAGE_LENGTH),
});

const AUTH_TIMEOUT_MS = 5000;
const RATE_LIMIT_REQUESTS = 20;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

// Recent request times per user. Kept in memory, so each server instance
// limits separately; a shared store is needed to limit across instances.
const recentRequests = new Map<string, number[]>();

const isRateLimited = (uid: string) => {
  const now = Date.now();
  const times = (recentRequests.get(uid) ?? []).filter(
    (time) => now - time < RATE_LIMIT_WINDOW_MS,
  );
  const limited = times.length >= RATE_LIMIT_REQUESTS;
  if (!limited) times.push(now);
  if (times.length > 0) {
    recentRequests.set(uid, times);
  } else {
    recentRequests.delete(uid);
  }
  return limited;
};

// Verifies a Firebase ID token through the Firebase Auth REST API, so no
// service account is needed on the server. Returns the user's UID, or null if
// the token is missing or invalid; throws if the token cannot be checked.
const getSignedInUID = async (request: Request) => {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) throw new Error("NEXT_PUBLIC_FIREBASE_API_KEY is not set");
  const idToken = request.headers
    .get("authorization")
    ?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (idToken === undefined) return null;
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    },
  );
  // Invalid and expired tokens are rejected with 400.
  if (response.status === 400) return null;
  if (!response.ok) {
    throw new Error(`Token lookup failed with status ${response.status}`);
  }
  const { users } = await response.json();
  const uid = users?.[0]?.localId;
  return typeof uid === "string" ? uid : null;
};

export const POST = async (request: Request) => {
  let uid: string | null;
  try {
    uid = await getSignedInUID(request);
  } catch (error) {
    console.error("Failed to verify the ID token", error);
    return Response.json({ error: "Unavailable" }, { status: 503 });
  }
  if (uid === null) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isRateLimited(uid)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    return Response.json({
      suggestions: await generateSuggestions(body.data.message, request.signal),
    });
  } catch (error) {
    console.error("Failed to get suggestions", error);
    return Response.json({ suggestions: [] });
  }
};
