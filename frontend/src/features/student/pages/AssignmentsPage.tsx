import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AssignmentListItem } from '../api/studentApi';
import { useAssignments, useCourses } from '../hooks/useStudentQueries';
import { ASSIGNMENT_STATUS_META, formatRuDate } from '../utils/courseMeta';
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

type StatusFilter = 'ALL' | AssignmentListItem['currentStatus'];

const STATUS_FILTER_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'Все статусы' },
  { value: 'NOT_SUBMITTED', label: 'Не сдано' },
  { value: 'REVISION_REQUIRED', label: 'На доработке' },
  { value: 'SUBMITTED', label: 'Сдано' },
  { value: 'APPROVED', label: 'Принято' },
];

export function AssignmentsPage() {
  const assignmentsQuery = useAssignments();
  const coursesQuery = useCourses();
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const courses = useMemo(() => coursesQuery.data ?? [], [coursesQuery.data]);
  const assignments = useMemo(() => assignmentsQuery.data ?? [], [assignmentsQuery.data]);

  const courseItems = useMemo(
    () => [
      { value: 'ALL', label: 'Все направления' },
      ...courses.map((course) => ({ value: course.id, label: course.title })),
    ],
    [courses],
  );

  const filtered = useMemo(() => {
    return assignments.filter((item) => {
      if (courseFilter !== 'ALL' && item.courseId !== courseFilter) return false;
      if (statusFilter !== 'ALL' && item.currentStatus !== statusFilter) return false;
      return true;
    });
  }, [assignments, courseFilter, statusFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          items={courseItems}
          value={courseFilter}
          onValueChange={(value) => setCourseFilter(value ?? 'ALL')}
        >
          <SelectTrigger className="h-11 w-56 rounded-xl bg-card" aria-label="Фильтр по курсу">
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
          items={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onValueChange={(value) => setStatusFilter((value as StatusFilter) ?? 'ALL')}
        >
          <SelectTrigger className="h-11 w-48 rounded-xl bg-card" aria-label="Фильтр по статусу">
            <SelectValue placeholder="Все статусы" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {STATUS_FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {assignmentsQuery.isPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : assignmentsQuery.error ? (
        <Alert variant="destructive">
          <AlertTitle>Не удалось загрузить задания</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{assignmentsQuery.error.message}</span>
            <Button size="sm" variant="outline" onClick={() => void assignmentsQuery.refetch()}>
              <RefreshCw data-icon="inline-start" />
              Повторить
            </Button>
          </AlertDescription>
        </Alert>
      ) : filtered.length === 0 ? (
        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <CheckCircle2 className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">
              {assignments.length === 0
                ? 'Пока нет назначенных заданий'
                : 'По выбранным фильтрам заданий нет'}
            </p>
            <p className="text-xs text-muted-foreground">
              {assignments.length === 0
                ? 'Загляни в раздел «Мои уроки», чтобы изучить материалы.'
                : 'Попробуй выбрать другое направление или статус.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((assignment) => {
            const statusMeta = ASSIGNMENT_STATUS_META[assignment.currentStatus];
            return (
              <li key={assignment.id}>
                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs">
                          {assignment.courseTitle}
                        </Badge>
                        <Badge className={`rounded-full px-3 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </Badge>
                        {assignment.latestVersion ? (
                          <span className="text-xs text-muted-foreground">
                            Версия {assignment.latestVersion}
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-2 text-base font-semibold text-foreground">
                        {assignment.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {assignment.lessonTitle} · Группа: {assignment.groupName}
                        {assignment.dueAt ? ` · Срок: ${formatRuDate(assignment.dueAt)}` : ''}
                      </p>
                    </div>

                    <Button
                      nativeButton={false}
                      render={<Link to={`/dashboard/assignments/${assignment.id}`} />}
                      variant={
                        assignment.currentStatus === 'NOT_SUBMITTED' ||
                        assignment.currentStatus === 'REVISION_REQUIRED'
                          ? 'default'
                          : 'outline'
                      }
                      className="h-11 shrink-0 rounded-xl px-5 font-medium"
                    >
                      {assignment.currentStatus === 'NOT_SUBMITTED'
                        ? 'Выполнить'
                        : assignment.currentStatus === 'REVISION_REQUIRED'
                          ? 'Отправить заново'
                          : 'Открыть'}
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
