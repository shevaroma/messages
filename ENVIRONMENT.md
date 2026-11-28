# Environment

Create `.env.local` in the project root:

```bash
# Firebase web app config, from the Firebase console project settings.
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_DOMAIN=

# Reply suggestions. Server-only (never prefix with NEXT_PUBLIC_).
AI_MODEL=openai:gpt-4o
AI_API_KEY=
# Only for custom: models.
AI_BASE_URL=
```