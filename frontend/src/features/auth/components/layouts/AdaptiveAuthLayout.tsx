import { Layers3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Brand } from '../Brand';
import type { AuthLayoutProps } from '../AuthLayoutProps';

type AdaptiveAuthLayoutProps = AuthLayoutProps & {
  isSinglePane: boolean;
  isCompactHeight: boolean;
};

export function AdaptiveAuthLayout({
  title,
  description,
  activeRoute,
  children,
  isSinglePane,
  isCompactHeight,
}: AdaptiveAuthLayoutProps) {
  const isLogin = activeRoute === 'login';

  if (!isSinglePane) {
    return (
      <main className="grid min-h-svh overflow-x-clip bg-background text-foreground min-[840px]:grid-cols-[minmax(19rem,.88fr)_minmax(35rem,1.12fr)]">
        <aside
          className="relative isolate grid min-h-[36rem] grid-rows-[auto_1fr_auto] overflow-hidden bg-primary px-8 py-8 text-primary-foreground xl:px-14 xl:py-10"
          aria-label="Информация о платформе"
        >
          <div className="relative z-10 flex items-center justify-between gap-3">
            <Brand compact />
            <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3 text-xs font-medium text-primary-foreground">
              <Layers3 aria-hidden="true" className="text-accent" size={15} />
              Monorepo Boilerplate
            </span>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[34rem] flex-col justify-center py-12">
            <h2 className="max-w-[14ch] text-4xl font-medium leading-[1.08] tracking-[-0.04em] xl:text-5xl">
              Единая основа для веб-приложений.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-primary-foreground/80">
              NestJS, PostgreSQL и Prisma, React, общие схемы Zod, типизированный OpenAPI-клиент и готовый модуль Anthropic.
            </p>
          </div>

          <p className="relative z-10 text-sm text-primary-foreground/75">
            Global Green Hub · Лаборатория будущего
          </p>
        </aside>

        <section
          className="flex min-h-svh flex-col px-7 py-7 sm:px-12 sm:py-9 xl:px-20"
          aria-label={isLogin ? 'Вход' : 'Регистрация'}
        >
          <header className="flex items-center justify-between gap-4">
            <Brand />
            <p className="text-sm text-muted-foreground">
              {isLogin ? 'Нет аккаунта?' : 'Уже зарегистрированы?'}{' '}
              <Link
                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                to={isLogin ? '/signup' : '/login'}
              >
                {isLogin ? 'Создать' : 'Войти'}
              </Link>
            </p>
          </header>

          <div className="mx-auto my-auto flex w-full max-w-[31rem] flex-col py-12">
            <h1 className="text-4xl font-medium leading-tight tracking-[-0.04em] xl:text-[2.75rem]">
              {title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
            <div className="mt-8">{children}</div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-svh flex-col overflow-x-clip bg-background text-foreground">
      <section className="flex min-h-svh min-w-0 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-7">
        <Brand />
        <div
          className={`mx-auto my-auto flex w-full max-w-[27rem] flex-col ${
            isCompactHeight ? 'gap-4 py-4' : 'gap-5 py-8'
          }`}
        >
          <header>
            <h1 className="text-[1.75rem] font-medium leading-tight tracking-[-0.035em] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          </header>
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
