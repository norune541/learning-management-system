import { useMemo, useState } from 'react';
import { ArrowRight, LoaderCircle, RefreshCw, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { listQuizzesQuerySchema, type ListQuizzesQueryDto, type QuizStatusDto } from '@ktech/shared';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useCourses, useStudentQuizzes } from '../hooks/useStudentQueries';
import { QUIZ_STATUS_META, formatRuDateTime } from '../utils/courseMeta';

type QuizStatusFilter = 'ALL' | QuizStatusDto;

const QUIZ_STATUS_OPTIONS: Array<{ value: QuizStatusFilter; label: string }> = [
  { value: 'ALL', label: 'Все статусы' },
  { value: 'READY', label: 'Готов' },
  { value: 'GENERATING', label: 'Готовится' },
  { value: 'FAILED', label: 'Ошибка создания' },
];

export function QuizzesPage() {
  const coursesQuery = useCourses();
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<QuizStatusFilter>('ALL');

  const queryParams = useMemo<ListQuizzesQueryDto>(() => {
    const raw: Record<string, string | undefined> = {
      courseId: courseFilter !== 'ALL' ? courseFilter : undefined,
      status: statusFilter !== 'ALL' ? statusFilter : undefined,
    };
    const parsed = listQuizzesQuerySchema.safeParse(raw);
    return parsed.success ? parsed.data : {};
  }, [courseFilter, statusFilter]);

  const quizzesQuery = useStudentQuizzes(queryParams);
  const courses = useMemo(() => coursesQuery.data ?? [], [coursesQuery.data]);
  const quizzes = quizzesQuery.data ?? [];

  const courseItems = useMemo(
    () => [
      { value: 'ALL', label: 'Все направления' },
      ...courses.map((course) => ({ value: course.id, label: course.title })),
    ],
    [courses],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          items={courseItems}
          value={courseFilter}
          onValueChange={(value) => setCourseFilter(value ?? 'ALL')}
        >
          <SelectTrigger className="h-11 w-56 rounded-xl bg-card" aria-label="Фильтр тестов по курсу">
            <SelectValue placeholder="Все направления" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {courseItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          items={QUIZ_STATUS_OPTIONS}
          value={statusFilter}
          onValueChange={(value) => setStatusFilter((value as QuizStatusFilter) ?? 'ALL')}
        >
          <SelectTrigger className="h-11 w-48 rounded-xl bg-card" aria-label="Фильтр тестов по статусу">
            <SelectValue placeholder="Все статусы" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {QUIZ_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {quizzesQuery.isPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : quizzesQuery.error ? (
        <Alert variant="destructive">
          <AlertTitle>Не удалось загрузить тесты</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{quizzesQuery.error.message}</span>
            <Button size="sm" variant="outline" onClick={() => void quizzesQuery.refetch()}>
              <RefreshCw data-icon="inline-start" />
              Повторить
            </Button>
          </AlertDescription>
        </Alert>
      ) : quizzes.length === 0 ? (
        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <Star className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">Пока нет доступных мини-тестов</p>
            <p className="text-xs text-muted-foreground">
              Индивидуальный мини-тест появляется автоматически после отправки домашнего задания.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {quizzes.map((quiz) => {
            const statusMeta = QUIZ_STATUS_META[quiz.status];
            return (
              <li key={quiz.id}>
                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs">
                          {quiz.courseTitle}
                        </Badge>
                        <Badge className={`rounded-full px-3 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}>
                          {quiz.status === 'GENERATING' ? (
                            <LoaderCircle className="animate-spin" data-icon="inline-start" />
                          ) : null}
                          {statusMeta.label}
                        </Badge>
                        {quiz.latestScorePercent !== null ? (
                          <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs">
                            Результат: {quiz.latestScorePercent}%
                          </Badge>
                        ) : null}
                      </div>

                      <h2 className="mt-2 text-base font-semibold text-foreground">{quiz.title}</h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {quiz.lessonTitle} · {quiz.assignmentTitle} (версия {quiz.submissionVersion}) · Вопросов: {quiz.questionsCount}
                      </p>
                      {quiz.latestCompletedAt ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Последняя попытка: {formatRuDateTime(quiz.latestCompletedAt)}
                        </p>
                      ) : null}
                    </div>

                    <Button
                      nativeButton={false}
                      render={<Link to={`/dashboard/quizzes/${quiz.id}`} />}
                      variant={quiz.status === 'READY' && quiz.latestScorePercent === null ? 'default' : 'outline'}
                      className="h-11 shrink-0 rounded-xl px-5 font-medium"
                    >
                      {quiz.status === 'FAILED'
                        ? 'Повторить создание'
                        : quiz.status === 'GENERATING'
                          ? 'Открыть статус'
                          : quiz.latestScorePercent !== null
                            ? 'Результат теста'
                            : 'Пройти тест'}
                      <ArrowRight data-icon="inline-end" />
                    </Button>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
