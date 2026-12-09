# kTech — Agent Instructions

## Project snapshot

- Bun workspace monorepo with `backend`, `frontend`, and `shared` packages (`@ktech/backend`, `@ktech/frontend`, `@ktech/shared`). Use Bun and the scripts in the root/package manifests.
- Backend: NestJS 12 modular monolith, PostgreSQL, Prisma 7 (schema at `backend/src/prisma/schema.prisma`, config at `backend/prisma7.config.ts`). Prisma Client is generated under `backend/src/generated/prisma`.
- Frontend: React 19, Vite 8, React Router 7, Tailwind CSS 4, Base UI and shadcn tooling, TanStack Query, React Hook Form, Zod.
- Shared package exports Zod 4 request validation schemas and generated OpenAPI types (`shared/src/types/api.d.ts`). Build it with `bun run shared:build`.
- Included starter modules:
  - `health`: database-backed health check (`GET /api/health`) via `@nestjs/terminus`.
  - `user` + `auth`: user persistence (`UserDao`) and JWT registration/login/current-user endpoints (`/api/auth/*`).
  - `claude`: lazy-initialized Anthropic SDK provider (`ClaudeClientProvider`) and message adapter (`ClaudeMessageAdapter`). Missing `ANTHROPIC_API_KEY` never blocks app startup; calling `ClaudeClientProvider.client` without a key throws `ServiceUnavailableException`. Never trigger live Anthropic requests during bootstrap.

## Skills

- Skills live under `.agents/skills/{backend,frontend}`. Read only the relevant skill(s) before work when needed; skills do not override repository conventions.

## Before changing code

1. Read this file and inspect the target module/feature, callers, tests, and config.
2. Check `git status` and preserve unrelated user changes. Make the smallest focused change.
3. Consult official framework documentation when an API is uncertain.

## General

- TypeScript is the default. Preserve strict typing; do not introduce `any`, `@ts-ignore`, `@ts-nocheck`, or lint suppressions to hide errors.
- Avoid unnecessary dependencies, abstractions, or unrelated rewrites.
- Handle errors explicitly and keep business logic out of transport and generic UI layers.
- Never print, commit, or expose secrets. Do not weaken auth, validation, or CORS.

## Backend and data

- Keep the backend a modular monolith organized by feature under `backend/src/modules/`.
- Follow the established `auth` vertical slice: shared Zod schema (`shared/src/schemas`) + Swagger DTO -> controller -> use case -> DAO/repository -> module wiring.
- Controllers own HTTP mapping, status codes, and response shaping; keep Prisma queries inside DAOs/repositories and workflows inside use cases.
- Controllers validate request bodies with `StandardSchemaValidationPipe` using Zod schemas from `@ktech/shared`.
- Before database work, inspect `backend/src/prisma/schema.prisma`, `backend/prisma7.config.ts`, and `PrismaService`. Do not edit generated Prisma files manually.
- Add focused Vitest unit tests (`**/*-unit.spec.ts`) for critical use cases and edge cases.

## Frontend

- Use feature-based organization under `frontend/src/features/`; shared API clients, routing guards, and responsive hooks belong in `frontend/src/common/`.
- Reuse `publicApi`, `protectedApi`, `tokenStorage`, `common/hooks/responsive` hooks, and `components/ui` primitives.
- Use semantic theme tokens from `frontend/src/index.css` (`bg-background`, `text-foreground`, `bg-primary`, `border-border`, etc.). Do not hardcode color values.
- Build forms with `react-hook-form`, `zodResolver`, and schemas from `@ktech/shared` with `noValidate` on `<form>`.

## API contract generation

- Backend DTOs, validation schemas, and Nest Swagger metadata are the single source of truth for HTTP contracts.
- Never hand-edit `shared/src/types/api.d.ts`.
- Whenever backend endpoints or Swagger DTOs change, start the backend (so `http://localhost:3000/api-json` is available) and run sequentially:
  1. `bun run api:generate`
  2. `bun run shared:build`

## Verification

- Root scripts: `shared:build`, `api:generate`, `backend:lint`, `backend:test`, `backend:build`, `frontend:lint`, `frontend:test`, `frontend:build`.
- Always report only commands actually executed and their real results.
