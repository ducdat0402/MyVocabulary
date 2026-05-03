# MV - My Vocabulary

Mobile vocabulary app (English -> Vietnamese) built on React Native + Expo. MV is **not** an Anki clone - its core is a **Layered Cognitive Learning Engine** that combines 11 memory psychology techniques (active recall, elaborative encoding, dual coding, mnemonic, production effect, contextual learning, interleaving, Feynman, emotional anchoring, chunking, comprehensible input).

## Stack

| Layer | Tech |
| - | - |
| Mobile | React Native + Expo (SDK 54), TypeScript strict |
| Navigation | Expo Router (file-based) |
| State | Zustand (UI) + TanStack Query (server) + MMKV (KV cache) |
| Local DB | `expo-sqlite` + Drizzle ORM, offline-first |
| Cloud | Supabase (anonymous auth, Postgres, Storage, Edge Functions) |
| AI | Google Gemini via Supabase Edge Function proxy |
| UI | NativeWind + Reanimated 3 + Skia |

## Roadmap

All eight phases are shipped in this build:

- [x] Phase 0 - Foundation: Expo + TS, Expo Router, NativeWind, design tokens, ESLint/Prettier, project structure.
- [x] Phase 1 - Core CRUD + Decks (offline-only): Drizzle SQLite schema, repositories, Decks/Words screens.
- [x] Phase 2 - Auth + Cloud Sync: Supabase anonymous auth, RLS migrations, 2-way last-write-wins sync.
- [x] Phase 3 - Cognitive Encoding Flow: dictionary/Pexels/Datamuse APIs, voice recording, mnemonic AI, personal-story input.
- [x] Phase 4 - Quiz Engine: 7 interleaved quiz modes (typing, listening, image, cloze x2, Feynman, speak).
- [x] Phase 5 - SRS Scheduler: SM-2 with unit tests, due-today widget on Home.
- [x] Phase 6 - AI Features: Supabase Edge Functions for mnemonic, Feynman grading, comprehensible-input stories.
- [x] Phase 7 - Stats + Streak + Notifications: Skia retention chart, weak-words radar, streak, daily push tied to forgetting curve.
- [x] Phase 8 - Polish: 3-step onboarding, dark mode, haptics, accessibility labels, store-ready icons/splash/metadata.

## Folder layout

```
app/                       Expo Router screens
  (auth)/                  auth flows (post-Phase 2)
  (tabs)/                  bottom-tab screens
  deck/[id].tsx            deck detail
  word/[id].tsx            word detail / encoding flow
  study/                   quiz, feynman, story screens
src/
  domain/                  pure logic - SRS, quiz engine, cognitive rules
  data/
    db/                    Drizzle schema + migrations
    repositories/          deck/word/review repos
    sync/                  sync queue + conflict resolution
    api/                   dictionary, datamuse, pexels clients
  services/                ai (gemini), audio, tts, notifications
  ui/
    components/            primitives (Text, Button, Card, Screen, Input)
    theme/                 design tokens + useTheme()
  state/                   Zustand stores
  utils/                   id, time, logger, result, polyfills
supabase/
  migrations/              applied via Supabase MCP
  functions/               edge functions (gemini-proxy, mnemonic-suggest, feynman-grade, story-generate)
```

## Scripts

```bash
npm run start          # expo start (dev menu)
npm run android        # launch Android dev build
npm run ios            # launch iOS dev build (macOS only)
npm run web            # web preview
npm run lint           # eslint
npm run format         # prettier write
npm run typecheck      # tsc --noEmit
npm test               # jest
npm run db:generate    # drizzle-kit generate (after schema edits)
```

## Environment

Create a `.env.local` (see `.env.example`) with:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_PEXELS_API_KEY=...
```

Server-side keys (Gemini, etc.) live only inside Supabase Edge Functions, never in the app bundle.
