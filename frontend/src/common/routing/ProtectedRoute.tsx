import { useEffect } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { ArrowLeft, LoaderCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { UnauthorizedError } from '@/common/api/authApi';
import { clearAccessToken, getAccessToken } from '@/common/api/tokenStorage';
import { useCurrentUser } from '@/features/auth/hooks/auth/useCurrentUser';

export function ProtectedRoute() {
  const navigate = useNavigate();
  const hasAccessToken = Boolean(getAccessToken());
  const currentUser = useCurrentUser(hasAccessToken);
  const isUnauthorized = currentUser.error instanceof UnauthorizedError;

  useEffect(() => {
    if (!isUnauthorized) return;
    clearAccessToken();
    navigate('/', { replace: true });
  }, [isUnauthorized, navigate]);

  if (!hasAccessToken) return <Navigate to="/" replace />;

  if (isUnauthorized) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-5 text-sm text-muted-foreground" role="status">
        Возвращаемся на главную…
      </main>
    );
  }

  if (currentUser.isPending) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-5 text-foreground">
        <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="size-4 animate-spin text-primary" />
          Проверяем аккаунт…
        </div>
      </main>
    );
  }

  if (currentUser.error) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-5 text-foreground">
        <Alert className="max-w-md" variant="destructive">
          <AlertTitle>Не удалось загрузить аккаунт</AlertTitle>
          <AlertDescription className="grid gap-4">
            <span>{currentUser.error.message}</span>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void currentUser.refetch()} size="sm">Попробовать ещё раз</Button>
              <Button nativeButton={false} render={<a href="/" />} size="sm" variant="outline">На главную <ArrowLeft /></Button>
            </div>
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  return <Outlet />;
}
