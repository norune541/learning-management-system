import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { submitQuizAttemptSchema } from '@ktech/shared';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useQuizDetails,
  useRetryQuizGeneration,
  useSubmitQuizAttempt,
} from '../hooks/useStudentQueries';
import { QUIZ_STATUS_META, formatRuDateTime } from '../utils/courseMeta';

export function QuizDetailsPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const quizQuery = useQuizDetails(quizId);
  const submitAttempt = useSubmitQuizAttempt(quizId ?? '');
  const retryGeneration = useRetryQuizGeneration(quizId ?? '');

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [retaking, setRetaking] = useState(false);

  if (quizQuery.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-36 rounded-xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (quizQuery.error || !quizQuery.data) {
    return (
      <div className="flex flex-col gap-4">
        <Button
          nativeButton={false}
          render={<Link to="/dashboard/quizzes" />}
          variant="outline"
          className="h-11 w-fit rounded-xl"
        >
          <ArrowLeft data-icon="inline-start" />
          К тестам
        </Button>
        <Alert variant="destructive">
          <AlertTitle>Не удалось загрузить тест</AlertTitle>
          <AlertDescription>
            {quizQuery.error?.message ?? 'Тест не найден или недоступен.'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const quiz = quizQuery.data;
  const statusMeta = QUIZ_STATUS_META[quiz.status];
  const sortedQuestions = quiz.questions.slice().sort((a, b) => a.orderIndex - b.orderIndex);
  const showResults = quiz.status === 'READY' && Boolean(quiz.latestAttempt) && !retaking;

  async function handleSubmitQuiz(event: React.FormEvent) {
    event.preventDefault();
    setValidationError(null);

    if (sortedQuestions.some((question) => answers[question.id] === undefined)) {
      setValidationError('Ответь на все вопросы перед проверкой.');
      return;
    }

    const payload = {
      answers: sortedQuestions.map((question) => ({
        questionId: question.id,
        selectedIndex: answers[question.id]!,
      })),
    };

    const parsed = submitQuizAttemptSchema.safeParse(payload);
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Проверь выбранные ответы.');
      return;
    }

    await submitAttempt.mutateAsync(parsed.data);
    setRetaking(false);
    setAnswers({});
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          nativeButton={false}
          render={<Link to="/dashboard/quizzes" />}
          variant="outline"
          className="h-11 rounded-xl"
        >
          <ArrowLeft data-icon="inline-start" />
          К тестам
        </Button>

        <Button
          nativeButton={false}
          render={<Link to={`/dashboard/assignments/${quiz.assignmentId}`} />}
          variant="secondary"
          className="h-11 rounded-xl text-primary"
        >
          Открыть задание
        </Button>
      </div>

      <Card className="rounded-2xl border-border bg-card shadow-none">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              {quiz.courseTitle}
            </Badge>
            <Badge className={`rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}>
              {statusMeta.label}
            </Badge>
          </div>
          <CardTitle className="pt-2 text-2xl font-bold">{quiz.title}</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {quiz.lessonTitle} · {quiz.assignmentTitle} (версия {quiz.submissionVersion})
          </CardDescription>
        </CardHeader>
      </Card>

      {quiz.status === 'GENERATING' ? (
        <Alert className="rounded-2xl border-border bg-card">
          <LoaderCircle className="animate-spin text-primary" />
          <AlertTitle>Тест готовится</AlertTitle>
          <AlertDescription>
            ИИ составляет вопросы по твоему решению и материалам урока. Страница обновится
            автоматически через пару секунд.
          </AlertDescription>
        </Alert>
      ) : null}

      {quiz.status === 'FAILED' ? (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertCircle />
          <AlertTitle>Не удалось создать тест</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>
              {quiz.errorMessage ||
                'Во время генерации произошёл сбой. Твоё домашнее задание при этом надёжно сохранено.'}
            </span>
            <div>
              <Button
                type="button"
                variant="outline"
                disabled={retryGeneration.isPending}
                className="h-10 rounded-xl bg-card text-foreground"
                onClick={() => void retryGeneration.mutateAsync()}
              >
                {retryGeneration.isPending ? (
                  <LoaderCircle className="animate-spin" data-icon="inline-start" />
                ) : (
                  <RefreshCw data-icon="inline-start" />
                )}
                Попробовать ещё раз
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : null}

      {showResults && quiz.latestAttempt ? (
        <div className="flex flex-col gap-4">
          <Card className="rounded-2xl border-border bg-card shadow-none">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-xl font-bold">
                    Твой результат: {quiz.latestAttempt.correctCount} из{' '}
                    {quiz.latestAttempt.totalQuestions} ({quiz.latestAttempt.scorePercent}%)
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Завершено: {formatRuDateTime(quiz.latestAttempt.completedAt)}
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-xl"
                  onClick={() => {
                    setAnswers({});
                    setValidationError(null);
                    setRetaking(true);
                  }}
                >
                  <RotateCcw data-icon="inline-start" />
                  Пройти ещё раз
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Alert className="rounded-xl border-border bg-secondary/50">
                <Sparkles className="text-primary" />
                <AlertTitle>Рекомендация</AlertTitle>
                <AlertDescription className="text-foreground">
                  {quiz.latestAttempt.recommendation || quiz.recommendation}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {quiz.latestAttempt.results
            .slice()
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((result) => (
              <Card key={result.questionId} className="rounded-2xl border-border bg-card shadow-none">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base font-semibold">
                      {result.orderIndex}. {result.prompt}
                    </CardTitle>
                    <Badge
                      className={`shrink-0 rounded-full px-3 py-0.5 text-xs ${
                        result.isCorrect
                          ? 'bg-status-approved text-status-approved-foreground'
                          : 'bg-status-revision text-status-revision-foreground'
                      }`}
                    >
                      {result.isCorrect ? (
                        <CheckCircle2 data-icon="inline-start" />
                      ) : (
                        <XCircle data-icon="inline-start" />
                      )}
                      {result.isCorrect ? 'Верно' : 'Нужно повторить'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <ul className="flex flex-col gap-2">
                    {result.options.map((option, index) => {
                      const isCorrectOption = index === result.correctIndex;
                      const isSelectedOption = index === result.selectedIndex;
                      return (
                        <li
                          key={index}
                          className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                            isCorrectOption
                              ? 'border-status-approved-foreground/40 bg-status-approved text-status-approved-foreground font-medium'
                              : isSelectedOption
                                ? 'border-status-revision-foreground/40 bg-status-revision text-status-revision-foreground'
                                : 'border-border bg-background/50 text-foreground'
                          }`}
                        >
                          {option}
                          {isSelectedOption && !isCorrectOption ? ' (твой выбор)' : ''}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
                    {result.explanation}
                  </p>
                </CardContent>
              </Card>
            ))}
        </div>
      ) : null}

      {quiz.status === 'READY' && (!quiz.latestAttempt || retaking) ? (
        <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmitQuiz}>
          {validationError ? (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          ) : null}

          {submitAttempt.error ? (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{submitAttempt.error.message}</AlertDescription>
            </Alert>
          ) : null}

          {sortedQuestions.map((question) => (
            <Card key={question.id} className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">
                  {question.orderIndex}. {question.prompt}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {question.options.map((option, index) => {
                  const selected = answers[question.id] === index;
                  const inputId = `q-${question.id}-opt-${index}`;
                  return (
                    <label
                      key={index}
                      htmlFor={inputId}
                      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm transition-colors ${
                        selected
                          ? 'border-primary bg-secondary/70 font-medium text-foreground'
                          : 'border-border bg-background/40 hover:bg-muted/60'
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`question-${question.id}`}
                        checked={selected}
                        onChange={() => {
                          setValidationError(null);
                          setAnswers((prev) => ({ ...prev, [question.id]: index }));
                        }}
                        className="size-4 accent-primary"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </CardContent>
            </Card>
          ))}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="submit"
              disabled={submitAttempt.isPending}
              className="h-12 rounded-xl px-6 font-semibold"
            >
              {submitAttempt.isPending ? (
                <LoaderCircle className="animate-spin" data-icon="inline-start" />
              ) : null}
              {submitAttempt.isPending ? 'Проверяем ответы…' : 'Проверить ответы'}
            </Button>

            {retaking ? (
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-xl px-5"
                onClick={() => setRetaking(false)}
              >
                Отмена
              </Button>
            ) : null}
          </div>
        </form>
      ) : null}
    </div>
  );
}
