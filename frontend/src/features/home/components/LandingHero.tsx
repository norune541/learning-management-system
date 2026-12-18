import { useState, type CSSProperties } from 'react';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ASSIGNMENT_STATUS_META,
  ASSISTANT_VISUAL_META,
  COURSE_VISUAL_META,
} from '@/features/student/utils/courseMeta';
import { HERO_BOARD_TASKS } from '../data/landingContent';
import { useHeroScrollParallax } from '../hooks/useScrollMotion';

type LandingHeroProps = {
  isAuthenticated: boolean;
  onOpenDemo: () => void;
};

const STAGE_LABELS = ['Урок', 'Задание', 'Проверка', 'Мини-тест'] as const;

export function LandingHero({ isAuthenticated, onOpenDemo }: LandingHeroProps) {
  const stageRef = useHeroScrollParallax<HTMLDivElement>();
  const [activeStage, setActiveStage] = useState(2);
  const [quizChoice, setQuizChoice] = useState<'resistor' | 'direct'>('resistor');

  const DianaIcon = ASSISTANT_VISUAL_META.DIANA.icon;
  const EcoIcon = COURSE_VISUAL_META.ECOLOGY.icon;
  const BizIcon = COURSE_VISUAL_META.ENTREPRENEURSHIP.icon;
  const ArdIcon = COURSE_VISUAL_META.ARDUINO.icon;
  const JourIcon = COURSE_VISUAL_META.JOURNALISM.icon;

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <div className="hero-stagger relative inline-block" style={{ animationDelay: '0ms' }}>
          <h1
            id="hero-heading"
            className="text-4xl leading-[1.05] font-bold tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[4rem]"
          >
            Учёба, в которую{' '}
            <span className="block text-muted-foreground">хочется возвращаться</span>
          </h1>
          <svg
            viewBox="0 0 64 48"
            className="pointer-events-none absolute -top-3 -right-8 hidden size-12 text-primary sm:block"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 34 C14 14, 34 6, 48 14 C56 19, 49 34, 30 34 C22 34, 18 28, 22 21 C26 15, 36 16, 40 22"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              className="svg-draw"
              style={{ '--stroke-len': '160' } as CSSProperties}
            />
          </svg>
        </div>

        <p
          className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          style={{ animationDelay: '90ms' }}
        >
          Живые проекты по экологии, Arduino, предпринимательству и журналистике: с проверкой
          работ учителем, мини-тестами и двумя ИИ-друзьями.
        </p>
      </div>

      {/* Central stage + 4 animated floating popups */}
      <div
        ref={stageRef}
        className="relative mx-auto mt-12 max-w-5xl"
        aria-label="Фрагмент учебного пространства Global Green Hub"
      >
        {/* Multi-layered ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 -top-8 bottom-4 -z-10 rounded-full bg-gradient-to-tr from-course-ecology/80 via-course-arduino/75 to-course-entrepreneurship/80 blur-3xl"
        />

        <div className="relative mx-auto flex max-w-2xl flex-col items-center">
          {/* Central app board */}
          <div
            className="hero-popup-enter w-full rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-6"
            style={{ animationDelay: '150ms', '--popup-rot': '0deg' } as CSSProperties}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 place-items-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                  G
                </span>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">Мой мир · Лаборатория 1</p>
                  <p className="text-xs text-muted-foreground">4 направления активны</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
                  <Clock className="size-3.5" aria-hidden="true" />
                  Неделя 4
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {HERO_BOARD_TASKS.map((task) => {
                const statusMeta = ASSIGNMENT_STATUS_META[task.status];
                const courseMeta = COURSE_VISUAL_META[task.courseSlug];
                const CourseIcon = courseMeta.icon;

                return (
                  <div
                    key={task.id}
                    className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-border bg-background/70 p-3.5 transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-xl ${courseMeta.surfaceClass}`}
                        aria-hidden="true"
                      >
                        <CourseIcon className="size-4 text-foreground/85" />
                      </span>
                      <Badge
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">{task.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{task.meta}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Overlapping bottom progress bar popup */}
          <div
            className="hero-popup-enter relative z-20 -mt-5 w-full max-w-md rounded-2xl border border-border bg-card px-4 py-3 shadow-lg"
            style={{ animationDelay: '320ms', '--popup-rot': '0deg' } as CSSProperties}
          >
            <div className="flex items-center justify-between gap-1" role="group" aria-label="Этапы выполнения урока">
              {STAGE_LABELS.map((label, idx) => {
                const active = idx === activeStage;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    aria-pressed={active}
                    className={`min-h-8 rounded-lg px-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-2.5 sm:text-xs ${
                      active
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${((activeStage + 1) / STAGE_LABELS.length) * 100}%` }}
                />
              </div>
              <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                {activeStage + 1} из 4 готово
              </span>
            </div>
          </div>
        </div>

        {/* 4 Tilted floating popups (desktop positioned around the board, mobile 2x2 grid) */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-0">
          {/* Top-left popup: 4 tracks preview */}
          <div
            className="hero-popup-float-a rounded-2xl border border-border bg-card p-3.5 shadow-lg transition-transform duration-300 hover:z-30 hover:scale-105 lg:absolute lg:top-2 lg:-left-2 lg:w-56"
            style={
              {
                animationDelay: '240ms',
                '--popup-rot': '-5deg',
                '--parallax-y': '-34px',
              } as CSSProperties
            }
          >
            <p className="text-[11px] font-semibold text-foreground">4 направления практики</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <span className="flex items-center gap-1.5 rounded-lg bg-course-ecology px-2 py-1 text-[11px] font-medium text-foreground">
                <EcoIcon className="size-3.5" aria-hidden="true" />
                Экология
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-course-entrepreneurship px-2 py-1 text-[11px] font-medium text-foreground">
                <BizIcon className="size-3.5" aria-hidden="true" />
                Проекты
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-course-arduino px-2 py-1 text-[11px] font-medium text-foreground">
                <ArdIcon className="size-3.5" aria-hidden="true" />
                Arduino
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-course-journalism px-2 py-1 text-[11px] font-medium text-foreground">
                <JourIcon className="size-3.5" aria-hidden="true" />
                Медиа
              </span>
            </div>
          </div>

          {/* Bottom-left popup: Interactive live quiz vote */}
          <div
            className="hero-popup-float-b rounded-2xl border border-border bg-card p-3.5 shadow-lg transition-transform duration-300 hover:z-30 hover:scale-105 lg:absolute lg:bottom-2 lg:left-2 lg:w-60"
            style={
              {
                animationDelay: '340ms',
                '--popup-rot': '-3deg',
                '--parallax-y': '-18px',
              } as CSSProperties
            }
          >
            <p className="text-[11px] font-semibold text-foreground">
              Мини-тест · Схема светодиода
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Быстрый выбор в мини-тесте">
              <button
                type="button"
                onClick={() => setQuizChoice('resistor')}
                aria-pressed={quizChoice === 'resistor'}
                className={`min-h-8 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                  quizChoice === 'resistor'
                    ? 'border-primary bg-secondary text-primary'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                Через 220 Ом
              </button>
              <button
                type="button"
                onClick={() => setQuizChoice('direct')}
                aria-pressed={quizChoice === 'direct'}
                className={`min-h-8 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                  quizChoice === 'direct'
                    ? 'border-destructive bg-status-revision text-status-revision-foreground'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                Напрямую 5V
              </button>
            </div>
            <p className="mt-2 text-[11px] font-medium text-muted-foreground">
              {quizChoice === 'resistor'
                ? 'Верно: резистор защищает диод'
                : 'Осторожно: диод может сгореть'}
            </p>
          </div>

          {/* Top-right popup: Diana AI assistant */}
          <div
            className="hero-popup-float-b rounded-2xl border border-border bg-card p-3.5 shadow-lg transition-transform duration-300 hover:z-30 hover:scale-105 lg:absolute lg:top-4 lg:-right-2 lg:w-60"
            style={
              {
                animationDelay: '280ms',
                '--popup-rot': '5deg',
                '--parallax-y': '-30px',
              } as CSSProperties
            }
          >
            <div className="flex items-center gap-2">
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-lg ${ASSISTANT_VISUAL_META.DIANA.badgeClass}`}
                aria-hidden="true"
              >
                <DianaIcon className="size-4" />
              </span>
              <p className="text-xs font-semibold text-foreground">Диана · ИИ-друг</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              «Слои фильтра работают по очереди: сначала песок, затем уголь»
            </p>
            <button
              type="button"
              onClick={onOpenDemo}
              className="mt-2.5 inline-flex min-h-8 items-center gap-1 rounded-lg bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Спросить в демо
              <ArrowRight className="size-3" aria-hidden="true" />
            </button>
          </div>

          {/* Bottom-right popup: Dark contrast Arduino console */}
          <div
            className="hero-popup-float-a rounded-2xl border border-border bg-foreground p-3.5 text-background shadow-xl transition-transform duration-300 hover:z-30 hover:scale-105 lg:absolute lg:right-2 lg:bottom-2 lg:w-60"
            style={
              {
                animationDelay: '380ms',
                '--popup-rot': '3deg',
                '--parallax-y': '-20px',
              } as CSSProperties
            }
          >
            <div className="flex items-center justify-between text-[11px] text-background/75">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
                Иксик · Arduino
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-status-approved px-2 py-0.5 text-[10px] font-semibold text-status-approved-foreground">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                готово
              </span>
            </div>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-background/90">
              pin 13 → резистор 220 Ом
              <br />
              катод (-) → GND
            </p>
          </div>
        </div>
      </div>

      {/* Centered Hero CTA */}
      <div
        className="hero-stagger mx-auto mt-10 flex flex-col items-center gap-3 text-center"
        style={{ animationDelay: '360ms' }}
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            nativeButton={false}
            render={<Link to={isAuthenticated ? '/dashboard' : '/signup'} />}
            className="h-12 rounded-2xl px-6 text-sm font-semibold shadow-sm"
          >
            {isAuthenticated ? 'Открыть мой мир' : 'Начать обучение'}
            <ArrowRight data-icon="inline-end" />
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onOpenDemo}
            className="h-12 rounded-2xl border-border bg-card px-5 text-sm font-semibold text-foreground shadow-xs"
          >
            <span className="relative flex size-2.5" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-status-approved-foreground opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-status-approved-foreground" />
            </span>
            Попробовать демо
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Без сложных настроек · 4 направления для школьников{' '}
          <span className="whitespace-nowrap">7–12 лет</span>
        </p>
      </div>
    </section>
  );
}
