# FDE Journey — Android app

Local-first React Native + Expo app for the Forward Deployed Engineer roadmap.

## V1 included

- Dashboard
- Roadmap with phases, topic progress and search
- Daily plan based on the next incomplete roadmap items
- FDE projects with end-to-end delivery checklists
- Progress dashboard and skill areas
- Topic detail with Learn → Practice → Build → Mastered progression
- Settings with local daily target, progress backup/share, and reset
- Local persistence via AsyncStorage
- No backend, database, authentication, or network dependency for roadmap/progress data

## Stack

- Expo SDK 58
- React Native 0.85
- TypeScript
- Expo Router
- Zustand
- AsyncStorage

## Run locally

```bash
npm install
npx expo start
```

Then press `a` to open Android, or use Expo Go / a development build.

## Build Android

Use Expo Application Services (EAS) or a local Android build environment once the project is installed:

```bash
npx eas build -p android
```

## Data

`src/data/fde-roadmap.json` is the curriculum source used directly by the app. User progress is stored locally on the device.
