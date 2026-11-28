# Messages

A minimalistic messaging app on Firestore, built as a university side project.

## Running

Set up `.env.local` as described in [ENVIRONMENT.md](ENVIRONMENT.md), then:

```bash
npm install
npm run dev
```

Deploy the security rules with the [Firebase CLI](https://firebase.google.com/docs/cli):

```bash
firebase deploy --only firestore:rules,storage --project <project-id>
```
