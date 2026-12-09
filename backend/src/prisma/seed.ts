import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import {
  AssistantType,
  ChatMessageSender,
  ChatStatus,
  CourseSlug,
  PrismaClient,
  QuizStatus,
  ReviewDecision,
  SubmissionStatus,
  UserRole,
} from '../generated/prisma/client.js';

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

const DEFAULT_COURSES: Array<{
  slug: CourseSlug;
  title: string;
  description: string;
  accentColor: string;
  iconName: string;
}> = [
  {
    slug: CourseSlug.ECOLOGY,
    title: 'Экология',
    description: 'Забота о природе, сортировка и бережные технологии.',
    accentColor: '#D8F4DF',
    iconName: 'leaf',
  },
  {
    slug: CourseSlug.ENTREPRENEURSHIP,
    title: 'Предпринимательство',
    description: 'От маленькой идеи до первого школьного проекта.',
    accentColor: '#FFF0C8',
    iconName: 'lightbulb',
  },
  {
    slug: CourseSlug.ARDUINO,
    title: 'Arduino',
    description: 'Схемы, датчики и первые умные устройства своими руками.',
    accentColor: '#E3E8FF',
    iconName: 'cpu',
  },
  {
    slug: CourseSlug.JOURNALISM,
    title: 'Журналистика',
    description: 'Интервью, истории и понятные репортажи о важном.',
    accentColor: '#FBE2ED',
    iconName: 'mic',
  },
];

type SeedUserInput = {
  login: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  active?: boolean;
};

