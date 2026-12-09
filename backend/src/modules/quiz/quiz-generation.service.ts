import { Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';
import * as mammoth from 'mammoth';
import type { ReadStream } from 'node:fs';
import * as path from 'node:path';
import { extractText } from 'unpdf';
import { env } from '../../config/env.js';
import { ClaudeMessageAdapter } from '../claude/claudeMessageAdapter.js';
import { FileStorageService } from '../files/file-storage.service.js';
import { QuizDao } from './quiz.dao.js';
import {
  buildQuizGenerationSystemPrompt,
  buildQuizGenerationUserPrompt,
  parseGeneratedQuizJson,
  SAFE_QUIZ_FAILED_MESSAGE,
} from './quiz-generator.helper.js';

const MAX_TEXT_FILE_BYTES = 32 * 1024;
const MAX_EXTRACTED_TEXT_CHARS = 12_000;
const TEXT_EXTENSIONS = new Set(['.txt', '.ino']);
const PARSABLE_EXTENSIONS = new Set(['.txt', '.ino', '.pdf', '.docx']);

@Injectable()
export class QuizGenerationService implements OnModuleDestroy {
  private readonly logger = new Logger(QuizGenerationService.name);
  private readonly inFlight = new Set<string>();
  private readonly pendingTimers = new Set<NodeJS.Timeout>();
  private destroyed = false;

  constructor(
    private readonly quizDao: QuizDao,
    private readonly claude: ClaudeMessageAdapter,
    private readonly storage: FileStorageService,
  ) {}

  onModuleDestroy(): void {
    this.destroyed = true;
    for (const timer of this.pendingTimers) {
      clearTimeout(timer);
    }
    this.pendingTimers.clear();
  }

  async enqueueForSubmission(submissionId: string): Promise<string> {
    const quiz = await this.quizDao.upsertGeneratingQuiz(submissionId);
    this.scheduleBackgroundGeneration(quiz.id, submissionId);
    return quiz.id;
  }

  private scheduleBackgroundGeneration(
    quizId: string,
    submissionId: string,
  ): void {
    if (this.destroyed || this.inFlight.has(quizId)) {
      return;
    }

    const timer = setTimeout(() => {
      this.pendingTimers.delete(timer);
      void this.runSafely(quizId, submissionId);
    }, 0);
    timer.unref?.();
    this.pendingTimers.add(timer);
  }

  private async runSafely(quizId: string, submissionId: string): Promise<void> {
    if (this.destroyed || this.inFlight.has(quizId)) {
      return;
    }
    this.inFlight.add(quizId);

    try {
      await this.processGeneration(quizId, submissionId);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown error';
      this.logger.warn(`Quiz generation failed for ${quizId}: ${reason}`);
      try {
        await this.quizDao.markQuizFailed(quizId, SAFE_QUIZ_FAILED_MESSAGE);
      } catch (dbError) {
        const dbReason =
          dbError instanceof Error ? dbError.message : 'Unknown DB error';
        this.logger.error(
          `Failed to mark quiz ${quizId} as FAILED: ${dbReason}`,
        );
      }
    } finally {
      this.inFlight.delete(quizId);
    }
  }

  private async processGeneration(
    quizId: string,
    submissionId: string,
  ): Promise<void> {
    const context =
      await this.quizDao.findSubmissionGenerationContext(submissionId);
    if (!context) {
      await this.quizDao.markQuizFailed(quizId, SAFE_QUIZ_FAILED_MESSAGE);
      return;
    }

    const { extractedFileText, unreadableAttachmentNote } =
      await this.extractAttachmentContext(context.file);

    const userPrompt = buildQuizGenerationUserPrompt({
      courseTitle: context.assignment.lesson.course.title,
      lessonTitle: context.assignment.lesson.title,
      lessonSummary: context.assignment.lesson.summary,
      publishedMaterials: context.assignment.lesson.materials,
      assignmentTitle: context.assignment.title,
      assignmentDescription: context.assignment.description,
      submissionAnswerText: context.answerText,
      extractedFileText,
      unreadableAttachmentNote,
    });

    const rawReply = await this.claude.sendConversation({
      systemPrompt: buildQuizGenerationSystemPrompt(),
      messages: [{ role: 'user', content: userPrompt }],
      maxTokens: 2048,
    });

    const generated = parseGeneratedQuizJson(rawReply);

    if (!generated.canGenerate) {
      const reason =
        generated.reasonIfCannot?.trim() ||
        'Недостаточно данных в материале для создания теста.';
      await this.quizDao.markQuizFailed(quizId, reason);
      return;
    }

    if (
      !generated.title ||
      !generated.recommendation ||
      !generated.questions ||
      generated.questions.length < 3
    ) {
      await this.quizDao.markQuizFailed(quizId, SAFE_QUIZ_FAILED_MESSAGE);
      return;
    }

    await this.quizDao.saveGeneratedQuiz(quizId, {
      title: generated.title,
      recommendation: generated.recommendation,
      questions: generated.questions,
    });
  }

  private async extractAttachmentContext(
    file: {
      storageKey: string;
      originalName: string;
      mimeType: string;
    } | null,
  ): Promise<{
    extractedFileText: string | null;
    unreadableAttachmentNote: string | null;
  }> {
    if (!file) {
      return { extractedFileText: null, unreadableAttachmentNote: null };
    }

    const ext = path.posix.extname(file.originalName).toLowerCase();
    if (!PARSABLE_EXTENSIONS.has(ext)) {
      return {
        extractedFileText: null,
        unreadableAttachmentNote: `Ученик прикрепил файл формата ${ext || file.mimeType}, текст которого не извлекается автоматически.`,
      };
    }

    try {
      const stream = await this.storage.openReadStream(file.storageKey);
      const maxBytes = TEXT_EXTENSIONS.has(ext)
        ? MAX_TEXT_FILE_BYTES
        : env.MAX_FILE_SIZE_BYTES;
      const buffer = await this.readStreamBuffer(stream, maxBytes);
      const text = (await this.extractTextByExtension(ext, buffer))
        .trim()
        .slice(0, MAX_EXTRACTED_TEXT_CHARS);

      return {
        extractedFileText: text.length > 0 ? text : null,
        unreadableAttachmentNote:
          text.length > 0
            ? null
            : 'Не удалось извлечь текст из приложенного файла (возможно, он пустой или содержит только изображения).',
      };
    } catch {
      return {
        extractedFileText: null,
        unreadableAttachmentNote:
          'Не удалось прочитать приложенный файл, используй подтверждённый материал урока.',
      };
    }
  }

  private async extractTextByExtension(
    ext: string,
    buffer: Buffer,
  ): Promise<string> {
    if (ext === '.pdf') {
      const { text } = await extractText(new Uint8Array(buffer), {
        mergePages: true,
      });
      return text;
    }
    if (ext === '.docx') {
      const { value } = await mammoth.extractRawText({ buffer });
      return value;
    }
    return buffer.toString('utf8');
  }

  private readStreamBuffer(
    stream: ReadStream,
    maxBytes: number,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      let totalBytes = 0;
      let settled = false;

      const finish = () => {
        if (!settled) {
          settled = true;
          resolve(Buffer.concat(chunks));
        }
      };

      stream.on('data', (chunk: string | Buffer) => {
        const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
        const remaining = maxBytes - totalBytes;
        if (remaining > 0) {
          chunks.push(buf.subarray(0, remaining));
          totalBytes += Math.min(buf.length, remaining);
        }
        if (totalBytes >= maxBytes) {
          stream.destroy();
          finish();
        }
      });

      stream.on('end', finish);
      stream.on('close', finish);
      stream.on('error', (error: Error) => {
        if (!settled) {
          settled = true;
          reject(error);
        }
      });
    });
  }
}
