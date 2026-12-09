import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress, ProgressIndicator, ProgressTrack } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { HeroBanner } from '../components/HeroBanner';
import { useAssistants, useAssignments, useCourses } from '../hooks/useStudentQueries';
import {
  ASSIGNMENT_STATUS_META,
  ASSISTANT_VISUAL_META,
  COURSE_VISUAL_META,
} from '../utils/courseMeta';

export function StudentHomePage() {
  const coursesQuery = useCourses();
  const assignmentsQuery = useAssignments();
  const assistantsQuery = useAssistants();

  const courses = coursesQuery.data ?? [];
  const assignments = assignmentsQuery.data ?? [];
  const assistants = assistantsQuery.data ?? [];

  const nextActionAssignment =
    assignments.find((item) => item.currentStatus === 'REVISION_REQUIRED') ??
    assignments.find((item) => item.currentStatus === 'NOT_SUBMITTED');

  const continueTo = nextActionAssignment
    ? `/dashboard/lessons/${nextActionAssignment.lessonId}`
    : courses[0]
      ? `/dashboard/courses/${courses[0].id}`
      : '/dashboard/lessons';

  const recentAssignments = assignments.slice(0, 3);

  return (
    <div className="flex flex-col gap-7">
      <HeroBanner continueTo={continueTo} />

      <section aria-labelledby="courses-heading" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="courses-heading" className="text-xl font-bold tracking-[-0.01em] text-foreground">
            Мои направления
          </h2>
          {courses.length > 0 ? (
            <span className="text-sm text-muted-foreground">
              {courses.length} {courses.length === 1 ? 'курс' : courses.length < 5 ? 'курса' : 'курсов'}
            </span>
          ) : null}
        </div>

        {coursesQuery.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="rounded-2xl border-border bg-card">
                <CardContent className="flex flex-col gap-3 p-4">
                  <Skeleton className="h-28 w-full rounded-xl" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : coursesQuery.error ? (
          <Alert variant="destructive">
            <AlertTitle>Не удалось загрузить направления</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>{coursesQuery.error.message}</span>
              <Button size="sm" variant="outline" onClick={() => void coursesQuery.refetch()}>
                <RefreshCw data-icon="inline-start" />
                Повторить
              </Button>
            </AlertDescription>
          </Alert>
        ) : courses.length === 0 ? (
          <Card className="rounded-2xl border-border bg-card">
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Пока нет доступных направлений. Обратись к учителю, чтобы получить доступ к урокам.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course) => {
              const visual = COURSE_VISUAL_META[course.slug];
              const Icon = visual.icon;
              const courseAssignments = assignments.filter((item) => item.courseId === course.id);
              const approvedCount = courseAssignments.filter(
                (item) => item.currentStatus === 'APPROVED',
              ).length;
              const progressPercent =
                courseAssignments.length > 0
                  ? Math.round((approvedCount / courseAssignments.length) * 100)
                  : 0;

              return (
                <Card
                  key={course.id}
                  className="flex flex-col justify-between rounded-2xl border-border bg-card shadow-none"
                >
                  <CardContent className="flex flex-col gap-3.5 p-4">
                    <div
                      className={`grid h-28 w-full place-items-center rounded-xl ${visual.surfaceClass}`}
                      aria-hidden="true"
                    >
                      <Icon className="size-11 text-foreground/85" />
                    </div>

                    <div className="flex flex-col gap-1">
                      <h3 className="text-base font-semibold text-foreground">{course.title}</h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {course.description || visual.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5 pt-1">
                      <Progress value={progressPercent} aria-label={`Прогресс по курсу ${course.title}`}>
                        <ProgressTrack className="h-1.5 bg-muted">
                          <ProgressIndicator className={visual.progressClass} />
                        </ProgressTrack>
                      </Progress>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {courseAssignments.length > 0
                            ? `${progressPercent}% пройдено`
                            : 'Нет заданий'}
                        </span>
                        <span>Уроков: {course.lessonsCount}</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="px-4 pt-0 pb-4">
                    <Button
                      nativeButton={false}
                      render={<Link to={`/dashboard/courses/${course.id}`} />}
                      variant="ghost"
                      className={`h-11 w-full rounded-xl text-sm font-medium ${visual.buttonClass}`}
                    >
                      Открыть урок
                      <ArrowRight data-icon="inline-end" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col justify-between rounded-2xl border-border bg-card shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold text-foreground">Мои задания</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {assignmentsQuery.isPending ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            ) : assignmentsQuery.error ? (
              <Alert variant="destructive">
                <AlertDescription>{assignmentsQuery.error.message}</AlertDescription>
              </Alert>
            ) : recentAssignments.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                Пока нет назначенных заданий. Выбери урок, чтобы посмотреть материалы.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {recentAssignments.map((assignment) => {
                  const statusMeta = ASSIGNMENT_STATUS_META[assignment.currentStatus];
                  return (
                    <li key={assignment.id} className="py-3 first:pt-1 last:pb-1">
                      <Link
                        to={`/dashboard/assignments/${assignment.id}`}
                        className="group flex items-center justify-between gap-3 rounded-xl p-1.5 transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                            {assignment.title}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {assignment.courseTitle} · {assignment.lessonTitle}
                          </p>
                        </div>
                        <Badge className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>

          <CardFooter className="pt-2">
            <Button
              nativeButton={false}
              render={<Link to="/dashboard/assignments" />}
              variant="outline"
              className="h-11 rounded-full border-border px-5 text-sm font-medium"
            >
              Все задания
              <ArrowRight data-icon="inline-end" />
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between rounded-2xl border-border bg-card shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold text-foreground">Твои ИИ-друзья</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {assistantsQuery.isPending ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            ) : assistantsQuery.error ? (
              <Alert variant="destructive">
                <AlertDescription>
                  Помощники временно недоступны: {assistantsQuery.error.message}
                </AlertDescription>
              </Alert>
            ) : assistants.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                Помощники скоро появятся.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {assistants.map((assistant) => {
                  const visual = ASSISTANT_VISUAL_META[assistant.id];
                  const Icon = visual.icon;
                  return (
                    <li
                      key={assistant.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid size-11 shrink-0 place-items-center rounded-xl ${visual.badgeClass}`}
                          aria-hidden="true"
                        >
                          <Icon className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {assistant.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {assistant.specialty || visual.shortHint}
                          </p>
                        </div>
                      </div>
                      <Button
                        nativeButton={false}
                        render={<Link to={`/dashboard/assistants?assistant=${assistant.id}`} />}
                        variant="secondary"
                        className="h-10 shrink-0 rounded-xl px-4 text-sm font-medium text-primary hover:bg-secondary/80"
                      >
                        Спросить
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
