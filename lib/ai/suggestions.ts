// Server-only: generates suggested replies with whichever model AI_MODEL sets.
import { generateText, LanguageModel, Output } from "ai";
import { z } from "zod";
import getModel from "@/lib/ai/model";

const MAX_SUGGESTIONS = 2;
// Two very short replies need few tokens; this caps the cost of a request.
const MAX_OUTPUT_TOKENS = 200;
const TIMEOUT_MS = 15000;

const suggestionsSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe("One or two very short suggested replies, or none"),
});

/**
 * Suggests short replies to a message. The model defaults to the one set in
 * AI_MODEL and can be passed in, for example a mock in tests. The request is
 * cancelled after a timeout or when abortSignal is aborted.
 */
const generateSuggestions = async (
  message: string,
  abortSignal?: AbortSignal,
  model: LanguageModel = getModel(),
): Promise<string[]> => {
  const { output } = await generateText({
    model,
    system:
      "Your job is to write suggested replies for a messaging app. You will receive a message and should " +
      "suggest one or two very short responses. Return no suggestions if no reasonable suggestions can be " +
      "provided.",
    prompt: message,
    output: Output.object({ schema: suggestionsSchema }),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    timeout: TIMEOUT_MS,
    abortSignal,
  });
  return output.suggestions
    .map((suggestion) => suggestion.trim())
    .filter((suggestion) => suggestion !== "")
    .slice(0, MAX_SUGGESTIONS);
};

export default generateSuggestions;
