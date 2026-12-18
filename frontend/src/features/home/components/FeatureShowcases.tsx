import { useState } from 'react';
import { CheckCircle2, FileCheck2, MessageSquareText, RotateCcw, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ASSIGNMENT_STATUS_META, ASSISTANT_VISUAL_META } from '@/features/student/utils/courseMeta';
import { ASSISTANT_DIALOG_PREVIEWS } from '../data/landingContent';
import { useInViewReveal } from '../hooks/useScrollMotion';

export function FeatureShowcases() {
  const { ref, visible } = useInViewReveal<HTMLElement>();
  const [selectedAssistant, setSelectedAssistant] = useState<'DIANA' | 'IKSIK'>('DIANA');
  const [reviewStep, setReviewStep] = useState<'SUBMITTED' | 'REVISION_REQUIRED' | 'APPROVED'>(
    'APPROVED',
  );

  const activeAssistant =
    ASSISTANT_DIALOG_PREVIEWS.find((item) => item.id === selectedAssistant) ??
    ASSISTANT_DIALOG_PREVIEWS[0];
  const AssistantIcon = ASSISTANT_VISUAL_META[activeAssistant.id].icon;

  return (
    <section
      ref={ref}
      aria-labelledby="showcase-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div
        className="reveal-block flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
        data-visible={visible}
      >
        <h2
          id="showcase-heading"
          className="max-w-xl text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-4xl"
        >
          Продуманная практика от задания до разбора.
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Учитель видит каждое решение, а Диана и Иксик помогают ребёнку дойти до вывода своими
          силами.
        </p>
      </div>

      {/* Big Showcase Card 1: Visual left, copy + 3 tiles right */}
      <Card
        data-visible={visible}
        className="reveal-block mt-8 overflow-hidden rounded-3xl border-border bg-card p-4 shadow-xs sm:p-8"
      >
        <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-foreground p-4 text-background shadow-lg sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-background/15 pb-3.5">
                <p className="text-xs font-semibold text-background/85">
                  Экология · Мой опыт с фильтром для воды
                </p>
                <Badge
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${ASSIGNMENT_STATUS_META[reviewStep].badgeClass}`}
                >
                  {ASSIGNMENT_STATUS_META[reviewStep].label}
                </Badge>
              </div>

              <p className="mt-4 rounded-xl bg-background/10 p-3.5 text-xs leading-relaxed text-background/90">
                «Я взяла пластиковую бутылку, положила слой ваты, затем активированный уголь и
                чистый песок. Вода стала заметно светлее!»
              </p>

              <div className="mt-3 rounded-xl bg-background/15 p-3.5">
                <p className="text-[11px] font-semibold text-accent">
                  {reviewStep === 'APPROVED'
                    ? 'Елена Смирнова · Учитель'
                    : reviewStep === 'REVISION_REQUIRED'
                      ? 'Комментарий на доработку'
                      : 'Ожидает проверки преподавателя'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-background/90">
                  {reviewStep === 'APPROVED'
                    ? 'Отличное наблюдение! Ты правильно выложила слои фильтра.'
                    : reviewStep === 'REVISION_REQUIRED'
                      ? 'Добавь, пожалуйста, сколько минут вода проходила через слои.'
                      : 'Работа получена и поставлена в очередь проверки группы.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-6">
            <Badge variant="secondary" className="w-fit rounded-full px-3 py-1 text-xs font-semibold text-primary">
              Проверка учителем
            </Badge>

            <h3 className="text-2xl leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-3xl">
              Отправляй решения, получай живой разбор.
            </h3>

            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Нажимай на статусы ниже, чтобы посмотреть, как работа проходит путь от отправки до
              одобрения преподавателем и открытия мини-теста.
            </p>

            <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Статусы проверки работы">
              <button
                type="button"
                onClick={() => setReviewStep('SUBMITTED')}
                aria-pressed={reviewStep === 'SUBMITTED'}
                className={`flex min-h-11 flex-col gap-1.5 rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  reviewStep === 'SUBMITTED'
                    ? 'border-primary bg-secondary/70'
                    : 'border-border bg-muted/40 hover:bg-muted'
                }`}
              >
                <FileCheck2 className="size-4 text-primary" aria-hidden="true" />
                <span className="text-xs font-semibold text-foreground">Сдано</span>
                <span className="text-[11px] leading-snug text-muted-foreground">
                  Версия сохранена в ленте
                </span>
              </button>

              <button
                type="button"
                onClick={() => setReviewStep('REVISION_REQUIRED')}
                aria-pressed={reviewStep === 'REVISION_REQUIRED'}
                className={`flex min-h-11 flex-col gap-1.5 rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  reviewStep === 'REVISION_REQUIRED'
                    ? 'border-primary bg-secondary/70'
                    : 'border-border bg-muted/40 hover:bg-muted'
                }`}
              >
                <RotateCcw className="size-4 text-primary" aria-hidden="true" />
                <span className="text-xs font-semibold text-foreground">Доработка</span>
                <span className="text-[11px] leading-snug text-muted-foreground">
                  Учитель подсказывает детали
                </span>
              </button>

              <button
                type="button"
                onClick={() => setReviewStep('APPROVED')}
                aria-pressed={reviewStep === 'APPROVED'}
                className={`flex min-h-11 flex-col gap-1.5 rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  reviewStep === 'APPROVED'
                    ? 'border-primary bg-secondary/70'
                    : 'border-border bg-muted/40 hover:bg-muted'
                }`}
              >
                <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                <span className="text-xs font-semibold text-foreground">Принято</span>
                <span className="text-[11px] leading-snug text-muted-foreground">
                  Прогресс курса обновлён
                </span>
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Big Showcase Card 2: Copy + 3 stacked selectors left, animated AI window right */}
      <Card
        data-visible={visible}
        style={{ transitionDelay: '120ms' }}
        className="reveal-block mt-6 overflow-hidden rounded-3xl border-border bg-card p-4 shadow-xs sm:p-8"
      >
        <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-6">
            <Badge variant="secondary" className="w-fit rounded-full px-3 py-1 text-xs font-semibold text-primary">
              ИИ-помощники
            </Badge>

            <h3 className="text-2xl leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-3xl">
              Диана и Иксик учат думать, а не списывать.
            </h3>

            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Помощники привязаны к конкретному уроку и всегда ведут ребёнка через наводящие
              вопросы.
            </p>

            <div className="flex flex-col gap-2.5" role="group" aria-label="Выбрать ИИ-помощника">
              {ASSISTANT_DIALOG_PREVIEWS.map((assistant) => {
                const active = assistant.id === activeAssistant.id;
                return (
                  <button
                    key={assistant.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedAssistant(assistant.id)}
                    className={`flex min-h-11 items-start gap-3 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      active
                        ? 'border-primary bg-secondary/70'
                        : 'border-border bg-muted/40 hover:bg-muted'
                    }`}
                  >
                    <MessageSquareText className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {assistant.name} — {assistant.specialty}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {assistant.description}
                      </p>
                    </div>
                  </button>
                );
              })}

              <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Безопасный режим</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Ограничение тем по возрасту и запрет на выдачу готового домашнего задания.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-foreground p-4 text-background shadow-lg sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-background/15 pb-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full bg-status-revision-foreground" aria-hidden="true" />
                  <span className="size-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span className="size-2.5 shrink-0 rounded-full bg-status-approved-foreground" aria-hidden="true" />
                  <span className="ml-1 truncate text-xs font-medium text-background/75">
                    {activeAssistant.topicLabel}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-background/15 px-2.5 py-1 text-[11px] font-semibold text-background">
                  <AssistantIcon className="size-3.5 text-accent" aria-hidden="true" />
                  {activeAssistant.name}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                <div className="ml-auto max-w-sm rounded-2xl bg-primary px-4 py-2.5 text-xs leading-relaxed text-primary-foreground">
                  {activeAssistant.studentQuestion}
                </div>

                <div
                  key={activeAssistant.id}
                  className="hero-popup-enter mr-auto max-w-md rounded-2xl bg-background/10 px-4 py-3 text-xs leading-relaxed text-background/95"
                >
                  <p className="font-semibold text-accent">{activeAssistant.name}</p>
                  <p className="mt-1">{activeAssistant.assistantReply}</p>
                  <p className="mt-2 rounded-xl bg-background/15 px-3 py-2 font-medium text-background">
                    {activeAssistant.guidingStep}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}
