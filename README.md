# kTech

Универсальный fullstack monorepo boilerplate на **Bun Workspaces**, **NestJS 12**, **PostgreSQL + Prisma 7**, **React 19 + Vite 8**, **shared OpenAPI-контрактах** и готовой основой для интеграции с **Anthropic Claude SDK**.

## Назначение проекта

Репозиторий служит чистой, расширяемой стартовой точкой для разработки веб-приложений без привязки к конкретной бизнес-логике. В шаблон включены только базовая инфраструктура, аутентификация (starter-модуль), health-check и готовый NestJS-модуль для подключения Anthropic SDK.

## Архитектура монорепозитория

Проект организован как Bun workspace с тремя пакетами:

- **`backend/` (`@ktech/backend`)** — модульный монолит на NestJS 12: конфигурация окружения (Zod), Prisma 7 + PostgreSQL, Helmet, CORS, Throttler, Swagger/OpenAPI, `health`, `user`, `auth` (JWT + Passport + bcrypt), `claude` (Anthropic SDK).
- **`frontend/` (`@ktech/frontend`)** — SPA на React 19 + Vite 8 с feature-based структурой, Tailwind CSS 4, Base UI + shadcn-примитивами, TanStack Query, React Hook Form + Zod и типизированным клиентом `openapi-fetch`.
- **`shared/` (`@ktech/shared`)** — единый источник общих Zod-схем валидации и сгенерированных из OpenAPI TypeScript-типов (`shared/src/types/api.d.ts`).

Backend является единственным источником истины для HTTP-контрактов: на основе Swagger-метаданных генерируются типы `shared/src/types/api.d.ts`, которые после сборки `@ktech/shared` используются во `frontend`.

## Технологический стек

- **Runtime & Package Manager:** Bun Workspaces
- **Backend:** NestJS 12, TypeScript, Express, Prisma 7 (`@prisma/adapter-pg`), PostgreSQL 16, Passport JWT, bcrypt, Helmet, `@nestjs/throttler`, `@nestjs/terminus`, `@nestjs/swagger`, `@anthropic-ai/sdk`
- **Frontend:** React 19, TypeScript, Vite 8, React Router 7, Tailwind CSS 4, Base UI, Lucide React, TanStack Query 5, React Hook Form, Zod, `openapi-fetch`
- **Shared & Contracts:** Zod 4, `openapi-typescript`
- **Testing & Quality:** Vitest, Testing Library, ESLint, Prettier
- **Containers:** Docker, Docker Compose, Nginx

## Структура директорий

```text
.
├── backend/
│   ├── prisma7.config.ts
│   ├── vitest.config.ts
│   ├── .env.example
│   ├── Dockerfile
│   └── src/
│       ├── app.module.ts
│       ├── main.ts
│       ├── common/types/
│       ├── config/env.ts
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   ├── prisma.module.ts
│       │   ├── prisma.service.ts
│       │   └── seed.ts
│       └── modules/
│           ├── auth/          # Starter JWT-аутентификация
│           ├── claude/        # Интеграция с Anthropic SDK
│           ├── health/        # GET /api/health (Terminus + Prisma)
│           └── user/          # Starter DAO для модели User
├── frontend/
│   ├── vite.config.ts
│   ├── components.json
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── nginx-main.conf
│   └── src/
│       ├── App.tsx
│       ├── main.tsx
│       ├── index.css
│       ├── common/
│       │   ├── api/           # apiBaseUrl, tokenStorage, publicApi, protectedApi, authApi
│       │   ├── hooks/         # responsive hooks (useMediaQuery, useMobile, useDesktop)
│       │   └── routing/       # ProtectedRoute
│       ├── components/ui/     # UI-примитивы (Base UI + Tailwind)
│       ├── lib/utils.ts
│       └── features/
│           ├── home/          # Нейтральная стартовая страница (/)
│           ├── auth/          # LoginPage, SignupPage, AuthLayout, auth hooks
│           └── dashboard/     # Защищённый shell (/dashboard)
├── shared/
│   ├── copy-generated-types.ts
│   └── src/
│       ├── index.ts
│       ├── schemas/authSchema.ts
│       └── types/api.d.ts     # Автогенерируемый файл (не редактировать вручную)
├── compose.yaml
├── .env.docker.example
├── package.json
└── tsconfig.json
```

