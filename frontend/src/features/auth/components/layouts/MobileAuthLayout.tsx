import { Link } from 'react-router-dom';
import { Brand } from '../Brand';
import type { AuthLayoutProps } from '../AuthLayoutProps';

export function MobileAuthLayout({
  title,
  description,
  activeRoute,
  children,
}: AuthLayoutProps) {
  const isLogin = activeRoute === 'login';

  return (
    <main className="relative flex min-h-svh flex-col overflow-x-clip bg-primary text-foreground">
      <section
        className="relative isolate px-5 pb-10 pt-[max(.75rem,env(safe-area-inset-top))] text-primary-foreground"
        aria-label={isLogin ? 'Вход в Global Green Hub' : 'Создание аккаунта Global Green Hub'}
      >
        <div className="flex items-center justify-between gap-2">
          <Brand compact />
        </div>
        <div className="mx-auto max-w-[27rem] pt-5 text-center">
          <h1 className="text-[1.8rem] font-semibold leading-tight tracking-[-0.04em]">
            {title}
          </h1>
        </div>
      </section>

      <section
        className="relative z-20 flex flex-1 flex-col rounded-t-[1.5rem] border border-border/70 bg-card px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-7"
        aria-label={isLogin ? 'Вход' : 'Регистрация'}
      >
        <div className="mx-auto flex w-full max-w-[27rem] flex-1 flex-col gap-4">
          <p className="text-center text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
          {children}
          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
            <Link
              className="inline-flex min-h-11 items-center px-1 font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              to={isLogin ? '/signup' : '/login'}
            >
              {isLogin ? 'Зарегистрироваться' : 'Войти'}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
