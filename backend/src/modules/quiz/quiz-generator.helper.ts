import { z } from 'zod';

const generatedQuestionSchema = z
  .object({
    prompt: z.string().trim().min(5).max(500),
    options: z.array(z.string().trim().min(1).max(240)).min(3).max(5),
    correctIndex: z.number().int().min(0).max(4),
    explanation: z.string().trim().min(3).max(600),
  })
  .refine((question) => question.correctIndex < question.options.length, {
    message: 'correctIndex must point to an existing option',
  });

export const generatedQuizPayloadSchema = z.object({
  canGenerate: z.boolean().default(true),
  reasonIfCannot: z.string().trim().max(300).optional(),
  title: z.string().trim().min(3).max(160).optional(),
  recommendation: z.string().trim().min(3).max(800).optional(),
  questions: z.array(generatedQuestionSchema).min(3).max(5).optional(),
});

export type GeneratedQuizPayload = z.infer<typeof generatedQuizPayloadSchema>;

export type QuizSourceMaterial = {
  courseTitle: string;
  lessonTitle: string;
  lessonSummary: string;
  publishedMaterials: Array<{ title: string; content: string }>;
  assignmentTitle: string;
  assignmentDescription: string;
  submissionAnswerText: string;
  extractedFileText: string | null;
  unreadableAttachmentNote: string | null;
};

export const SAFE_QUIZ_FAILED_MESSAGE =
  'Не удалось автоматически подготовить тест по этой работе. Попробуй повторить генерацию позже — твоё домашнее задание сохранено.';

export function buildQuizGenerationSystemPrompt(): string {
  return [
    'Ты — методист образовательной платформы Global Green Hub для детей от 7 лет.',
    'Твоя задача — составить короткий индивидуальный тест (3–5 вопросов с выбором ответа) для самопроверки ученика после сдачи домашнего задания.',
    'Строгие правила:',
    '- Язык: русский, понятный ребёнку от 7 лет, дружелюбный тон на «ты».',
    '- Вопросы должны быть строго связаны с темой урока, заданием и (если доступно) содержанием работы ученика.',
    '- НЕ выставляй официальных оценок и НЕ запрашивай/не упоминай персональные данные.',
    '- Если файл ученика нечитаем (например, фото/PDF без текста) и у тебя нет текста ответа, НЕ выдумывай содержание файла — опирайся только на подтверждённый материал урока и описание задания. Если даже по уроку и заданию недостаточно данных, верни canGenerate: false и понятную причину.',
    '- Отвечай ТОЛЬКО валидным JSON без пояснений вокруг него по следующей схеме:',
    '{',
    '  "canGenerate": true,',
    '  "reasonIfCannot": "",',
    '  "title": "Короткое название теста",',
    '  "recommendation": "Короткая поддерживающая рекомендация ученику (1–2 предложения)",',
    '  "questions": [',
    '    {',
    '      "prompt": "Текст вопроса?",',
    '      "options": ["Вариант 1", "Вариант 2", "Вариант 3"],',
    '      "correctIndex": 0,',
    '      "explanation": "Почему этот ответ верный"',
    '    }',
    '  ]',
    '}',
  ].join('\n');
}

export function buildQuizGenerationUserPrompt(
  source: QuizSourceMaterial,
): string {
  const sections: string[] = [
    `Предмет: ${source.courseTitle}`,
    `Урок: ${source.lessonTitle}`,
    `Описание урока: ${source.lessonSummary}`,
    `Домашнее задание: ${source.assignmentTitle}`,
    `Условие задания: ${source.assignmentDescription}`,
  ];

  if (source.publishedMaterials.length > 0) {
    const materialLines = source.publishedMaterials
      .slice(0, 5)
      .map(
        (material, idx) =>
          `${idx + 1}. ${material.title}: ${material.content.slice(0, 1200)}`,
      );
    sections.push(`Опубликованные материалы урока:\n${materialLines.join('\n')}`);
  }

  if (source.submissionAnswerText.trim()) {
    sections.push(
      `Текстовый ответ ученика:\n${source.submissionAnswerText.slice(0, 3000)}`,
    );
  }

  if (source.extractedFileText) {
    sections.push(
      `Текст из приложенного файла ученика:\n${source.extractedFileText.slice(0, 3000)}`,
    );
  } else if (source.unreadableAttachmentNote) {
    sections.push(`Примечание о вложении: ${source.unreadableAttachmentNote}`);
  }

  return sections.join('\n\n');
}

export function parseGeneratedQuizJson(rawText: string): GeneratedQuizPayload {
  const trimmed = rawText.trim();
  const fencedMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  const jsonText = fencedMatch ? fencedMatch[1] : trimmed;

  const parsed: unknown = JSON.parse(jsonText);
  return generatedQuizPayloadSchema.parse(parsed);
}
