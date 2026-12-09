import { ArrowRight, Layers3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getAccessToken } from '@/common/api/tokenStorage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brand } from '@/features/auth/components/Brand';

const stackItems = [
  {
    title: 'Backend (NestJS + Prisma)',
    description: 'Модульный монолит с валидацией env, JWT-авторизацией, health-check и Swagger/OpenAPI.',
  },
  {
    title: 'Frontend (React + Vite)',
    description: 'Feature-based структура, Tailwind CSS, Base UI, React Query, React Hook Form и Zod.',
  },
  {
    title: 'Shared + Anthropic',
    description: 'Общие схемы Zod, автогенерация типов OpenAPI и готовый NestJS-модуль Claude.',
  },
] as const;

export function HomePage() {
  const isAuthenticated = Boolean(getAccessToken());

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b border-border bg-background/95 backdrop-blur">
        <nav
          className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
          aria-label="Основная навигация"
        >
          <Brand />
          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <Button nativeButton={false} render={<Link to="/dashboard" />} size="lg">
                Открыть рабочую область
                <ArrowRight data-icon="inline-end" />
              </Button>
            ) : (
              <>
                <Button nativeButton={false} render={<Link to="/login" />} size="lg" variant="ghost">
                  Войти
                </Button>
                <Button nativeButton={false} render={<Link to="/signup" />} size="lg">
                  Регистрация
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section className="max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Layers3 className="size-3.5 text-primary" aria-hidden="true" />
            kTech Monorepo Boilerplate
          </span>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
            Чистая стартовая основа для fullstack-приложений
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            Монорепозиторий на Bun Workspaces: NestJS API, React SPA, общие контракты в{' '}
            <code className="rounded bg-muted px-1.5 py-0.5 text-sm text-foreground">@ktech/shared</code>,
            PostgreSQL с Prisma 7 и модуль интеграции с Anthropic.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button nativeButton={false} render={<Link to={isAuthenticated ? '/dashboard' : '/signup'} />} size="lg">
              {isAuthenticated ? 'Перейти в workspace' : 'Создать аккаунт'}
              <ArrowRight data-icon="inline-end" />
            </Button>
            {!isAuthenticated && (
              <Button nativeButton={false} render={<Link to="/login" />} size="lg" variant="outline">
                Уже есть аккаунт
              </Button>
            )}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3" aria-label="Состав шаблона">
          {stackItems.map((item) => (
            <Card key={item.title} className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-base">{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}
