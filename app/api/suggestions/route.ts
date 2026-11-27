import { z } from "zod";
import generateSuggestions from "@/lib/ai/suggestions";

const MAX_MESSAGE_LENGTH = 2000;

const requestSchema = z.object({
  message: z.string().min(1).max(MAX_MESSAGE_LENGTH),
});

// Verifies a Firebase ID token through the Firebase Auth REST API, so no
// service account is needed on the server.
const isSignedIn = async (request: Request) => {
  const idToken = request.headers
    .get("authorization")
    ?.match(/^Bearer (.+)$/)?.[1];
  if (idToken === undefined) return false;
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    },
  );
  return response.ok;
};

export const POST = async (request: Request) => {
  if (!(await isSignedIn(request))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    return Response.json({
      suggestions: await generateSuggestions(body.data.message),
    });
  } catch (error) {
    console.error("Failed to get suggestions", error);
    return Response.json({ suggestions: [] });
  }
};
