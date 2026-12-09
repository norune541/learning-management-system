import { useRef, useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, FileUp, LoaderCircle, Paperclip, Send, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { createSubmissionSchema, type CreateSubmissionDto } from '@ktech/shared';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { uploadFileSchema } from '../api/studentApi';
import { useSubmitHomework, useUploadFile } from '../hooks/useStudentQueries';
import { formatFileSize } from '../utils/courseMeta';

type HomeworkSubmissionFormProps = {
  assignmentId: string;
  canSubmit: boolean;
  blockedReason?: string;
};

export function HomeworkSubmissionForm({
  assignmentId,
  canSubmit,
  blockedReason,
}: HomeworkSubmissionFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const uploadFile = useUploadFile();
  const submitHomework = useSubmitHomework(assignmentId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof createSubmissionSchema>, unknown, CreateSubmissionDto>({
    resolver: zodResolver(createSubmissionSchema),
    defaultValues: {
      answerText: '',
      fileId: undefined,
    },
  });

  const isBusy = uploadFile.isPending || submitHomework.isPending;

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setSubmittedNotice(false);
    if (!file) return;

    const parsed = uploadFileSchema.safeParse(file);
    if (!parsed.success) {
      setFileError(parsed.error.issues[0]?.message ?? 'Неподходящий файл.');
      setSelectedFile(null);
      setValue('fileId', undefined);
      event.target.value = '';
      return;
    }

    setFileError(null);
    setSelectedFile(file);

    try {
      const uploaded = await uploadFile.mutateAsync(file);
      setValue('fileId', uploaded.id, { shouldValidate: true });
    } catch (err) {
      setSelectedFile(null);
      setValue('fileId', undefined);
      setFileError(err instanceof Error ? err.message : 'Не удалось загрузить файл.');
    }
  }

  function clearSelectedFile() {
    setSelectedFile(null);
    setFileError(null);
    setValue('fileId', undefined, { shouldValidate: true });
    setFileInputKey((prev) => prev + 1);
  }

  async function onSubmit(values: CreateSubmissionDto) {
    setSubmittedNotice(false);
    await submitHomework.mutateAsync(values);
    reset({ answerText: '', fileId: undefined });
    setSelectedFile(null);
    setFileError(null);
    setFileInputKey((prev) => prev + 1);
    setSubmittedNotice(true);
  }

  if (!canSubmit) {
    return (
      <Alert className="rounded-2xl border-border bg-muted/50">
        <AlertTitle>Отправка сейчас недоступна</AlertTitle>
        <AlertDescription>
          {blockedReason || 'Текущая версия работы уже отправлена на проверку или принята учителем.'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
      {submittedNotice ? (
        <Alert className="rounded-2xl border-border bg-status-approved text-status-approved-foreground">
          <CheckCircle2 />
          <AlertTitle>Работа отправлена!</AlertTitle>
          <AlertDescription className="text-status-approved-foreground/90">
            Учитель увидит твоё решение, а ИИ уже готовит мини-тест по этой теме.
          </AlertDescription>
        </Alert>
      ) : null}

      {submitHomework.error ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{submitHomework.error.message}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.answerText)}>
          <FieldLabel htmlFor={`answer-text-${assignmentId}`}>Твой ответ</FieldLabel>
          <Textarea
            {...register('answerText')}
            id={`answer-text-${assignmentId}`}
            rows={4}
            disabled={isBusy}
            placeholder="Опиши решение своими словами или расскажи, что получилось..."
            aria-invalid={Boolean(errors.answerText)}
          />
          <FieldDescription>
            Можно написать текст, прикрепить файл или сделать и то, и другое.
          </FieldDescription>
          <FieldError>{errors.answerText?.message}</FieldError>
        </Field>

        <Field data-invalid={Boolean(fileError || errors.fileId)}>
          <FieldLabel htmlFor={`homework-file-${assignmentId}`}>Файл с решением</FieldLabel>
          <div className="flex flex-wrap items-center gap-3">
            <input
              key={fileInputKey}
              ref={fileInputRef}
              id={`homework-file-${assignmentId}`}
              type="file"
              accept=".pdf,.docx,.png,.jpg,.jpeg,.txt,.ino"
              disabled={isBusy}
              onChange={handleFileSelect}
              className="sr-only"
            />
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              className="h-11 rounded-xl"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadFile.isPending ? (
                <LoaderCircle className="animate-spin" data-icon="inline-start" />
              ) : (
                <FileUp data-icon="inline-start" />
              )}
              {uploadFile.isPending ? 'Загружаем файл…' : 'Выбрать файл'}
            </Button>

            {selectedFile ? (
              <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs">
                <Paperclip className="size-3.5 text-primary" aria-hidden="true" />
                <span className="max-w-48 truncate font-medium text-foreground">
                  {selectedFile.name}
                </span>
                <span className="text-muted-foreground">({formatFileSize(selectedFile.size)})</span>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Удалить выбранный файл"
                  disabled={isBusy}
                  onClick={clearSelectedFile}
                >
                  <X />
                </Button>
              </div>
            ) : null}
          </div>
          <FieldDescription>
            Поддерживаются PDF, DOCX, PNG, JPEG, TXT, INO (до 20 МБ).
          </FieldDescription>
          <FieldError>{fileError || errors.fileId?.message}</FieldError>
        </Field>
      </FieldGroup>

      <div className="pt-1">
        <Button type="submit" disabled={isBusy} className="h-12 rounded-xl px-6 font-semibold">
          {submitHomework.isPending ? (
            <LoaderCircle className="animate-spin" data-icon="inline-start" />
          ) : (
            <Send data-icon="inline-start" />
          )}
          {submitHomework.isPending ? 'Отправляем…' : 'Отправить решение'}
        </Button>
      </div>
    </form>
  );
}