## Требования для запуска

- **Bun** `>= 1.4.2`
- **PostgreSQL 16** (локально или через Docker)
- **Docker + Docker Compose** (опционально, для контейнеров или локальной БД)

## Установка зависимостей и сборка `shared`

Из корня репозитория:

```bash
bun install
bun run shared:build
```

> Сборка `@ktech/shared` обязательна перед запуском или сборкой `backend` и `frontend`, так как оба приложения импортируют скомпилированные артефакты из `shared/dist`.

## Настройка окружения

### Локальная разработка

1. Backend:

```bash
cp backend/.env.example backend/.env
```

Задайте в `backend/.env`:
- `DATABASE_URL` — строка подключения к PostgreSQL;
- `JWT_SECRET` — случайная строка длиной не менее 32 символов;
- `FRONTEND_URL` — origin фронтенда для CORS (по умолчанию `http://localhost:5173`);
- `ANTHROPIC_API_KEY` — опционально (без ключа приложение запускается нормально);
- `CLAUDE_MODEL` — модель Anthropic (по умолчанию `claude-3-5-haiku-latest`).

2. Frontend:

```bash
cp frontend/.env.example frontend/.env.local
```

По умолчанию `VITE_API_URL=http://localhost:3000/api`.

## Запуск инфраструктуры и миграции Prisma

### Запуск PostgreSQL в Docker (если нет локального PostgreSQL)

```bash
docker run --name ktech-postgres \
  -e POSTGRES_DB=ktech \
  -e POSTGRES_USER=ktech \
  -e POSTGRES_PASSWORD=replace-with-local-password \
  -p 5432:5432 \
  -d postgres:16.15-alpine3.23
```

### Генерация Prisma Client и применение миграций

Из директории `backend/`:

```bash
cd backend
bunx prisma generate --config prisma7.config.ts
bunx prisma migrate deploy --config prisma7.config.ts
```

Для создания новой миграции в процессе разработки:

```bash
bunx prisma migrate dev --name your_migration_name --config prisma7.config.ts
```

Опциональный запуск seed-скрипта:

```bash
bun run seed:dev
```

## Запуск backend и frontend

В отдельных терминалах из корня репозитория:

```bash
bun run backend:dev
```

```bash
bun run frontend:dev
```

После запуска:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api`
- Health check: `http://localhost:3000/api/health`
- Swagger UI: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/api-json`

## Запуск через Docker Compose

1. Создайте файл переменных окружения:

```bash
cp .env.docker.example .env.docker
```

Укажите надёжные значения `POSTGRES_PASSWORD` и `JWT_SECRET` (минимум 32 символа).

2. Запустите стек:

```bash
docker compose --env-file .env.docker up --build
```

Compose поднимет PostgreSQL, дождётся healthcheck, применит миграции (`migrate`), затем запустит `backend` и `frontend` (Nginx на `http://localhost` по умолчанию, проксирующий `/api/` и `/docs` на backend).

3. Остановка:

```bash
docker compose --env-file .env.docker down
```

## Генерация OpenAPI-типов

Файл `shared/src/types/api.d.ts` **нельзя редактировать вручную**. После добавления или изменения контроллеров/DTO в `backend`:

1. Запустите backend (`bun run backend:dev`), чтобы схема была доступна по адресу `http://localhost:3000/api-json`.
2. Последовательно выполните из корня репозитория:

```bash
bun run api:generate
bun run shared:build
```

## Использование интеграции Anthropic

Модуль `ClaudeModule` (`backend/src/modules/claude`) уже подключён в `AppModule` и экспортирует `ClaudeClientProvider` и `ClaudeMessageAdapter`:

