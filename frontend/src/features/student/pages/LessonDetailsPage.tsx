import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  FileText,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { downloadStudentFile } from '../api/studentApi';
import { HomeworkSubmissionForm } from '../components/HomeworkSubmissionForm';
import { useAssignments, useLessonDetails } from '../hooks/useStudentQueries';
import { ASSIGNMENT_STATUS_META, formatFileSize, formatRuDate } from '../utils/courseMeta';

export function LessonDetailsPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const lessonQuery = useLessonDetails(lessonId);
  const assignmentsQuery = useAssignments();
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);

  if (lessonQuery.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-40 rounded-xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (lessonQuery.error || !lessonQuery.data) {
    return (
      <div className="flex flex-col gap-4">
        <Button
          nativeButton={false}
          render={<Link to="/dashboard/lessons" />}
          variant="outline"
          className="h-11 w-fit rounded-xl"
        >
          <ArrowLeft data-icon="inline-start" />
          Назад к урокам
        </Button>
        <Alert variant="destructive">
          <AlertTitle>Не удалось открыть урок</AlertTitle>
          <AlertDescription>
            {lessonQuery.error?.message ?? 'Урок не найден или недоступен.'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const lesson = lessonQuery.data;
  const studentAssignments = (assignmentsQuery.data ?? []).filter(
    (item) => item.lessonId === lesson.id,
  );
  const activeAssignment =
    lesson.assignments.find((item) => item.id === selectedAssignmentId) ??
    lesson.assignments[0] ??
    null;

  const activeAssignmentStatus = studentAssignments.find(
    (item) => item.id === activeAssignment?.id,
  )?.currentStatus;

  const canSubmit =
    activeAssignmentStatus === undefined ||
    activeAssignmentStatus === 'NOT_SUBMITTED' ||
    activeAssignmentStatus === 'REVISION_REQUIRED';

  async function handleDownload(fileId: string, filename: string) {
    setDownloadError(null);
    setDownloadingFileId(fileId);
    try {
      await downloadStudentFile(fileId, filename);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Не удалось скачать файл.');
    } finally {
      setDownloadingFileId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          nativeButton={false}
          render={<Link to={`/dashboard/courses/${lesson.courseId}`} />}
          variant="outline"
          className="h-11 rounded-xl"
        >
          <ArrowLeft data-icon="inline-start" />
          Назад к урокам
        </Button>

        <Button
          nativeButton={false}
          render={
            <Link
              to={`/dashboard/assistants?courseId=${lesson.courseId}&lessonId=${lesson.id}`}
            />
          }
          variant="secondary"
          className="h-11 rounded-xl text-primary"
        >
          <Sparkles data-icon="inline-start" />
          Спросить ИИ-помощника
        </Button>
      </div>

      <Card className="rounded-2xl border-border bg-card shadow-none">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              {lesson.courseTitle}
            </Badge>
            <Badge variant="outline" className="rounded-full px-3 py-1">
              Урок {lesson.orderIndex}
            </Badge>
          </div>
          <CardTitle className="pt-2 text-2xl font-bold">{lesson.title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed text-muted-foreground">
            {lesson.summary}
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="materials" className="flex flex-col gap-4">
        <TabsList className="h-12 w-full justify-start gap-1 rounded-2xl bg-card p-1.5 border border-border sm:w-fit">
          <TabsTrigger value="materials" className="h-9 rounded-xl px-4">
            <BookOpen data-icon="inline-start" />
            Материалы ({lesson.materials.length})
          </TabsTrigger>
          <TabsTrigger value="submit" className="h-9 rounded-xl px-4">
            <Upload data-icon="inline-start" />
            Загрузить ДЗ
          </TabsTrigger>
          <TabsTrigger value="assignments" className="h-9 rounded-xl px-4">
            <FileText data-icon="inline-start" />
            Мои ДЗ ({lesson.assignments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="materials" className="flex flex-col gap-4">
          {downloadError ? (
            <Alert variant="destructive">
              <AlertDescription>{downloadError}</AlertDescription>
            </Alert>
          ) : null}

          {lesson.materials.length === 0 ? (
            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                Учитель пока не опубликовал материалы к этому уроку.
              </CardContent>
            </Card>
          ) : (
            lesson.materials.map((material) => (
              <Card key={material.id} className="rounded-2xl border-border bg-card shadow-none">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">{material.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                    {material.content}
                  </p>
                  {material.file ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {material.file.originalName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(material.file.sizeBytes)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-10 rounded-xl"
                        disabled={downloadingFileId === material.file.id}
                        onClick={() =>
                          void handleDownload(material.file!.id, material.file!.originalName)
                        }
                      >
                        <Download data-icon="inline-start" />
                        {downloadingFileId === material.file.id ? 'Скачиваем…' : 'Скачать файл'}
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="submit" className="flex flex-col gap-4">
          {!activeAssignment ? (
            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                К этому уроку пока нет назначенных домашних заданий.
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                {lesson.assignments.length > 1 ? (
                  <div className="flex flex-wrap gap-2 pb-2">
                    {lesson.assignments.map((item) => (
                      <Button
                        key={item.id}
                        type="button"
                        size="sm"
                        variant={item.id === activeAssignment.id ? 'default' : 'outline'}
                        className="rounded-xl"
                        onClick={() => setSelectedAssignmentId(item.id)}
                      >
                        {item.title}
                      </Button>
                    ))}
                  </div>
                ) : null}
                <CardTitle className="text-lg font-semibold">{activeAssignment.title}</CardTitle>
                <CardDescription className="whitespace-pre-line text-sm text-muted-foreground">
                  {activeAssignment.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HomeworkSubmissionForm
                  assignmentId={activeAssignment.id}
                  canSubmit={canSubmit}
                  blockedReason={
                    activeAssignmentStatus === 'APPROVED'
                      ? 'Это задание уже принято учителем!'
                      : 'Решение уже отправлено и ожидает проверки учителя.'
                  }
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="assignments" className="flex flex-col gap-3">
          {lesson.assignments.length === 0 ? (
            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                Заданий для этого урока пока нет.
              </CardContent>
            </Card>
          ) : (
            lesson.assignments.map((assignment) => {
              const matched = studentAssignments.find((item) => item.id === assignment.id);
              const statusMeta = matched
                ? ASSIGNMENT_STATUS_META[matched.currentStatus]
                : ASSIGNMENT_STATUS_META.NOT_SUBMITTED;
              return (
                <Card key={assignment.id} className="rounded-2xl border-border bg-card shadow-none">
                  <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">{assignment.title}</p>
                        <Badge className={`rounded-full px-3 py-0.5 text-xs ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {assignment.description}
                      </p>
                      {assignment.dueAt ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Срок: {formatRuDate(assignment.dueAt)}
                        </p>
                      ) : null}
                    </div>
                    <Button
                      nativeButton={false}
                      render={<Link to={`/dashboard/assignments/${assignment.id}`} />}
                      variant="outline"
                      className="h-11 shrink-0 rounded-xl"
                    >
                      История и отправка
                      <ArrowRight data-icon="inline-end" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
