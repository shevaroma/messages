This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Create `.env.local` with the following variables:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_DOMAIN=

# Server-only AI settings: never prefix them with NEXT_PUBLIC_, or they are sent to the browser.
# The model for reply suggestions, as "provider:model-id" (default: openai:gpt-4o).
AI_MODEL=
# The API key of the provider in AI_MODEL.
OPENAI_API_KEY=
```

### Reply suggestions

Suggestions use the [AI SDK](https://ai-sdk.dev), so the provider is set with `AI_MODEL` alone:

| Provider | `AI_MODEL` example | API key variable |
| --- | --- | --- |
| OpenAI | `openai:gpt-4o` | `OPENAI_API_KEY` |
| Anthropic | `anthropic:claude-haiku-5-5` | `ANTHROPIC_API_KEY` |
| Google | `google:<model-id>` | `GOOGLE_GENERATIVE_AI_API_KEY` |
| Any OpenAI-compatible API (Ollama, OpenRouter, Groq, …) | `custom:<model-id>` | `OPENAI_COMPATIBLE_API_KEY`, plus `OPENAI_COMPATIBLE_BASE_URL` |

For example, with a local Ollama: `AI_MODEL=custom:llama3.2` and `OPENAI_COMPATIBLE_BASE_URL=http://localhost:11434/v1`.
Other providers can be added in `lib/ai/model.ts`.

Then run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Security rules

Firestore and Storage security rules live in `firestore.rules` and `storage.rules`. Deploy them with the
[Firebase CLI](https://firebase.google.com/docs/cli):

```bash
firebase deploy --only firestore:rules,storage --project <project-id>
```

The Storage rules read chat membership from Firestore, so the first deploy asks to grant Storage access to Firestore.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
