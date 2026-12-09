import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrentUser } from '@/features/auth/hooks/auth/useCurrentUser';

export function DashboardPage() {
  const currentUser = useCurrentUser();

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
          Рабочее пространство
        </h1>
        <p className="text-sm text-muted-foreground">
          Вы авторизованы как {currentUser.data?.email ?? 'пользователь'}.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Следующий шаг</CardTitle>
            <CardDescription>
              Добавьте модули на backend в{' '}
              <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">
                backend/src/modules
              </code>{' '}
              и feature-папки на frontend в{' '}
              <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">
                frontend/src/features
              </code>
              .
            </CardDescription>
          </CardHeader>
          <CardContent />
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Контракты API</CardTitle>
            <CardDescription>
              После изменения контроллеров и DTO выполните{' '}
              <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">
                bun run api:generate
              </code>{' '}
              и{' '}
              <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">
                bun run shared:build
              </code>
              .
            </CardDescription>
          </CardHeader>
          <CardContent />
        </Card>
      </div>
    </section>
  );
}