type SeedQuestionInput = {
  orderIndex: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

async function upsertUser(input: SeedUserInput, passwordHash: string) {
  const active = input.active ?? true;
  return prisma.user.upsert({
    where: { login: input.login },
    update: {
      email: input.email,
      role: input.role,
      firstName: input.firstName,
      lastName: input.lastName,
      active,
    },
    create: {
      login: input.login,
      email: input.email,
      passwordHash,
      role: input.role,
      firstName: input.firstName,
      lastName: input.lastName,
      active,
    },
  });
}

async function ensureLesson(input: {
  courseId: string;
  title: string;
  summary: string;
  orderIndex: number;
  publishedAt: Date;
}) {
  const existing = await prisma.lesson.findFirst({
    where: { courseId: input.courseId, title: input.title },
  });
  if (existing) return existing;
  return prisma.lesson.create({ data: input });
}

async function ensureMaterial(input: {
  lessonId: string;
  ownerId: string;
  title: string;
  content: string;
  publishedAt: Date;
}) {
  const existing = await prisma.material.findFirst({
    where: { lessonId: input.lessonId, title: input.title },
  });
  if (existing) return existing;
  return prisma.material.create({ data: input });
}

async function ensureAssignment(input: {
  lessonId: string;
  groupId: string;
  authorId: string;
  title: string;
  description: string;
  dueAt?: Date;
  publishedAt: Date;
}) {
  const existing = await prisma.assignment.findFirst({
    where: {
      lessonId: input.lessonId,
      groupId: input.groupId,
      title: input.title,
    },
  });
  if (existing) return existing;
  return prisma.assignment.create({ data: input });
}

async function upsertSubmission(input: {
  assignmentId: string;
  studentId: string;
  version: number;
  status: SubmissionStatus;
  answerText: string;
  submittedAt: Date;
}) {
  return prisma.submission.upsert({
    where: {
      assignmentId_studentId_version: {
        assignmentId: input.assignmentId,
        studentId: input.studentId,
        version: input.version,
      },
    },
    update: {
      status: input.status,
      answerText: input.answerText,
      submittedAt: input.submittedAt,
    },
    create: input,
  });
}

async function upsertReview(input: {
  submissionId: string;
  teacherId: string;
  decision: ReviewDecision;
  comment: string;
  reviewedAt: Date;
}) {
  return prisma.review.upsert({
    where: { submissionId: input.submissionId },
    update: {
      teacherId: input.teacherId,
      decision: input.decision,
      comment: input.comment,
      reviewedAt: input.reviewedAt,
    },
    create: input,
  });
}

async function upsertQuizWithQuestions(input: {
  submissionId: string;
  status: QuizStatus;
  title: string;
  recommendation: string;
  errorMessage?: string | null;
  generatedAt?: Date | null;
  questions?: SeedQuestionInput[];
}) {
  const quiz = await prisma.quiz.upsert({
    where: { submissionId: input.submissionId },
    update: {
      status: input.status,
      title: input.title,
      recommendation: input.recommendation,
      errorMessage: input.errorMessage ?? null,
      generatedAt: input.generatedAt ?? null,
    },
    create: {
      submissionId: input.submissionId,
      status: input.status,
      title: input.title,
      recommendation: input.recommendation,
      errorMessage: input.errorMessage ?? null,
      generatedAt: input.generatedAt ?? null,
    },
  });

  const savedQuestions = [];
  for (const question of input.questions ?? []) {
    const saved = await prisma.quizQuestion.upsert({
      where: {
        quizId_orderIndex: {
          quizId: quiz.id,
          orderIndex: question.orderIndex,
        },
      },
      update: {
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
      },
      create: {
        quizId: quiz.id,
        orderIndex: question.orderIndex,
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
      },
    });
    savedQuestions.push(saved);
  }

  return { quiz, questions: savedQuestions };
}

async function ensureChatWithMessages(input: {
  studentId: string;
  assistant: AssistantType;
  courseId?: string;
  lessonId?: string;
  title: string;
  status?: ChatStatus;
  messages: Array<{ sender: ChatMessageSender; text: string }>;
}) {
  const existing = await prisma.chat.findFirst({
    where: {
      studentId: input.studentId,
      assistant: input.assistant,
      title: input.title,
    },
  });
  if (existing) return existing;

  return prisma.chat.create({
    data: {
      studentId: input.studentId,
      assistant: input.assistant,
      courseId: input.courseId,
      lessonId: input.lessonId,
      title: input.title,
      status: input.status ?? ChatStatus.ACTIVE,
      messages: {
        create: input.messages.map((message, index) => ({
          sender: message.sender,
          text: message.text,
          createdAt: new Date(Date.now() - (input.messages.length - index) * 60_000),
        })),
      },
    },
  });
}

async function main() {
  const demoPasswordHash = await bcrypt.hash('demo-pass-123', 12);

  const coursesBySlug = new Map<CourseSlug, { id: string; slug: CourseSlug }>();
  for (const courseData of DEFAULT_COURSES) {
    const course = await prisma.course.upsert({
      where: { slug: courseData.slug },
      update: {
        title: courseData.title,
        description: courseData.description,
        accentColor: courseData.accentColor,
        iconName: courseData.iconName,
      },
      create: courseData,
    });
    coursesBySlug.set(course.slug, course);
  }

  const ecologyCourse = coursesBySlug.get(CourseSlug.ECOLOGY)!;
  const entrepreneurshipCourse = coursesBySlug.get(CourseSlug.ENTREPRENEURSHIP)!;
  const arduinoCourse = coursesBySlug.get(CourseSlug.ARDUINO)!;
  const journalismCourse = coursesBySlug.get(CourseSlug.JOURNALISM)!;

  // Test users across all roles (password: demo-pass-123)
  const alisaStudent = await upsertUser(
    {
      login: 'alisa.student',
      email: 'alisa@kidsintech.local',
      role: UserRole.STUDENT,
      firstName: 'Алиса',
      lastName: 'Иванова',
    },
    demoPasswordHash,
  );

  const timurStudent = await upsertUser(
    {
      login: 'timur.student',
      email: 'timur@kidsintech.local',
      role: UserRole.STUDENT,
      firstName: 'Тимур',
      lastName: 'Сафин',
    },
    demoPasswordHash,
  );

  const mashaStudent = await upsertUser(
    {
      login: 'masha.student',
      email: 'masha@kidsintech.local',
      role: UserRole.STUDENT,
      firstName: 'Мария',
      lastName: 'Петрова',
    },
    demoPasswordHash,
  );

  await upsertUser(
    {
      login: 'blocked.student',
      email: 'blocked@kidsintech.local',
      role: UserRole.STUDENT,
      firstName: 'Архив',
      lastName: 'Ученик',
      active: false,
    },
    demoPasswordHash,
  );

  const elenaTeacher = await upsertUser(
    {
      login: 'elena.teacher',
      email: 'elena@kidsintech.local',
      role: UserRole.TEACHER,
      firstName: 'Елена',
      lastName: 'Смирнова',
    },
    demoPasswordHash,
  );

  const dmitryTeacher = await upsertUser(
    {
      login: 'dmitry.teacher',
      email: 'dmitry@kidsintech.local',
      role: UserRole.TEACHER,
      firstName: 'Дмитрий',
      lastName: 'Орлов',
    },
    demoPasswordHash,
  );

  const olegParent = await upsertUser(
    {
      login: 'oleg.parent',
      email: 'oleg@kidsintech.local',
      role: UserRole.PARENT,
      firstName: 'Олег',
      lastName: 'Иванов',
    },
    demoPasswordHash,
  );

  const annaParent = await upsertUser(
    {
      login: 'anna.parent',
      email: 'anna@kidsintech.local',
      role: UserRole.PARENT,
      firstName: 'Анна',
      lastName: 'Петрова',
    },
    demoPasswordHash,
  );

  // Parent-student links
  for (const link of [
    { parentId: olegParent.id, studentId: alisaStudent.id },
    { parentId: annaParent.id, studentId: mashaStudent.id },
  ]) {
    await prisma.parentStudent.upsert({
      where: { parentId_studentId: link },
      update: {},
      create: link,
    });
  }

  // Learning groups
  const groupLab1 = await prisma.group.upsert({
    where: { name: 'Лаборатория 1 (7–9 лет)' },
    update: {},
    create: { name: 'Лаборатория 1 (7–9 лет)' },
  });

  const groupLab2 = await prisma.group.upsert({
    where: { name: 'Лаборатория 2 (10–12 лет)' },
    update: {},
    create: { name: 'Лаборатория 2 (10–12 лет)' },
  });

  // Student enrollments
  for (const enrollment of [
    { studentId: alisaStudent.id, groupId: groupLab1.id },
    { studentId: timurStudent.id, groupId: groupLab1.id },
    { studentId: timurStudent.id, groupId: groupLab2.id },
    { studentId: mashaStudent.id, groupId: groupLab2.id },
  ]) {
    await prisma.enrollment.upsert({
      where: { studentId_groupId: enrollment },
      update: {},
      create: enrollment,
    });
  }

  // Teacher assignments across all 4 courses and both groups
  for (const assignment of [
    { teacherId: elenaTeacher.id, courseId: arduinoCourse.id, groupId: groupLab1.id },
    { teacherId: elenaTeacher.id, courseId: arduinoCourse.id, groupId: groupLab2.id },
    { teacherId: elenaTeacher.id, courseId: ecologyCourse.id, groupId: groupLab1.id },
    { teacherId: elenaTeacher.id, courseId: ecologyCourse.id, groupId: groupLab2.id },
    {
      teacherId: dmitryTeacher.id,
      courseId: entrepreneurshipCourse.id,
      groupId: groupLab1.id,
    },
    {
      teacherId: dmitryTeacher.id,
      courseId: entrepreneurshipCourse.id,
      groupId: groupLab2.id,
    },
    { teacherId: dmitryTeacher.id, courseId: journalismCourse.id, groupId: groupLab1.id },
    { teacherId: dmitryTeacher.id, courseId: journalismCourse.id, groupId: groupLab2.id },
  ]) {
    await prisma.teacherAssignment.upsert({
      where: { teacherId_courseId_groupId: assignment },
      update: {},
      create: assignment,
    });
  }

  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
  const daysAhead = (days: number) => new Date(now.getTime() + days * 86_400_000);

  // Lessons, materials, and assignments across all 4 courses
  const arduinoLesson1 = await ensureLesson({
    courseId: arduinoCourse.id,
    title: 'Урок 1. Светофор на светодиодах',
    summary: 'Собираем схему с тремя светодиодами и учимся управлять пинами.',
    orderIndex: 1,
    publishedAt: daysAgo(10),
  });

  await ensureMaterial({
    lessonId: arduinoLesson1.id,
    ownerId: elenaTeacher.id,
    title: 'Памятка по подключению резистора',
    content:
      'Подключай длинную ножку светодиода к цифровому пину через резистор 220 Ом, а короткую — к GND.',
    publishedAt: daysAgo(10),
  });

  const arduinoAssignment1Lab1 = await ensureAssignment({
    lessonId: arduinoLesson1.id,
    groupId: groupLab1.id,
    authorId: elenaTeacher.id,
    title: 'Опиши порядок мигания светофора',
    description:
      'Напиши шаги программы: сколько секунд горит зелёный, жёлтый и красный светодиод.',
    dueAt: daysAhead(5),
    publishedAt: daysAgo(9),
  });

  await ensureAssignment({
    lessonId: arduinoLesson1.id,
    groupId: groupLab2.id,
    authorId: elenaTeacher.id,
    title: 'Собери схему светофора с задержками',
    description:
      'Опиши пины подключения и приложи скетч для переключения трёх светодиодов.',
    dueAt: daysAhead(7),
    publishedAt: daysAgo(9),
  });

  const arduinoLesson2 = await ensureLesson({
    courseId: arduinoCourse.id,
    title: 'Урок 2. Кнопка и датчик света',
    summary: 'Учимся считывать сигналы с датчиков и включать ночник автоматически.',
    orderIndex: 2,
    publishedAt: daysAgo(4),
  });

  await ensureMaterial({
    lessonId: arduinoLesson2.id,
    ownerId: elenaTeacher.id,
    title: 'Как подключить фоторезистор',
    content:
      'Фоторезистор меняет сопротивление в зависимости от освещённости. Подключай его к аналоговому входу A0.',
    publishedAt: daysAgo(4),
  });

  await ensureAssignment({
    lessonId: arduinoLesson2.id,
    groupId: groupLab1.id,
    authorId: elenaTeacher.id,
    title: 'Ночник на датчике света',
    description:
      'Опиши, при каком значении с датчика света должен включаться светодиод в твоём ночнике.',
    dueAt: daysAhead(10),
    publishedAt: daysAgo(3),
  });

  const ecologyLesson1 = await ensureLesson({
    courseId: ecologyCourse.id,
    title: 'Урок 1. Круговорот воды и фильтры',
    summary: 'Изучаем, как очищается вода в природе и дома, и собираем простой фильтр.',
    orderIndex: 1,
    publishedAt: daysAgo(12),
  });

  await ensureMaterial({
    lessonId: ecologyLesson1.id,
    ownerId: elenaTeacher.id,
    title: 'Памятка юного эколога',
    content:
      'В простом фильтре используют чистый песок, мелкие камешки и активированный уголь для задержки примесей.',
    publishedAt: daysAgo(12),
  });

  const ecologyAssignment1Lab1 = await ensureAssignment({
    lessonId: ecologyLesson1.id,
    groupId: groupLab1.id,
    authorId: elenaTeacher.id,
    title: 'Мой опыт с фильтром для воды',
    description:
      'Расскажи, какие слои ты использовал в опыте с водой и насколько прозрачной она стала.',
    dueAt: daysAgo(2),
    publishedAt: daysAgo(11),
  });

  await ensureAssignment({
    lessonId: ecologyLesson1.id,
    groupId: groupLab2.id,
    authorId: elenaTeacher.id,
    title: 'План экономии воды дома',
    description: 'Составь 5 простых правил бережного использования воды для всей семьи.',
    dueAt: daysAhead(6),
    publishedAt: daysAgo(8),
  });

  const businessLesson1 = await ensureLesson({
    courseId: entrepreneurshipCourse.id,
    title: 'Урок 1. От идеи к мини-проекту',
    summary: 'Придумываем полезную идею для школы или дома и определяем, кому она поможет.',
    orderIndex: 1,
    publishedAt: daysAgo(7),
  });

  await ensureMaterial({
    lessonId: businessLesson1.id,
    ownerId: dmitryTeacher.id,
    title: 'Шаблон карточки идеи',
    content:
      'Чтобы описать проект, ответь на три вопроса: какая проблема решается, кому это нужно и что понадобится для старта.',
    publishedAt: daysAgo(7),
  });

  const businessAssignment1Lab1 = await ensureAssignment({
    lessonId: businessLesson1.id,
    groupId: groupLab1.id,
    authorId: dmitryTeacher.id,
    title: 'Опиши свою первую бизнес-идею',
    description:
      'Придумай полезный мини-проект и опиши, как он поможет одноклассникам или семье.',
    dueAt: daysAhead(4),
    publishedAt: daysAgo(6),
  });

  const journalismLesson1 = await ensureLesson({
    courseId: journalismCourse.id,
    title: 'Урок 1. Как задавать вопросы для интервью',
    summary: 'Учимся готовить открытые вопросы, чтобы собеседник рассказал интересную историю.',
    orderIndex: 1,
    publishedAt: daysAgo(3),
  });

  await ensureMaterial({
    lessonId: journalismLesson1.id,
    ownerId: dmitryTeacher.id,
    title: '5 правил хорошего интервью',
    content:
      'Избегай вопросов, на которые можно ответить только «да» или «нет». Спрашивай «почему?» и «как это произошло?».',
    publishedAt: daysAgo(3),
  });

  await ensureAssignment({
    lessonId: journalismLesson1.id,
    groupId: groupLab1.id,
    authorId: dmitryTeacher.id,
    title: 'Подготовь 5 вопросов для интервью',
    description:
      'Выбери интересного героя (учителя, друга или изобретателя) и запиши 5 открытых вопросов.',
    dueAt: daysAhead(8),
    publishedAt: daysAgo(2),
  });

  // Sample submissions, reviews, quizzes & attempts for alisa.student (and timur.student)
  const ecologySubmission = await upsertSubmission({
    assignmentId: ecologyAssignment1Lab1.id,
    studentId: alisaStudent.id,
    version: 1,
    status: SubmissionStatus.APPROVED,
    answerText:
      'Я взяла пластиковую бутылку, положила слой ваты, затем активированный уголь и чистый песок. Вода стала заметно светлее!',
    submittedAt: daysAgo(5),
  });

  await upsertReview({
    submissionId: ecologySubmission.id,
    teacherId: elenaTeacher.id,
    decision: ReviewDecision.APPROVED,
    comment: 'Отличное наблюдение! Ты правильно выложила слои фильтра.',
    reviewedAt: daysAgo(4),
  });

  const ecologyQuizData = await upsertQuizWithQuestions({
    submissionId: ecologySubmission.id,
    status: QuizStatus.READY,
    title: 'Мини-тест: фильтр для воды',
    recommendation: 'Ты отлично понимаешь назначение слоёв фильтра. Попробуй сравнить скорость очистки разного песка.',
    generatedAt: daysAgo(5),
    questions: [
      {
        orderIndex: 1,
        prompt: 'Зачем в простом фильтре используют активированный уголь?',
        options: [
          'Чтобы задерживать мелкие примеси и запахи',
          'Чтобы нагревать воду',
          'Чтобы окрасить воду в синий цвет',
        ],
        correctIndex: 0,
        explanation: 'Активированный уголь работает как сорбент и задерживает мелкие примеси.',
      },
      {
        orderIndex: 2,
        prompt: 'Какой слой лучше задерживает крупные частицы в самом начале?',
        options: [
          'Мелкие камешки и песок',
          'Пустая пластиковая крышка',
          'Горячий воздух',
        ],
        correctIndex: 0,
        explanation: 'Крупный песок и камешки задерживают видимые частицы до мелких слоёв.',
      },
      {
        orderIndex: 3,
        prompt: 'Можно ли сразу пить воду из самодельного школьного фильтра без кипячения?',
        options: [
          'Да, она всегда стерильна',
          'Нет, учебный фильтр показывает принцип очистки, но не обеззараживает воду',
          'Да, если добавить песок два раза',
        ],
        correctIndex: 1,
        explanation: 'Домашний учебный фильтр очищает от взвеси, но не заменяет кипячение или питьевую очистку.',
      },
    ],
  });

  const existingEcologyAttempt = await prisma.quizAttempt.findFirst({
    where: { quizId: ecologyQuizData.quiz.id, studentId: alisaStudent.id },
  });
  if (!existingEcologyAttempt && ecologyQuizData.questions.length === 3) {
    await prisma.quizAttempt.create({
      data: {
        quizId: ecologyQuizData.quiz.id,
        studentId: alisaStudent.id,
        answers: [
          { questionId: ecologyQuizData.questions[0].id, selectedIndex: 0 },
          { questionId: ecologyQuizData.questions[1].id, selectedIndex: 0 },
          { questionId: ecologyQuizData.questions[2].id, selectedIndex: 1 },
        ],
        correctCount: 3,
        totalQuestions: 3,
        scorePercent: 100,
        recommendation:
          'Отличный результат! Ты уверенно разобрался с темой. Ты отлично понимаешь назначение слоёв фильтра.',
        completedAt: daysAgo(4),
      },
    });
  }

  const arduinoSubmission = await upsertSubmission({
    assignmentId: arduinoAssignment1Lab1.id,
    studentId: alisaStudent.id,
    version: 1,
    status: SubmissionStatus.SUBMITTED,
    answerText:
      'Сначала включаем зелёный на 3 секунды, потом жёлтый на 1 секунду, затем красный на 3 секунды.',
    submittedAt: daysAgo(1),
  });

  await upsertQuizWithQuestions({
    submissionId: arduinoSubmission.id,
    status: QuizStatus.READY,
    title: 'Мини-тест по светофору на Arduino',
    recommendation: 'Закрепи работу с пинами и резисторами перед следующим уроком.',
    generatedAt: daysAgo(1),
    questions: [
      {
        orderIndex: 1,
        prompt: 'Зачем нужен резистор перед светодиодом?',
        options: [
          'Чтобы ограничить ток и не сжечь светодиод',
          'Чтобы поменять цвет светодиода',
          'Чтобы выключить плату Arduino',
        ],
        correctIndex: 0,
        explanation: 'Резистор (например, 220 Ом) ограничивает ток в цепи светодиода.',
      },
      {
        orderIndex: 2,
        prompt: 'К какому контакту подключается короткая ножка (минус) светодиода?',
        options: ['5V', 'GND', 'RESET'],
        correctIndex: 1,
        explanation: 'Короткая ножка светодиода — это катод (-), её подключают к земле GND.',
      },
    ],
  });

  const businessSubmission = await upsertSubmission({
    assignmentId: businessAssignment1Lab1.id,
    studentId: alisaStudent.id,
    version: 1,
    status: SubmissionStatus.REVISION_REQUIRED,
    answerText: 'Хочу сделать школьный обмен книгами на перемене.',
    submittedAt: daysAgo(3),
  });

  await upsertReview({
    submissionId: businessSubmission.id,
    teacherId: dmitryTeacher.id,
    decision: ReviewDecision.REVISION_REQUIRED,
    comment:
      'Отличная идея! Добавь, кто будет пользоваться твоим проектом и какие материалы понадобятся для старта.',
    reviewedAt: daysAgo(2),
  });

  await upsertQuizWithQuestions({
    submissionId: businessSubmission.id,
    status: QuizStatus.FAILED,
    title: 'Мини-тест по бизнес-идее',
    recommendation: '',
    errorMessage: 'Тест не удалось сгенерировать с первого раза. Попробуй ещё раз!',
    generatedAt: null,
  });

  // Second student submission for teacher review queue testing
  await upsertSubmission({
    assignmentId: arduinoAssignment1Lab1.id,
    studentId: timurStudent.id,
    version: 1,
    status: SubmissionStatus.SUBMITTED,
    answerText:
      'Подключил красный к пину 13, жёлтый к 12, зелёный к 11 через резисторы 220 Ом.',
    submittedAt: daysAgo(1),
  });

  // Sample AI assistant chats for alisa.student
  await ensureChatWithMessages({
    studentId: alisaStudent.id,
    assistant: AssistantType.DIANA,
    courseId: ecologyCourse.id,
    lessonId: ecologyLesson1.id,
    title: 'Как работает фильтр для воды?',
    messages: [
      {
        sender: ChatMessageSender.STUDENT,
        text: 'Почему в фильтре нужно класть песок и уголь слоями, а не перемешивать?',
      },
      {
        sender: ChatMessageSender.ASSISTANT,
        text: 'Отличный вопрос! Когда слои лежат по очереди, сначала крупные частицы задерживает песок, а потом уголь убирает мелкие примеси. Попробуй подумать: что случится, если мелкая пыль сразу попадёт в уголь?',
      },
    ],
  });

  await ensureChatWithMessages({
    studentId: alisaStudent.id,
    assistant: AssistantType.IKSIK,
    courseId: arduinoCourse.id,
    lessonId: arduinoLesson1.id,
    title: 'Подсказка по светодиодам',
    messages: [
      {
        sender: ChatMessageSender.STUDENT,
        text: 'Я перепутала ножки светодиода, он не горит. Что проверить первым делом?',
      },
      {
        sender: ChatMessageSender.ASSISTANT,
        text: 'Давай проверим по шагам: 1) длинная ножка (+) должна идти через резистор к пину, 2) короткая (-) — к GND. Попробуй посмотреть, какая ножка длиннее!',
      },
    ],
  });

  console.log('Kids in Tech test users and demo data seeded:');
  console.log('  Students : alisa.student, timur.student, masha.student, blocked.student (inactive)');
  console.log('  Teachers : elena.teacher, dmitry.teacher');
  console.log('  Parents  : oleg.parent (-> alisa.student), anna.parent (-> masha.student)');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
