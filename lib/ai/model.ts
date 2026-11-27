// Server-only: resolves the language model from the AI_MODEL environment
// variable, so the provider can be changed without code changes.
import type { LanguageModel } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const DEFAULT_MODEL = "openai:gpt-4o";

// Each provider reads its API key from its standard environment variable:
// OPENAI_API_KEY, ANTHROPIC_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY.
// Add another provider by adding an entry here.
const providers: Record<string, (modelID: string) => LanguageModel> = {
  openai: (modelID) => openai(modelID),
  anthropic: (modelID) => anthropic(modelID),
  google: (modelID) => google(modelID),
  // Any OpenAI-compatible API, such as Ollama, OpenRouter, Groq or Mistral.
  custom: (modelID) => {
    const baseURL = process.env.OPENAI_COMPATIBLE_BASE_URL;
    if (baseURL === undefined) {
      throw new Error("OPENAI_COMPATIBLE_BASE_URL is required for custom:");
    }
    return createOpenAICompatible({
      name: "custom",
      baseURL,
      apiKey: process.env.OPENAI_COMPATIBLE_API_KEY,
    })(modelID);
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
  return createModel(modelID);
};

export default getModel;
