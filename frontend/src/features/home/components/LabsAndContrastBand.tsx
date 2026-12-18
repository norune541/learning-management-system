import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { LAB_PATHWAYS } from '../data/landingContent';
import { useInViewReveal } from '../hooks/useScrollMotion';

type LabsAndContrastBandProps = {
  isAuthenticated: boolean;
};

export function LabsAndContrastBand({ isAuthenticated }: LabsAndContrastBandProps) {
  const { ref, visible } = useInViewReveal<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-labelledby="labs-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="reveal-block mx-auto max-w-2xl text-center" data-visible={visible}>
        <h2
          id="labs-heading"
          className="text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-4xl"
        >
          Формат обучения под возраст и темп ребёнка.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          У каждой группы свои задания и глубина проектов, а учитель и родители видят прогресс в
          одном пространстве.
        </p>
      </div>

      {/* 3-card comparison (center dark contrast card inspired by EXAMPLE.jpg) */}
      <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-3">
        {LAB_PATHWAYS.map((pathway, idx) => {
          const isFeatured = pathway.featured;

          return (
            <Card
              key={pathway.id}
              data-visible={visible}
              style={{ transitionDelay: `${idx * 90}ms` }}
              className={`reveal-block flex flex-col justify-between rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 ${
                isFeatured
                  ? 'border-foreground bg-foreground text-background shadow-xl'
                  : 'border-border bg-card text-foreground shadow-none'
              }`}
            >
              <div>
                <CardHeader className="p-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">{pathway.title}</h3>
                    <Badge
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isFeatured
                          ? 'bg-accent text-accent-foreground'
                          : 'bg-secondary text-primary'
                      }`}
                    >
                      {pathway.badge}
                    </Badge>
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isFeatured ? 'text-background/80' : 'text-muted-foreground'
                    }`}
                  >
                    {pathway.subtitle}
                  </p>
                </CardHeader>

                <CardContent className="p-0 pt-5">
                  <ul className="flex flex-col gap-2.5">
                    {pathway.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed">
                        <CheckCircle2
                          className={`mt-0.5 size-4 shrink-0 ${
                            isFeatured ? 'text-accent' : 'text-primary'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={isFeatured ? 'text-background/90' : 'text-foreground'}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </div>

              <div className="pt-6">
                <Button
                  nativeButton={false}
                  render={<Link to={isAuthenticated ? '/dashboard' : '/signup'} />}
                  variant={isFeatured ? 'default' : 'outline'}
                  className={`h-11 w-full rounded-xl text-sm font-semibold ${
                    isFeatured
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                      : 'border-border'
                  }`}
                >
                  {isAuthenticated ? 'Открыть кабинет' : 'Выбрать формат'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Full-width dark contrast banner */}
      <div
        data-visible={visible}
        className="reveal-block mt-12 rounded-3xl bg-foreground p-7 text-background shadow-xl sm:p-10"
      >
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-6">
            <Badge className="rounded-full bg-background/15 px-3 py-1 text-xs font-semibold text-accent">
              Единая платформа
            </Badge>
            <h2 className="text-2xl leading-tight font-bold tracking-[-0.02em] sm:text-4xl">
              Пространство для школы, дома и проектного кружка.
            </h2>
            <p className="text-sm leading-relaxed text-background/80">
              Ребёнок учится делать проекты шаг за шагом, учитель проверяет версии работ, а
              родители видят реальное понимание тем.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                nativeButton={false}
                render={<Link to={isAuthenticated ? '/dashboard' : '/signup'} />}
                className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {isAuthenticated ? 'Открыть мой мир' : 'Создать аккаунт'}
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Link
                to="/login"
                className="inline-flex min-h-11 items-center text-sm font-medium text-background/85 underline-offset-4 hover:text-background hover:underline"
              >
                Войти в кабинет
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-6">
            <div className="flex items-start gap-3 rounded-2xl border border-background/15 bg-background/10 p-4">
              <Users className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Группы 7–9 и 10–12 лет</p>
                <p className="mt-0.5 text-xs text-background/75">
                  Своя программа, темп и уровень сложности заданий для каждой лаборатории.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-background/15 bg-background/10 p-4">
              <Layers className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Версии работ и файлы</p>
                <p className="mt-0.5 text-xs text-background/75">
                  Удобно прикреплять фото схем, скетчи или тексты и дорабатывать по отзывам.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-background/15 bg-background/10 p-4">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Педагогический ИИ-фильтр</p>
                <p className="mt-0.5 text-xs text-background/75">
                  Диана и Иксик помогают разобраться в материале без выдачи готовых ответов.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