- `ANTHROPIC_API_KEY` читается из `env` и не требуется при старте сервера.
- Клиент Anthropic инициализируется лениво при первом обращении к `ClaudeClientProvider.client`.
- Если `ANTHROPIC_API_KEY` не задан, вызов AI-метода выбрасывает `ServiceUnavailableException('ANTHROPIC_API_KEY is not configured')`.
- Используемая модель задаётся через `CLAUDE_MODEL` (по умолчанию `claude-3-5-haiku-latest`).

Пример подключения в своём модуле:

```ts
@Module({
  imports: [ClaudeModule],
  providers: [MyAiUseCase],
})
export class MyFeatureModule {}
```

```ts
@Injectable()
export class MyAiUseCase {
  constructor(private readonly claude: ClaudeMessageAdapter) {}

  execute(prompt: string) {
    return this.claude.sendMessage(prompt);
  }
}
```

## Запуск тестов

```bash
bun run backend:test
bun run frontend:test
```

## Основные команды разработки

| Команда | Назначение |
| --- | --- |
| `bun run shared:build` | Сборка `@ktech/shared` (Zod-схемы и OpenAPI-типы) |
| `bun run api:generate` | Генерация `shared/src/types/api.d.ts` из `http://localhost:3000/api-json` |
| `bun run backend:dev` | Запуск NestJS в watch-режиме |
| `bun run backend:build` | Сборка backend (`nest build`) |
| `bun run backend:lint` | Проверка ESLint для backend |
| `bun run backend:test` | Unit-тесты backend (Vitest) |
| `bun run frontend:dev` | Запуск Vite dev-сервера |
| `bun run frontend:build` | Проверка TypeScript и сборка frontend |
| `bun run frontend:lint` | Проверка ESLint для frontend |
| `bun run frontend:test` | Тесты frontend (Vitest + Testing Library) |

## Как добавить новый backend-модуль

1. **Общие схемы валидации (если нужен JSON body):** добавьте Zod-схему и DTO-тип в `shared/src/schemas/<feature>Schema.ts`, экспортируйте из `shared/src/index.ts` и выполните `bun run shared:build`.
2. **Prisma-модель (если нужна БД):** обновите `backend/src/prisma/schema.prisma`, создайте миграцию (`prisma migrate dev`) и сгенерируйте клиент (`prisma generate`).
3. **Слой данных:** создайте `backend/src/modules/<feature>/<feature>.dao.ts` (или repository) с инъекцией `PrismaService`.
4. **Бизнес-логика:** создайте use cases в `backend/src/modules/<feature>/use-cases/`, зависящие от DAO и при необходимости от `ClaudeMessageAdapter`.
5. **HTTP-слой и Swagger:** опишите Swagger DTO в `dto/`, создайте `<feature>.controller.ts` (используя `@Body({ schema })` со схемой из `@ktech/shared`, `@ApiTags`, `@UseGuards(JwtAuthGuard)` при необходимости).
6. **Модуль и регистрация:** создайте `<feature>.module.ts`, импортируйте нужные модули (`UserModule`, `ClaudeModule` и т.д.) и зарегистрируйте его в `backend/src/app.module.ts`.
7. **Тесты и контракты:** добавьте unit-тесты в `tests/*-unit.spec.ts`, затем обновите `api.d.ts` через `bun run api:generate && bun run shared:build`.

## Как добавить новую frontend-feature

1. Создайте директорию `frontend/src/features/<feature>/` со структурой под задачу: `api/`, `hooks/`, `components/`, `pages/`.
2. Для HTTP-запросов используйте `publicApi` или `protectedApi` из `@/common/api` — типы эндпоинтов автоматически подтянутся из `@ktech/shared` (`paths`).
3. Оборачивайте запросы и мутации в хуки TanStack Query в `hooks/`.
4. Для форм используйте `react-hook-form` с `zodResolver` и схемами из `@ktech/shared` (с атрибутом `noValidate` на `<form>`).
5. Для стилизации используйте UI-примитивы из `@/components/ui/*` и семантические токены темы из `frontend/src/index.css`.
6. Зарегистрируйте маршрут в `frontend/src/App.tsx` (внутри `<ProtectedRoute />`, если страница требует авторизации).
