import type { CourseSlugDto, QuizStatusDto } from '@ktech/shared';
import type {
  QuizAttemptDto,
  QuizAttemptQuestionResultDto,
  QuizDetailsDto,
  QuizSummaryDto,
  TeacherQuizSummaryDto,
} from '../dto/quiz.dto.js';

type StoredAnswer = {
  questionId: string;
  selectedIndex: number;
};

type QuestionRecord = {
  id: string;
  orderIndex: number;
  prompt: string;
  options: unknown;
  correctIndex: number;
  explanation: string;
};

type AttemptRecord = {
  id: string;
  answers: unknown;
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  recommendation: string;
  completedAt: Date;
};

type QuizBaseRecord = {
  id: string;
  submissionId: string;
  status: QuizStatusDto;
  title: string;
  errorMessage: string | null;
  generatedAt: Date | null;
  submission: {
    id: string;
    studentId: string;
    version: number;
    student: {
      id: string;
      login: string;
      firstName: string | null;
      lastName: string | null;
    };
    assignment: {
      id: string;
      title: string;
      groupId: string;
      group: { id: string; name: string };
      lesson: {
        id: string;
        title: string;
        courseId: string;
        course: { id: string; slug: CourseSlugDto; title: string };
      };
    };
  };
};

export function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string');
}

function isStoredAnswer(item: unknown): item is StoredAnswer {
  if (typeof item !== 'object' || item === null) {
    return false;
  }
  const candidate: { questionId?: unknown; selectedIndex?: unknown } = item;
  return (
    typeof candidate.questionId === 'string' &&
    typeof candidate.selectedIndex === 'number'
  );
}

function toStoredAnswers(value: unknown): StoredAnswer[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(isStoredAnswer);
}

export function toQuizSummaryDto(
  quiz: QuizBaseRecord & {
    _count: { questions: number };
    attempts: Array<{ scorePercent: number; completedAt: Date }>;
  },
): QuizSummaryDto {
  const latest = quiz.attempts[0];
  return {
    id: quiz.id,
    submissionId: quiz.submissionId,
    submissionVersion: quiz.submission.version,
    assignmentId: quiz.submission.assignment.id,
    assignmentTitle: quiz.submission.assignment.title,
    courseId: quiz.submission.assignment.lesson.course.id,
    courseSlug: quiz.submission.assignment.lesson.course.slug,
    courseTitle: quiz.submission.assignment.lesson.course.title,
    lessonTitle: quiz.submission.assignment.lesson.title,
    status: quiz.status,
    title: quiz.title,
    questionsCount: quiz._count.questions,
    errorMessage: quiz.errorMessage,
    generatedAt: quiz.generatedAt,
    latestScorePercent: latest ? latest.scorePercent : null,
    latestCompletedAt: latest ? latest.completedAt : null,
  };
}

export function toTeacherQuizSummaryDto(
  quiz: QuizBaseRecord & {
    _count: { questions: number };
    attempts: Array<{ scorePercent: number; completedAt: Date }>;
  },
): TeacherQuizSummaryDto {
  return {
    ...toQuizSummaryDto(quiz),
    studentId: quiz.submission.student.id,
    studentLogin: quiz.submission.student.login,
    studentFirstName: quiz.submission.student.firstName,
    studentLastName: quiz.submission.student.lastName,
    groupName: quiz.submission.assignment.group.name,
  };
}

export function toQuizAttemptDto(
  attempt: AttemptRecord,
  questions: QuestionRecord[],
): QuizAttemptDto {
  const answerMap = new Map(
    toStoredAnswers(attempt.answers).map((item) => [
      item.questionId,
      item.selectedIndex,
    ]),
  );

  const results: QuizAttemptQuestionResultDto[] = questions.map((question) => {
    const selectedIndex = answerMap.get(question.id) ?? -1;
    return {
      questionId: question.id,
      orderIndex: question.orderIndex,
      prompt: question.prompt,
      options: toStringArray(question.options),
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect: selectedIndex === question.correctIndex,
      explanation: question.explanation,
    };
  });

  return {
    id: attempt.id,
    correctCount: attempt.correctCount,
    totalQuestions: attempt.totalQuestions,
    scorePercent: attempt.scorePercent,
    recommendation: attempt.recommendation,
    completedAt: attempt.completedAt,
    results,
  };
}

export function toQuizDetailsDto(
  quiz: QuizBaseRecord & {
    recommendation: string;
    questions: QuestionRecord[];
    attempts: AttemptRecord[];
  },
): QuizDetailsDto {
  const latest = quiz.attempts[0] ?? null;

  return {
    id: quiz.id,
    submissionId: quiz.submissionId,
    submissionVersion: quiz.submission.version,
    assignmentId: quiz.submission.assignment.id,
    assignmentTitle: quiz.submission.assignment.title,
    courseId: quiz.submission.assignment.lesson.course.id,
    courseSlug: quiz.submission.assignment.lesson.course.slug,
    courseTitle: quiz.submission.assignment.lesson.course.title,
    lessonTitle: quiz.submission.assignment.lesson.title,
    status: quiz.status,
    title: quiz.title,
    questionsCount: quiz.questions.length,
    errorMessage: quiz.errorMessage,
    generatedAt: quiz.generatedAt,
    latestScorePercent: latest ? latest.scorePercent : null,
    latestCompletedAt: latest ? latest.completedAt : null,
    recommendation: quiz.recommendation,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      orderIndex: question.orderIndex,
      prompt: question.prompt,
      options: toStringArray(question.options),
    })),
    latestAttempt: latest ? toQuizAttemptDto(latest, quiz.questions) : null,
  };
}
