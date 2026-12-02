# Pocket

Offline-first personal expense tracker for three interns learning Expo, React Native, TypeScript, Zustand and AsyncStorage. This is a shared foundation; the feature screens are intentionally unfinished.

## Start

1. Use a Node.js LTS version supported by Expo SDK 58.
2. Clone this repository, then run:

```sh
npm ci
npx expo start
```

Open the app on your phone using an SDK-compatible Expo Go installation, or a development build. Start Metro before checking generated route types.

```sh
npx expo-doctor
npx tsc --noEmit
npx expo lint
```

The three tabs should show six fictional sample records. Read [the foundation and ownership contract](docs/FOUNDATION.md) before creating your feature branch. Do not run the template reset script.

No backend, accounts, or cloud sync. Only use fictional practice data.
