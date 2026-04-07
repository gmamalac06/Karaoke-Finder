# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### KaraokeFinder (`artifacts/karaoke`)
- **Type**: Expo mobile app (React Native)
- **Purpose**: Karaoke song search and browsing app with 30,251 songs from Megavision dataset
- **Features**: Instant search, A-Z browse, favorites, type filters (MIDI/MP3/MTV/Video/Movie), recent search history, dark/light mode
- **Data**: Bundled offline JSON at `assets/songs.json` — no backend needed
- **Context providers**: FavoritesContext, SearchHistoryContext, SettingsContext (all AsyncStorage-backed)
- **Screens**: Search (tab 1), Browse A-Z (tab 2), Favorites (tab 3), Settings (tab 4)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
