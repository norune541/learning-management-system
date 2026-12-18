import { useState } from 'react';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

type LandingHeaderProps = {
  isAuthenticated: boolean;
};

const NAV_LINKS = [
  { href: '#features', label: 'Возможности' },
  { href: '#practice', label: 'Практика' },
  { href: '#workflow', label: 'Этапы' },
  { href: '#faq', label: 'Вопросы' },
] as const;

export function LandingHeader({ isAuthenticated }: LandingHeaderProps) {
  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  );

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', nextDark);
    }
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-card focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-foreground focus:ring-2 focus:ring-ring"
      >
        Перейти к содержанию
      </a>

      <header className="sticky top-3 z-30 mx-auto w-full max-w-6xl px-3 sm:px-6 lg:px-8">
        <nav
          className="flex h-14 w-full items-center justify-between gap-2 rounded-2xl border border-border/90 bg-card/90 px-3 shadow-xs backdrop-blur-md sm:h-16 sm:px-5"
          aria-label="Основная навигация"
        >
          <Link
            to="/"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-2.5"
            aria-label="Global Green Hub — на главную"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary text-xs font-bold tracking-tight text-primary-foreground sm:size-9 sm:text-sm">
              G
            </span>
            <span className="whitespace-nowrap text-sm font-bold tracking-[-0.02em] text-foreground sm:text-base">
              Global Green Hub
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
              aria-pressed={isDark}
              className="hidden size-10 place-items-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:grid"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            {isAuthenticated ? (
              <Button
                nativeButton={false}
                render={<Link to="/dashboard" />}
                className="h-10 rounded-xl px-3.5 text-xs font-semibold sm:h-11 sm:px-4 sm:text-sm"
              >
                Открыть кабинет
                <ArrowRight data-icon="inline-end" />
              </Button>
            ) : (
              <>
                <Button
                  nativeButton={false}
                  render={<Link to="/login" />}
                  variant="ghost"
                  className="h-10 rounded-xl px-2 text-xs font-medium text-foreground sm:h-11 sm:px-3 sm:text-sm"
                >
                  Войти
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link to="/signup" />}
                  className="h-10 rounded-xl px-3 text-xs font-semibold sm:h-11 sm:px-4 sm:text-sm"
                >
                  <span className="sm:hidden">Начать</span>
                  <span className="hidden sm:inline">Начать обучение</span>
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </>
            )}
          </div>
        </nav>
      </header>
    </>
  );
}
