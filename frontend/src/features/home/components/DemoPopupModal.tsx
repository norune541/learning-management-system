import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ASSISTANT_VISUAL_META, QUIZ_STATUS_META } from '@/features/student/utils/courseMeta';
import { SAMPLE_QUIZ_QUESTION } from '../data/landingContent';

type DemoPopupModalProps = {
  open: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
};

export function DemoPopupModal({ open, onClose, isAuthenticated }: DemoPopupModalProps) {
  const [selectedOption, setSelectedOption] = useState(0);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isCorrect = selectedOption === SAMPLE_QUIZ_QUESTION.correctIndex;
  const IksikIcon = ASSISTANT_VISUAL_META.IKSIK.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={onClose}
    >
      <div
        className="demo-popup-panel w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <Badge
              className={`rounded-full px-3 py-1 text-xs font-semibold ${QUIZ_STATUS_META.READY.badgeClass}`}
            >
              Интерактивное демо · Arduino
            </Badge>
            <h2 id="demo-modal-title" className="mt-2 text-xl font-bold text-foreground">
              {SAMPLE_QUIZ_QUESTION.quizTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть демо"
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          <p className="text-sm font-semibold text-foreground">{SAMPLE_QUIZ_QUESTION.prompt}</p>

          <div className="flex flex-col gap-2" role="radiogroup" aria-label={SAMPLE_QUIZ_QUESTION.prompt}>
            {SAMPLE_QUIZ_QUESTION.options.map((option, idx) => {
              const active = selectedOption === idx;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSelectedOption(idx);
                    setChecked(false);
                  }}
                  className={`min-h-11 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active
                      ? 'border-primary bg-secondary font-medium text-foreground'
                      : 'border-border bg-background/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              onClick={() => setChecked(true)}
              className="h-11 rounded-xl px-5 text-sm font-semibold"
            >
              Проверить ответ
            </Button>

            {checked ? (
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  isCorrect ? 'text-status-approved-foreground' : 'text-status-revision-foreground'
                }`}
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {isCorrect ? 'Верно!' : 'Попробуй другой вариант'}
              </span>
            ) : null}
          </div>

          {checked ? (
            <div className="hero-popup-enter flex items-start gap-3 rounded-2xl border border-border bg-muted/60 p-4">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-xl ${ASSISTANT_VISUAL_META.IKSIK.badgeClass}`}
                aria-hidden="true"
              >
                <IksikIcon className="size-4" />
              </span>
              <div className="text-xs leading-relaxed">
                <p className="flex items-center gap-1 font-semibold text-foreground">
                  <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                  Подсказка Иксика
                </p>
                <p className="mt-1 text-muted-foreground">{SAMPLE_QUIZ_QUESTION.explanation}</p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            После регистрации доступны все 4 направления.
          </p>
          <Button
            nativeButton={false}
            render={<Link to={isAuthenticated ? '/dashboard' : '/signup'} />}
            className="h-11 rounded-xl px-5 text-sm font-semibold"
          >
            {isAuthenticated ? 'Перейти в кабинет' : 'Начать обучение'}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </div>
  );
}
