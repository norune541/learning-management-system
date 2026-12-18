import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '../Brand';
import type { AuthLayoutProps } from '../AuthLayoutProps';

type AuthWaveShellProps = AuthLayoutProps & {
  isMobile?: boolean;
};

export function AuthWaveShell({
  title,
  description,
  activeRoute,
  children,
  isMobile = false,
}: AuthWaveShellProps) {
  const isLogin = activeRoute === 'login';
  const uid = useId().replace(/:/g, '');
  const gradientId = `auth-wave-grad-${uid}`;
  const dotsId = `auth-wave-dots-${uid}`;

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-background text-foreground">
      {/* Sweeping diagonal gradient wave in the lower half, inspired by LOGIN.avif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[54vh] min-h-[22rem] sm:h-[58vh]"
      >
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="size-full"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--hero-start)" />
              <stop offset="55%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="color-mix(in oklab, var(--primary) 62%, white)" />
            </linearGradient>
            <pattern
              id={dotsId}
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="4" cy="4" r="1.5" fill="white" fillOpacity="0.16" />
            </pattern>
          </defs>
          <path
            d="M0 135 C 240 255, 540 245, 800 135 C 1050 25, 1265 15, 1440 115 L 1440 520 L 0 520 Z"
            fill={`url(#${gradientId})`}
          />
          <path
            d="M0 135 C 240 255, 540 245, 800 135 C 1050 25, 1265 15, 1440 115 L 1440 520 L 0 520 Z"
            fill={`url(#${dotsId})`}
          />
        </svg>
      </div>

      {/* Top header */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6">
        <Brand />

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            {isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
          </span>
          <Link
            to={isLogin ? '/signup' : '/login'}
            className="inline-flex min-h-10 items-center rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 sm:text-sm"
          >
            {isLogin ? 'Регистрация' : 'Войти'}
          </Link>
        </div>
      </header>

      {/* Centered elevated card over the wave */}
      <section
        aria-label={
          isMobile
            ? isLogin
              ? 'Вход в Global Green Hub'
              : 'Создание аккаунта Global Green Hub'
            : isLogin
              ? 'Вход'
              : 'Регистрация'
        }
        className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center justify-center px-4 pt-2 pb-10 sm:px-6 sm:pb-14"
      >
        <div className="hero-stagger w-full max-w-[27.5rem] rounded-2xl border border-border/80 bg-card p-6 shadow-2xl sm:rounded-3xl sm:p-9">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-[1.85rem]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          <div className="mt-6">{children}</div>
        </div>

        <aside
          aria-label="Информация о платформе"
          className="mt-6 max-w-md text-center sm:mt-7"
        >
          <p className="text-[11px] font-semibold tracking-[0.14em] text-primary-foreground/95 uppercase drop-shadow-xs sm:text-xs">
            Учимся создавать проекты будущего вместе.
          </p>
        </aside>
      </section>
    </main>
  );
}
