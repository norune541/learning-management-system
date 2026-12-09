import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Info,
  LoaderCircle,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  SquareX,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import {
  assistantTypeSchema,
  createChatSchema,
  sendChatMessageSchema,
  type AssistantTypeDto,
  type CreateChatDto,
  type SendChatMessageDto,
} from '@ktech/shared';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  useAssistantChats,
  useAssistants,
  useChatDetails,
  useCloseAssistantChat,
  useCreateAssistantChat,
  useSendChatMessage,
} from '../hooks/useStudentQueries';
import { ASSISTANT_VISUAL_META, formatRuDateTime } from '../utils/courseMeta';

export function AssistantsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialAssistantParam = assistantTypeSchema.safeParse(searchParams.get('assistant'));
  const courseIdParam = searchParams.get('courseId') ?? undefined;
  const lessonIdParam = searchParams.get('lessonId') ?? undefined;
  const initialChatId = searchParams.get('chatId') ?? undefined;

  const [manualChatId, setManualChatId] = useState<string | undefined>(undefined);
  const [safetyBlockedNotice, setSafetyBlockedNotice] = useState(false);

  const assistantsQuery = useAssistants();
  const chatsQuery = useAssistantChats();

  const assistants = assistantsQuery.data ?? [];
  const chats = useMemo(() => chatsQuery.data ?? [], [chatsQuery.data]);
  const selectedChatId =
    manualChatId ?? initialChatId ?? (!initialAssistantParam.success ? chats[0]?.id : undefined);

  const chatDetailsQuery = useChatDetails(selectedChatId);
  const createChat = useCreateAssistantChat();
  const sendMessage = useSendChatMessage(selectedChatId ?? '');
  const closeChat = useCloseAssistantChat(selectedChatId ?? '');

  const messageForm = useForm<SendChatMessageDto>({
    resolver: zodResolver(sendChatMessageSchema),
    defaultValues: { text: '' },
  });

  async function handleStartChat(assistantId: AssistantTypeDto) {
    setSafetyBlockedNotice(false);
    const payload: CreateChatDto = {
      assistant: assistantId,
      ...(courseIdParam ? { courseId: courseIdParam } : {}),
      ...(lessonIdParam ? { lessonId: lessonIdParam } : {}),
    };
    const parsed = createChatSchema.safeParse(payload);
    if (!parsed.success) return;

    const created = await createChat.mutateAsync(parsed.data);
    setManualChatId(created.id);
    setSearchParams({ chatId: created.id }, { replace: true });
  }

  async function handleSendMessage(values: SendChatMessageDto) {
    if (!selectedChatId) return;
    setSafetyBlockedNotice(false);
    const response = await sendMessage.mutateAsync(values);
    if (response.safetyBlocked) {
      setSafetyBlockedNotice(true);
    }
    messageForm.reset({ text: '' });
  }

  const activeChat = chatDetailsQuery.data;
  const activeAssistantMeta = activeChat
    ? assistants.find((item) => item.id === activeChat.assistant)
    : undefined;

  return (
    <div className="flex flex-col gap-6">
      {assistantsQuery.error ? (
        <Alert variant="destructive">
          <AlertTitle>ИИ-помощники временно недоступны</AlertTitle>
          <AlertDescription>
            {assistantsQuery.error.message} Если вопрос срочный, обратись к своему учителю.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {assistantsQuery.isPending
            ? Array.from({ length: 2 }).map((_, index) => (
                <Skeleton key={index} className="h-44 w-full rounded-2xl" />
              ))
            : assistants.map((assistant) => {
                const visual = ASSISTANT_VISUAL_META[assistant.id];
                const Icon = visual.icon;
                return (
                  <Card key={assistant.id} className="rounded-2xl border-border bg-card shadow-none">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`grid size-12 shrink-0 place-items-center rounded-2xl ${visual.badgeClass}`}
                            aria-hidden="true"
                          >
                            <Icon className="size-6" />
                          </span>
                          <div>
                            <CardTitle className="text-lg font-bold">{assistant.name}</CardTitle>
                            <CardDescription className="text-xs font-medium text-primary">
                              {assistant.specialty}
                            </CardDescription>
                          </div>
                        </div>
                        <Button
                          type="button"
                          disabled={createChat.isPending}
                          className="h-10 shrink-0 rounded-xl px-4 text-sm font-medium"
                          onClick={() => void handleStartChat(assistant.id)}
                        >
                          <MessageSquarePlus data-icon="inline-start" />
                          Новый чат
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                      <p className="text-sm text-foreground">{assistant.description}</p>
                      <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                        <span>{assistant.aiNotice}</span>
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
        </div>
      )}

      {createChat.error ? (
        <Alert variant="destructive">
          <AlertDescription>{createChat.error.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card className="h-fit rounded-2xl border-border bg-card shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">Мои диалоги</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {chatsQuery.isPending ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            ) : chatsQuery.error ? (
              <Alert variant="destructive">
                <AlertDescription>{chatsQuery.error.message}</AlertDescription>
              </Alert>
            ) : chats.length === 0 ? (
              <p className="py-4 text-xs text-muted-foreground">
                Диалогов пока нет. Нажми «Новый чат» у Дианы или Иксика, чтобы задать вопрос.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {chats.map((chat) => {
                  const isSelected = chat.id === selectedChatId;
                  const visual = ASSISTANT_VISUAL_META[chat.assistant];
                  const Icon = visual.icon;
                  return (
                    <li key={chat.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSafetyBlockedNotice(false);
                          setManualChatId(chat.id);
                          setSearchParams({ chatId: chat.id }, { replace: true });
                        }}
                        className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                          isSelected
                            ? 'border-primary bg-secondary/70'
                            : 'border-border bg-background/40 hover:bg-muted/60'
                        }`}
                      >
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-lg ${visual.badgeClass}`}
                          aria-hidden="true"
                        >
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {chat.title}
                            </span>
                            {chat.status === 'CLOSED' ? (
                              <Badge variant="outline" className="shrink-0 text-[10px]">
                                Закрыт
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {chat.assistant === 'DIANA' ? 'Диана' : 'Иксик'}
                            {chat.courseTitle ? ` · ${chat.courseTitle}` : ''}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="flex min-h-[420px] flex-col justify-between rounded-2xl border-border bg-card shadow-none">
          {!selectedChatId ? (
            <CardContent className="grid flex-1 place-items-center py-12 text-center">
              <div className="flex max-w-sm flex-col items-center gap-3">
                <p className="text-base font-semibold text-foreground">Выбери диалог или начни новый</p>
                <p className="text-sm text-muted-foreground">
                  Диана помогает с идеями и объяснением тем, а Иксик подсказывает по Arduino и
                  алгоритмам.
                </p>
              </div>
            </CardContent>
          ) : chatDetailsQuery.isPending ? (
            <CardContent className="flex flex-col gap-3 p-6">
              <Skeleton className="h-10 w-1/2 rounded-xl" />
              <Skeleton className="h-24 w-3/4 rounded-xl" />
              <Skeleton className="ml-auto h-20 w-2/3 rounded-xl" />
            </CardContent>
          ) : chatDetailsQuery.error || !activeChat ? (
            <CardContent className="p-6">
              <Alert variant="destructive">
                <AlertTitle>Не удалось загрузить диалог</AlertTitle>
                <AlertDescription>
                  {chatDetailsQuery.error?.message ?? 'Диалог не найден.'}
                </AlertDescription>
              </Alert>
            </CardContent>
          ) : (
            <>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-lg font-bold">{activeChat.title}</CardTitle>
                      <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs">
                        {activeChat.assistant === 'DIANA' ? 'Диана (ИИ)' : 'Иксик (ИИ)'}
                      </Badge>
                      {activeChat.status === 'CLOSED' ? (
                        <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs">
                          Диалог завершён
                        </Badge>
                      ) : null}
                    </div>
                    <CardDescription className="mt-1 text-xs">
                      {activeChat.courseTitle ? `${activeChat.courseTitle}` : 'Общий вопрос'}
                      {activeChat.lessonTitle ? ` · ${activeChat.lessonTitle}` : ''}
                    </CardDescription>
                  </div>

                  {activeChat.status === 'ACTIVE' ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={closeChat.isPending}
                      className="h-10 rounded-xl"
                      onClick={() => void closeChat.mutateAsync()}
                    >
                      <SquareX data-icon="inline-start" />
                      Завершить диалог
                    </Button>
                  ) : null}
                </div>

                {activeAssistantMeta ? (
                  <p className="mt-2 rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                    {activeAssistantMeta.aiNotice}
                  </p>
                ) : null}
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-3 py-5">
                {activeChat.messages.length === 0 ? (
                  <p className="my-auto text-center text-sm text-muted-foreground">
                    Напиши свой вопрос ниже — помощник ответит понятными шагами.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {activeChat.messages.map((message) => {
                      const isStudent = message.sender === 'STUDENT';
                      return (
                        <div
                          key={message.id}
                          className={`flex flex-col gap-1 ${
                            isStudent ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                              isStudent
                                ? 'bg-primary text-primary-foreground'
                                : 'border border-border bg-muted/50 text-foreground'
                            }`}
                          >
                            {message.text}
                          </div>
                          <span className="px-1 text-[11px] text-muted-foreground">
                            {isStudent
                              ? 'Ты'
                              : activeChat.assistant === 'DIANA'
                                ? 'Диана'
                                : 'Иксик'}{' '}
                            · {formatRuDateTime(message.createdAt)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {safetyBlockedNotice ? (
                  <Alert className="rounded-xl border-border bg-status-submitted text-status-submitted-foreground">
                    <ShieldAlert />
                    <AlertDescription>
                      Помни о безопасности: не делись личными данными (телефоном, адресом) и
                      задавай вопросы только по учёбе.
                    </AlertDescription>
                  </Alert>
                ) : null}

                {sendMessage.error ? (
                  <Alert variant="destructive" role="alert">
                    <AlertDescription>
                      {sendMessage.error.message} Если ИИ сейчас недоступен, обратись к своему
                      учителю.
                    </AlertDescription>
                  </Alert>
                ) : null}
              </CardContent>

              <div className="border-t border-border p-4">
                {activeChat.status === 'CLOSED' ? (
                  <p className="text-center text-xs text-muted-foreground">
                    Этот диалог завершён. Чтобы задать новый вопрос, открой новый чат выше.
                  </p>
                ) : (
                  <form
                    className="flex flex-col gap-3"
                    noValidate
                    onSubmit={messageForm.handleSubmit(handleSendMessage)}
                  >
                    <FieldGroup className="gap-2">
                      <Field data-invalid={Boolean(messageForm.formState.errors.text)}>
                        <FieldLabel htmlFor="assistant-message-input" className="sr-only">
                          Сообщение помощнику
                        </FieldLabel>
                        <Textarea
                          {...messageForm.register('text')}
                          id="assistant-message-input"
                          rows={2}
                          disabled={sendMessage.isPending}
                          placeholder="Напиши вопрос (не сообщай личные данные)..."
                          aria-invalid={Boolean(messageForm.formState.errors.text)}
                        />
                        <FieldError>{messageForm.formState.errors.text?.message}</FieldError>
                      </Field>
                    </FieldGroup>
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        disabled={sendMessage.isPending}
                        className="h-11 rounded-xl px-5 font-medium"
                      >
                        {sendMessage.isPending ? (
                          <LoaderCircle className="animate-spin" data-icon="inline-start" />
                        ) : (
                          <Send data-icon="inline-start" />
                        )}
                        {sendMessage.isPending ? 'Думает…' : 'Спросить'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
