import { Outlet } from 'react-router-dom';
import { Brand } from '@/features/auth/components/Brand';
import { useCurrentUser } from '@/features/auth/hooks/auth/useCurrentUser';
import { DashboardProfilePopover } from './DashboardProfilePopover';

export function DashboardLayout() {
  const currentUser = useCurrentUser();
  const email = currentUser.data?.email ?? '';

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Brand />
          <div aria-hidden="true" className="hidden h-5 border-l border-border sm:block" />
          <span className="hidden text-sm text-muted-foreground sm:inline">Рабочее пространство</span>
          <div className="ml-auto flex items-center gap-3">
            <DashboardProfilePopover email={email} />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
