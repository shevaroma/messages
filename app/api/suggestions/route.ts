import OpenAI from "openai";
import { z } from "zod";

const MAX_MESSAGE_LENGTH = 2000;

const requestSchema = z.object({
  message: z.string().min(1).max(MAX_MESSAGE_LENGTH),
});

const suggestionsSchema = z.array(z.string());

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
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "Your job is to write suggested replies for a messaging app. You will receive a message and should " +
            "return a JSON array with one or two very short suggested responses. Do not wrap the array in a code " +
            "block. Do not include any additional content in your response. Return an empty array if no reasonable " +
            "suggestions can be provided.",
        },
        {
          role: "user",
          content: body.data.message,
        },
      ],
    });
    const content = completion.choices?.[0]?.message?.content?.trim();
    const suggestions = suggestionsSchema.safeParse(
      content === undefined ? [] : JSON.parse(content),
    );
    return Response.json({
      suggestions: suggestions.success ? suggestions.data : [],
    });
  } catch (error) {
    console.error("Failed to get suggestions", error);
    return Response.json({ suggestions: [] });
  }
};
