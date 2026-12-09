import { useState } from 'react';
import { ArrowLeft, BookOpen, Download, MessageSquare, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { downloadStudentFile, type AssignmentListItem, type Submission } from '../api/studentApi';
import { HomeworkSubmissionForm } from '../components/HomeworkSubmissionForm';
import { useAssignmentDetails, useQuizBySubmission } from '../hooks/useStudentQueries';
import {
  ASSIGNMENT_STATUS_META,
  QUIZ_STATUS_META,
  formatFileSize,
  formatRuDate,
  formatRuDateTime,
} from '../utils/courseMeta';

function SubmissionQuizAction({ submissionId }: { submissionId: string }) {
  const quizQuery = useQuizBySubmission(submissionId);
  if (quizQuery.isPending) {
    return <Skeleton className="h-9 w-40 rounded-xl" />;
  }
  if (!quizQuery.data) return null;

  const quiz = quizQuery.data;
  const meta = QUIZ_STATUS_META[quiz.status];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge className={`rounded-full px-2.5 py-0.5 text-xs ${meta.badgeClass}`}>
        Тест: {meta.label}
      </Badge>
      <Button
        nativeButton={false}
        render={<Link to={`/dashboard/quizzes/${quiz.id}`} />}
        size="sm"
        variant="secondary"
        className="h-9 rounded-xl text-primary"
      >
        <Star data-icon="inline-start" />
        {quiz.latestAttempt ? `Тест (${quiz.latestAttempt.scorePercent}%)` : 'Открыть мини-тест'}
      </Button>
    </div>
  );
}

export function AssignmentDetailsPage() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const assignmentQuery = useAssignmentDetails(assignmentId);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);

  if (assignmentQuery.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-40 rounded-xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (assignmentQuery.error || !assignmentQuery.data) {
    return (
      <div className="flex flex-col gap-4">
        <Button
          nativeButton={false}
          render={<Link to="/dashboard/assignments" />}
          variant="outline"
          className="h-11 w-fit rounded-xl"
        >
          <ArrowLeft data-icon="inline-start" />
          Все задания
        </Button>
        <Alert variant="destructive">
          <AlertTitle>Не удалось загрузить задание</AlertTitle>
          <AlertDescription>
            {assignmentQuery.error?.message ?? 'Задание не найдено или недоступно.'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const assignment = assignmentQuery.data;
  const submissions = assignment.submissions.slice().sort((a, b) => b.version - a.version);
  const latestSubmission: Submission | undefined = submissions[0];
  const currentStatus: AssignmentListItem['currentStatus'] = latestSubmission
    ? latestSubmission.status
    : 'NOT_SUBMITTED';
  const statusMeta = ASSIGNMENT_STATUS_META[currentStatus];
  const canSubmit = currentStatus === 'NOT_SUBMITTED' || currentStatus === 'REVISION_REQUIRED';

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
          render={<Link to="/dashboard/assignments" />}
          variant="outline"
          className="h-11 rounded-xl"
        >
          <ArrowLeft data-icon="inline-start" />
          Все задания
        </Button>

        <Button
          nativeButton={false}
          render={<Link to={`/dashboard/lessons/${assignment.lessonId}`} />}
          variant="secondary"
          className="h-11 rounded-xl text-primary"
        >
          <BookOpen data-icon="inline-start" />
          К уроку
        </Button>
      </div>

      <Card className="rounded-2xl border-border bg-card shadow-none">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              {assignment.courseTitle}
            </Badge>
            <Badge className={`rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}>
              {statusMeta.label}
            </Badge>
            {assignment.dueAt ? (
              <span className="text-xs text-muted-foreground">
                Срок сдачи: {formatRuDate(assignment.dueAt)}
              </span>
            ) : null}
          </div>
          <CardTitle className="pt-2 text-2xl font-bold">{assignment.title}</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {assignment.lessonTitle} · Группа: {assignment.groupName}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
            {assignment.description}
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-lg font-bold">
            {currentStatus === 'REVISION_REQUIRED' ? 'Отправить доработку' : 'Загрузить решение'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <HomeworkSubmissionForm
            assignmentId={assignment.id}
            canSubmit={canSubmit}
            blockedReason={
              currentStatus === 'APPROVED'
                ? 'Эта работа уже принята учителем!'
                : 'Последняя версия уже отправлена и ожидает проверки.'
            }
          />
        </CardContent>
      </Card>

      <section aria-labelledby="submissions-history-heading" className="flex flex-col gap-3">
        <h2 id="submissions-history-heading" className="text-lg font-bold text-foreground">
          История отправок ({submissions.length})
        </h2>

        {downloadError ? (
          <Alert variant="destructive">
            <AlertDescription>{downloadError}</AlertDescription>
          </Alert>
        ) : null}

        {submissions.length === 0 ? (
          <Card className="rounded-2xl border-border bg-card shadow-none">
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Ты ещё не отправлял решение по этому заданию.
            </CardContent>
          </Card>
        ) : (
          submissions.map((submission) => {
            const subMeta = ASSIGNMENT_STATUS_META[submission.status];
            return (
              <Card key={submission.id} className="rounded-2xl border-border bg-card shadow-none">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="rounded-full px-3 py-0.5">
                        Версия {submission.version}
                      </Badge>
                      <Badge className={`rounded-full px-3 py-0.5 text-xs font-semibold ${subMeta.badgeClass}`}>
                        {subMeta.label}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatRuDateTime(submission.submittedAt)}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-4">
                  {submission.answerText ? (
                    <div className="rounded-xl bg-muted/50 p-3.5 text-sm whitespace-pre-line text-foreground">
                      {submission.answerText}
                    </div>
                  ) : null}

                  {submission.file ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {submission.file.originalName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(submission.file.sizeBytes)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-10 rounded-xl"
                        disabled={downloadingFileId === submission.file.id}
                        onClick={() =>
                          void handleDownload(submission.file!.id, submission.file!.originalName)
                        }
                      >
                        <Download data-icon="inline-start" />
                        {downloadingFileId === submission.file.id ? 'Скачиваем…' : 'Скачать'}
                      </Button>
                    </div>
                  ) : null}

                  {submission.review ? (
                    <Alert className="rounded-xl border-border bg-secondary/50">
                      <MessageSquare />
                      <AlertTitle>
                        Комментарий учителя ({formatRuDateTime(submission.review.reviewedAt)})
                      </AlertTitle>
                      <AlertDescription className="text-foreground">
                        {submission.review.comment}
                      </AlertDescription>
                    </Alert>
                  ) : null}

                  <SubmissionQuizAction submissionId={submission.id} />
                </CardContent>
              </Card>
            );
          })
        )}
      </section>
    </div>
  );
}
