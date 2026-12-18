import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { RobotIllustration } from '@/features/student/components/HeroBanner';
import { FAQ_ITEMS } from '../data/landingContent';
import { useInViewReveal } from '../hooks/useScrollMotion';

type FaqAndFooterProps = {
  isAuthenticated: boolean;
  onOpenDemo: () => void;
};

export function FaqAndFooter({ isAuthenticated, onOpenDemo }: FaqAndFooterProps) {
  const { ref, visible } = useInViewReveal<HTMLElement>();
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <>
      {/* FAQ Section */}
      <section
        id="faq"
        ref={ref}
        aria-labelledby="faq-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="reveal-block lg:col-span-5" data-visible={visible}>
            <h2
              id="faq-heading"
              className="text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-4xl"
            >
              Частые вопросы.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Короткие ответы для родителей, учеников и преподавателей перед началом работы.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-7">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-border bg-card transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`size-4 shrink-0 text-muted-foreground transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-primary' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-border/60 px-5 pt-3 pb-4 text-sm leading-relaxed text-muted-foreground">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Centered Closing CTA Card (inspired by EXAMPLE.jpg Part-3) */}
        <div
          data-visible={visible}
          className="reveal-block mt-16 flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-12 sm:py-16"
        >
          <div className="mb-5 rounded-full bg-primary p-2 shadow-sm">
            <RobotIllustration />
          </div>

          <h2 className="max-w-xl text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-5xl">
            Запустите первую лабораторию проектов сейчас.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Откройте курсы, отправьте первое задание и познакомьтесь с Дианой и Иксиком уже через
            минуту.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Button
              nativeButton={false}
              render={<Link to={isAuthenticated ? '/dashboard' : '/signup'} />}
              className="h-12 rounded-2xl px-7 text-sm font-semibold"
            >
              {isAuthenticated ? 'Открыть мой мир' : 'Создать аккаунт'}
              <ArrowRight data-icon="inline-end" />
            </Button>

            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Попробовать демо
            </button>
          </div>
        </div>
      </section>

      {/* Multi-column Footer */}
      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">
                  G
                </span>
                <span className="text-base font-bold text-foreground">Global Green Hub</span>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                Образовательная лаборатория будущего для школьников 7–12 лет: практика, проверка
                учителем и ИИ-наставники.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 text-xs lg:col-span-2">
              <p className="font-semibold text-foreground">Платформа</p>
              <a href="#features" className="text-muted-foreground hover:text-foreground">
                Возможности
              </a>
              <a href="#practice" className="text-muted-foreground hover:text-foreground">
                Пробные задания
              </a>
              <a href="#workflow" className="text-muted-foreground hover:text-foreground">
                Этапы урока
              </a>
              <a href="#faq" className="text-muted-foreground hover:text-foreground">
                Частые вопросы
              </a>
            </div>

            <div className="flex flex-col gap-2.5 text-xs lg:col-span-3">
              <p className="font-semibold text-foreground">Направления</p>
              <a href="#tracks-strip-heading" className="text-muted-foreground hover:text-foreground">
                Экология
              </a>
              <a href="#tracks-strip-heading" className="text-muted-foreground hover:text-foreground">
                Предпринимательство
              </a>
              <a href="#tracks-strip-heading" className="text-muted-foreground hover:text-foreground">
                Arduino
              </a>
              <a href="#tracks-strip-heading" className="text-muted-foreground hover:text-foreground">
                Журналистика
              </a>
            </div>

            <div className="flex flex-col gap-2.5 text-xs lg:col-span-3">
              <p className="font-semibold text-foreground">Кабинет</p>
              <Link to="/signup" className="text-muted-foreground hover:text-foreground">
                Регистрация
              </Link>
              <Link to="/login" className="text-muted-foreground hover:text-foreground">
                Вход в аккаунт
              </Link>
              <button
                type="button"
                onClick={onOpenDemo}
                className="w-fit text-left text-muted-foreground hover:text-foreground"
              >
                Интерактивное демо
              </button>
            </div>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>Global Green Hub · Лаборатория будущего</p>
            <p>Экология · Предпринимательство · Arduino · Журналистика</p>
          </div>
        </div>
      </footer>
    </>
  );
}
