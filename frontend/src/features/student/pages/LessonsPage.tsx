import { useState } from 'react';
import { ArrowRight, BookOpen, RefreshCw } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCourseLessons, useCourses } from '../hooks/useStudentQueries';
import { COURSE_VISUAL_META } from '../utils/courseMeta';

export function LessonsPage() {
  const { courseId: routeCourseId } = useParams<{ courseId?: string }>();
  const navigate = useNavigate();
  const coursesQuery = useCourses();
  const courses = coursesQuery.data ?? [];
  const [manualCourseId, setManualCourseId] = useState<string | undefined>(undefined);

  const selectedCourseId = routeCourseId ?? manualCourseId;
  const activeCourse =
    courses.find((course) => course.id === selectedCourseId) ?? courses[0];

  const lessonsQuery = useCourseLessons(activeCourse?.id);
  const lessons = (lessonsQuery.data ?? []).slice().sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Выбор направления" className="flex flex-wrap gap-2.5">
        {coursesQuery.isPending ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-11 w-36 rounded-xl" />
          ))
        ) : coursesQuery.error ? (
          <Alert variant="destructive" className="w-full">
            <AlertTitle>Не удалось загрузить курсы</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>{coursesQuery.error.message}</span>
              <Button size="sm" variant="outline" onClick={() => void coursesQuery.refetch()}>
                <RefreshCw data-icon="inline-start" />
                Повторить
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          courses.map((course) => {
            const visual = COURSE_VISUAL_META[course.slug];
            const Icon = visual.icon;
            const isSelected = activeCourse?.id === course.id;
            return (
              <Button
                key={course.id}
                type="button"
                variant={isSelected ? 'default' : 'outline'}
                className="h-11 rounded-xl px-4 text-sm font-medium"
                onClick={() => {
                  setManualCourseId(course.id);
                  if (routeCourseId) {
                    navigate(`/dashboard/courses/${course.id}`, { replace: true });
                  }
                }}
              >
                <Icon data-icon="inline-start" />
                {course.title}
              </Button>
            );
          })
        )}
      </section>

      {activeCourse ? (
        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl font-bold">{activeCourse.title}</CardTitle>
                <CardDescription className="mt-1">
                  {activeCourse.description}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="rounded-full px-3 py-1">
                Уроков: {lessons.length || activeCourse.lessonsCount}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {lessonsQuery.isPending ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
            ) : lessonsQuery.error ? (
              <Alert variant="destructive">
                <AlertDescription className="flex items-center justify-between gap-3">
                  <span>{lessonsQuery.error.message}</span>
                  <Button size="sm" variant="outline" onClick={() => void lessonsQuery.refetch()}>
                    Повторить
                  </Button>
                </AlertDescription>
              </Alert>
            ) : lessons.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border py-10 text-center">
                <BookOpen className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="text-sm font-medium text-foreground">Пока нет опубликованных уроков</p>
                <p className="text-xs text-muted-foreground">
                  Учитель скоро добавит уроки и материалы по этому направлению.
                </p>
              </div>
            ) : (
              <ol className="flex flex-col gap-3">
                {lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Card className="rounded-2xl border-border bg-background/60 shadow-none">
                      <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-sm font-bold text-primary">
                            {lesson.orderIndex}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{lesson.title}</p>
                            <p className="mt-0.5 text-sm text-muted-foreground">{lesson.summary}</p>
                          </div>
                        </div>
                        <Button
                          nativeButton={false}
                          render={<Link to={`/dashboard/lessons/${lesson.id}`} />}
                          className="h-11 shrink-0 rounded-xl px-5 font-medium"
                        >
                          Открыть урок
                          <ArrowRight data-icon="inline-end" />
                        </Button>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
