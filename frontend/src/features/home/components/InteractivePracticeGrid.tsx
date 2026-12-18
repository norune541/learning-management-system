import { useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { COURSE_VISUAL_META } from '@/features/student/utils/courseMeta';
import { TRACK_SHOWCASE_ITEMS } from '../data/landingContent';
import { useInViewReveal } from '../hooks/useScrollMotion';

export function InteractivePracticeGrid() {
  const { ref, visible } = useInViewReveal<HTMLElement>();
  const [filterOrderCorrect, setFilterOrderCorrect] = useState(true);
  const [arduinoAnswer, setArduinoAnswer] = useState<number>(0);
  const [interviewChoice, setInterviewChoice] = useState<'open' | 'closed'>('open');

  return (
    <>
      {/* 3-card interactive warm-up (inspired by EXAMPLE.jpg middle 3-card grid) */}
      <section
        id="practice"
        ref={ref}
        aria-labelledby="practice-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="reveal-block max-w-2xl" data-visible={visible}>
          <h2
            id="practice-heading"
            className="text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-4xl"
          >
            Попробуй задания ещё до регистрации.
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {/* Card 1: Ecology interactive filter */}
          <Card
            data-visible={visible}
            className="reveal-block group overflow-hidden rounded-3xl border-border bg-card shadow-none transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <CardContent className="flex h-full flex-col justify-between gap-4 p-4">
              <div className="flex h-48 flex-col justify-between rounded-2xl bg-course-ecology p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                  <span>Слои фильтра воды</span>
                  <button
                    type="button"
                    onClick={() => setFilterOrderCorrect((v) => !v)}
                    className="rounded-lg bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
                  >
                    {filterOrderCorrect ? 'Слой по порядку' : 'Перемешать'}
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  {(filterOrderCorrect
                    ? ['1. Мелкие камешки и песок', '2. Активированный уголь', '3. Чистая вата']
                    : ['1. Вата сверху (забивается)', '2. Песок и уголь вперемешку', '3. Примеси проходят']
                  ).map((layer, index) => (
                    <div
                      key={layer}
                      className="rounded-xl bg-card/90 px-3 py-2 text-xs font-medium text-foreground transition-all duration-300"
                      style={{ transform: `translateX(${index * 4}px)` }}
                    >
                      {layer}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start justify-between gap-2 px-1 pb-1">
                <div>
                  <h3 className="text-base font-bold text-foreground">Опыт с фильтром</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Проверь, почему важен порядок слоёв при очистке воды.
                  </p>
                </div>
                <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Arduino interactive quiz */}
          <Card
            data-visible={visible}
            style={{ transitionDelay: '90ms' }}
            className="reveal-block group overflow-hidden rounded-3xl border-border bg-card shadow-none transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <CardContent className="flex h-full flex-col justify-between gap-4 p-4">
              <div className="flex h-48 flex-col justify-between rounded-2xl bg-foreground p-4 text-background">
                <p className="text-xs font-semibold text-background/90">
                  К какому контакту подключается короткая ножка (-) светодиода?
                </p>

                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Выбор контакта Arduino">
                  {(['GND', '5V'] as const).map((pin, idx) => (
                    <button
                      key={pin}
                      type="button"
                      onClick={() => setArduinoAnswer(idx)}
                      aria-pressed={arduinoAnswer === idx}
                      className={`min-h-12 rounded-xl border text-xs font-semibold transition-all ${
                        arduinoAnswer === idx
                          ? idx === 0
                            ? 'border-status-approved-foreground bg-status-approved text-status-approved-foreground'
                            : 'border-destructive bg-status-revision text-status-revision-foreground'
                          : 'border-background/20 bg-background/10 text-background hover:bg-background/20'
                      }`}
                    >
                      {pin}
                    </button>
                  ))}
                </div>

                <p className="flex items-center gap-1.5 text-[11px] text-background/85">
                  <CheckCircle2 className="size-3.5 text-accent" aria-hidden="true" />
                  {arduinoAnswer === 0
                    ? 'Верно! Катод (-) подключают к земле GND.'
                    : 'Почти: 5V — это питание (+), а минус идёт к GND.'}
                </p>
              </div>

              <div className="flex items-start justify-between gap-2 px-1 pb-1">
                <div>
                  <h3 className="text-base font-bold text-foreground">Блиц по Arduino</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Нажми на пин и получи мгновенное объяснение схемы.
                  </p>
                </div>
                <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Journalism open question selector */}
          <Card
            data-visible={visible}
            style={{ transitionDelay: '180ms' }}
            className="reveal-block group overflow-hidden rounded-3xl border-border bg-card shadow-none transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <CardContent className="flex h-full flex-col justify-between gap-4 p-4">
              <div className="flex h-48 flex-col justify-between rounded-2xl bg-foreground p-4 text-background">
                <p className="text-xs font-semibold text-background/90">
                  Какой вопрос лучше раскроет героя интервью?
                </p>

                <div className="flex flex-col gap-2" role="group" aria-label="Выбор вопроса для интервью">
                  <button
                    type="button"
                    onClick={() => setInterviewChoice('open')}
                    aria-pressed={interviewChoice === 'open'}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                      interviewChoice === 'open'
                        ? 'border-accent bg-background/15 font-semibold text-background'
                        : 'border-background/20 bg-background/5 text-background/75 hover:bg-background/10'
                    }`}
                  >
                    «Как возникла идея твоего первого проекта?»
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterviewChoice('closed')}
                    aria-pressed={interviewChoice === 'closed'}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                      interviewChoice === 'closed'
                        ? 'border-accent bg-background/15 font-semibold text-background'
                        : 'border-background/20 bg-background/5 text-background/75 hover:bg-background/10'
                    }`}
                  >
                    «Тебе нравится делать проекты?»
                  </button>
                </div>

                <p className="text-[11px] text-background/85">
                  {interviewChoice === 'open'
                    ? 'Отлично: открытый вопрос даёт живую историю.'
                    : 'Совет: на этот вопрос ответят одним словом «да».'}
                </p>
              </div>

              <div className="flex items-start justify-between gap-2 px-1 pb-1">
                <div>
                  <h3 className="text-base font-bold text-foreground">Правило интервью</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Сравни закрытый и открытый вопрос из урока журналистики.
                  </p>
                </div>
                <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Все 4 курса открываются сразу после регистрации.{' '}
          <Link to="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">
            Создать аккаунт ученика
          </Link>
        </p>
      </section>

      {/* 4 Tracks Template Strip (inspired by EXAMPLE.jpg "A template for every kind of retro") */}
      <section
        aria-labelledby="tracks-strip-heading"
        className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="tracks-strip-heading"
            className="max-w-lg text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-4xl"
          >
            Четыре направления под любой интерес.
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Можно проходить курсы по очереди или совмещать эксперименты, схемы и истории.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRACK_SHOWCASE_ITEMS.map((track) => {
            const visual = COURSE_VISUAL_META[track.slug];
            const Icon = visual.icon;

            return (
              <Card
                key={track.slug}
                className="group overflow-hidden rounded-3xl border-border bg-card shadow-none transition-transform duration-300 hover:-translate-y-1"
              >
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-lg ${visual.surfaceClass}`}
                      aria-hidden="true"
                    >
                      <Icon className="size-4 text-foreground" />
                    </span>
                    <h3 className="text-sm font-bold text-foreground">{track.title}</h3>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">{track.description}</p>

                  <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-muted/60 p-2.5">
                    <div className="flex flex-col gap-1.5 rounded-lg bg-card p-1.5">
                      <span className={`h-1 w-full rounded-full ${visual.progressClass}`} />
                      <span className="h-3 rounded bg-muted/70" />
                    </div>
                    <div className="flex flex-col gap-1.5 rounded-lg bg-card p-1.5">
                      <span className={`h-1 w-full rounded-full ${visual.progressClass}`} />
                      <span className="h-3 rounded bg-muted/70" />
                    </div>
                    <div className="flex flex-col gap-1.5 rounded-lg bg-card p-1.5">
                      <span className={`h-1 w-full rounded-full ${visual.progressClass}`} />
                      <span className="h-3 rounded bg-muted/70" />
                    </div>
                  </div>

                  <p className="text-[11px] font-medium text-foreground/80">{track.firstLesson}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}
