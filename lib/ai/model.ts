// Server-only: resolves the language model from the AI_MODEL environment
// variable, so the provider can be changed without code changes.
import type { LanguageModel } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const DEFAULT_MODEL = "openai:gpt-4o";

// Every provider reads its key from AI_API_KEY. Add a provider with an entry.
const providers: Record<
  string,
  (modelID: string, apiKey?: string) => LanguageModel
> = {
  openai: (modelID, apiKey) => createOpenAI({ apiKey })(modelID),
  anthropic: (modelID, apiKey) => createAnthropic({ apiKey })(modelID),
  google: (modelID, apiKey) => createGoogleGenerativeAI({ apiKey })(modelID),
  // Any OpenAI-compatible API, such as Ollama, OpenRouter, Groq or Mistral.
  custom: (modelID, apiKey) => {
    const baseURL = process.env.AI_BASE_URL;
    if (!baseURL) throw new Error("AI_BASE_URL is required for custom:");
    return createOpenAICompatible({ name: "custom", baseURL, apiKey })(modelID);
  },
};

/** Returns the model set in AI_MODEL as "provider:model-id". */
const getModel = (): LanguageModel => {
  const value = process.env.AI_MODEL || DEFAULT_MODEL;
  const separatorIndex = value.indexOf(":");
  const provider = value.slice(0, separatorIndex);
  const modelID = value.slice(separatorIndex + 1);
  const createModel = providers[provider];
  if (separatorIndex === -1 || createModel === undefined || modelID === "") {
    throw new Error(
      `Invalid AI_MODEL "${value}": expected "provider:model-id" with a ` +
        `provider of ${Object.keys(providers).join(", ")}`,
    );
  }
  return createModel(modelID, process.env.AI_API_KEY || undefined);
};

export default getModel;
