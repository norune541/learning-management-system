import { Outlet, useLocation } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useCurrentUser } from '@/features/auth/hooks/auth/useCurrentUser';
import { AppSidebar } from './AppSidebar';
import { DashboardProfilePopover } from './DashboardProfilePopover';

function getPageHeader(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith('/dashboard/lessons') || pathname.startsWith('/dashboard/courses')) {
    return {
      title: 'Мои уроки',
      subtitle: 'Изучай материалы курса и переходи к заданиям',
    };
  }
  if (pathname.startsWith('/dashboard/assignments')) {
    return {
      title: 'Мои задания',
      subtitle: 'Отправляй решения, следи за проверкой и комментариями учителя',
    };
  }
  if (pathname.startsWith('/dashboard/quizzes')) {
    return {
      title: 'Мои тесты',
      subtitle: 'Мини-тесты после сдачи работ и рекомендации для повторения',
    };
  }
  if (pathname.startsWith('/dashboard/assistants')) {
    return {
      title: 'ИИ-помощники',
      subtitle: 'Диана и Иксик помогут разобраться с темой шаг за шагом',
    };
  }
  return {
    title: 'Привет, юный исследователь!',
    subtitle: 'Твоё учебное пространство Global Green Hub',
  };
}

export function DashboardLayout() {
  const { pathname } = useLocation();
  const currentUser = useCurrentUser();
  const email = currentUser.data?.email ?? '';
  const login = currentUser.data?.login ?? '';
  const role = currentUser.data?.role;
  const profileIdentifier = email || login;
  const header = getPageHeader(pathname);

  const roleBadgeLabel =
    role === 'TEACHER' ? 'Учитель' : role === 'PARENT' ? 'Родитель' : 'Ученик';

  return (
    <SidebarProvider>
      <AppSidebar userLabel={profileIdentifier} role={role} />
      <SidebarInset className="min-w-0 bg-background text-foreground">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/95 backdrop-blur">
          <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger className="size-10 shrink-0 rounded-xl md:hidden" />
              <div className="min-w-0">
                <p className="truncate text-base font-semibold tracking-[-0.01em] text-foreground sm:text-lg">
                  {header.title}
                </p>
                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                  {header.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <Badge
                variant="secondary"
                className="hidden h-8 rounded-xl px-3 text-xs font-semibold sm:inline-flex"
              >
                {roleBadgeLabel}
              </Badge>
              <DashboardProfilePopover email={profileIdentifier} />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
