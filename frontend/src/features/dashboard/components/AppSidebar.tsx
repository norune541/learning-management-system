import { BookOpen, Check, Home, Sparkles, Star } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import type { UserRoleDto } from '@ktech/shared';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useSidebar } from '@/components/ui/sidebar-context';

type NavItem = {
  title: string;
  to: string;
  icon: typeof Home;
  matches: (pathname: string) => boolean;
};

const STUDENT_NAV_ITEMS: NavItem[] = [
  {
    title: 'Мой мир',
    to: '/dashboard',
    icon: Home,
    matches: (pathname) => pathname === '/dashboard',
  },
  {
    title: 'Мои уроки',
    to: '/dashboard/lessons',
    icon: BookOpen,
    matches: (pathname) =>
      pathname.startsWith('/dashboard/lessons') || pathname.startsWith('/dashboard/courses'),
  },
  {
    title: 'Мои задания',
    to: '/dashboard/assignments',
    icon: Check,
    matches: (pathname) => pathname.startsWith('/dashboard/assignments'),
  },
  {
    title: 'Мои тесты',
    to: '/dashboard/quizzes',
    icon: Star,
    matches: (pathname) => pathname.startsWith('/dashboard/quizzes'),
  },
  {
    title: 'ИИ-помощники',
    to: '/dashboard/assistants',
    icon: Sparkles,
    matches: (pathname) => pathname.startsWith('/dashboard/assistants'),
  },
];

const ROLE_LABELS: Record<UserRoleDto, string> = {
  STUDENT: 'Ученик',
  TEACHER: 'Учитель',
  PARENT: 'Родитель',
};

type AppSidebarProps = {
  userLabel: string;
  role?: UserRoleDto;
};

export function AppSidebar({ userLabel, role = 'STUDENT' }: AppSidebarProps) {
  const { pathname } = useLocation();
  const { isMobile, setOpenMobile } = useSidebar();
  const navItems = role === 'STUDENT' ? STUDENT_NAV_ITEMS : [STUDENT_NAV_ITEMS[0]];

  return (
    <Sidebar className="border-r border-sidebar-border bg-sidebar">
      <SidebarHeader className="gap-1.5 px-5 pt-5 pb-3">
        <Link
          to="/dashboard"
          onClick={() => {
            if (isMobile) setOpenMobile(false);
          }}
          className="flex w-fit items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label="Global Green Hub — Мой мир"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-base font-bold tracking-tight text-primary-foreground shadow-xs">
            G
          </span>
          <span className="text-xl font-bold tracking-[-0.02em] text-foreground">
            Global Green Hub
          </span>
        </Link>
        <p className="pt-1 text-xs font-medium text-muted-foreground">
          Лаборатория будущего
        </p>
      </SidebarHeader>

      <SidebarContent className="px-3 py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.matches(pathname);
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      isActive={active}
                      size="lg"
                      className="h-11 rounded-xl px-3.5 text-[15px] font-medium text-sidebar-foreground/85 data-active:bg-sidebar-accent data-active:font-semibold data-active:text-sidebar-accent-foreground"
                      render={
                        <Link
                          to={item.to}
                          onClick={() => {
                            if (isMobile) setOpenMobile(false);
                          }}
                        />
                      }
                    >
                      <Icon aria-hidden="true" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="rounded-2xl border border-border bg-muted/60 p-3.5 text-xs leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground">{ROLE_LABELS[role]}</p>
          {userLabel ? (
            <p className="mt-0.5 truncate text-muted-foreground">{userLabel}</p>
          ) : null}
          <p className="mt-1.5">
            Выбирай уроки, отправляй задания и проверяй знания вместе с ИИ-помощниками.
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
