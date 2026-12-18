import type { AssistantTypeDto, CourseSlugDto } from '@ktech/shared';
import type { AssignmentListItem } from '@/features/student/api/studentApi';

export type TrackShowcaseItem = {
  slug: CourseSlugDto;
  title: string;
  description: string;
  firstLesson: string;
  practiceOutcome: string;
  lessonsLabel: string;
  sampleProgress: number;
};

export type VisualStripItem = {
  id: 'experiments' | 'arduino' | 'review' | 'quiz' | 'assistants';
  title: string;
  caption: string;
  surfaceClass: string;
};

export type HeroBoardTask = {
  id: string;
  courseSlug: CourseSlugDto;
  courseTitle: string;
  title: string;
  meta: string;
  status: AssignmentListItem['currentStatus'];
};

export type WorkflowStepItem = {
  step: string;
  title: string;
  description: string;
  previewLabel: string;
  courseSlug: CourseSlugDto;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type AssistantDialogPreview = {
  id: AssistantTypeDto;
  name: string;
  specialty: string;
  description: string;
  topicLabel: string;
  studentQuestion: string;
  assistantReply: string;
  guidingStep: string;
};

export const HERO_BOARD_TASKS: readonly HeroBoardTask[] = [
  {
    id: 'ecology-filter',
    courseSlug: 'ECOLOGY',
    courseTitle: 'Экология',
    title: 'Мой опыт с фильтром для воды',
    meta: 'Урок 1 · 100% пройдено',
    status: 'APPROVED',
  },
  {
    id: 'arduino-traffic',
    courseSlug: 'ARDUINO',
    courseTitle: 'Arduino',
    title: 'Опиши порядок мигания светофора',
    meta: 'Урок 1 · 50% пройдено',
    status: 'SUBMITTED',
  },
  {
    id: 'business-card',
    courseSlug: 'ENTREPRENEURSHIP',
    courseTitle: 'Предпринимательство',
    title: 'Карточка моей первой идеи',
    meta: 'Урок 1 · комментарий учителя',
    status: 'REVISION_REQUIRED',
  },
  {
    id: 'journalism-interview',
    courseSlug: 'JOURNALISM',
    courseTitle: 'Журналистика',
    title: 'Пять открытых вопросов герою',
    meta: 'Урок 1 · скоро дедлайн',
    status: 'NOT_SUBMITTED',
  },
] as const;

export const VISUAL_STRIP_ITEMS: readonly VisualStripItem[] = [
  {
    id: 'experiments',
    title: 'Живые эксперименты',
    caption: 'Домашние опыты и наблюдения с пошаговой фиксацией.',
    surfaceClass: 'bg-course-ecology',
  },
  {
    id: 'arduino',
    title: 'Схемы на Arduino',
    caption: 'Сборка светодиодов, фоторезисторов и первых скетчей.',
    surfaceClass: 'bg-course-arduino',
  },
  {
    id: 'review',
    title: 'Проверка учителем',
    caption: 'Комментарии преподавателя и понятные статусы работ.',
    surfaceClass: 'bg-course-entrepreneurship',
  },
  {
    id: 'quiz',
    title: 'Персональные мини-тесты',
    caption: 'Короткие вопросы с разбором сразу после сдачи.',
    surfaceClass: 'bg-secondary',
  },
  {
    id: 'assistants',
    title: 'Два ИИ-друга рядом',
    caption: 'Диана и Иксик помогают думать наводящими вопросами.',
    surfaceClass: 'bg-course-journalism',
  },
] as const;

export const TRACK_SHOWCASE_ITEMS: readonly TrackShowcaseItem[] = [
  {
    slug: 'ECOLOGY',
    title: 'Экология',
    description: 'Забота о природе, опыты с водой и бережные технологии дома.',
    firstLesson: 'Урок 1. Круговорот воды и фильтры',
    practiceOutcome: 'Домашний фильтр из песка и угля с отчётом о прозрачности воды',
    lessonsLabel: 'Опыты и наблюдения',
    sampleProgress: 100,
  },
  {
    slug: 'ENTREPRENEURSHIP',
    title: 'Предпринимательство',
    description: 'От первой идеи для школы или семьи до понятного мини-проекта.',
    firstLesson: 'Урок 1. От идеи к мини-проекту',
    practiceOutcome: 'Карточка идеи: какая проблема решается и кому проект поможет',
    lessonsLabel: 'Проектные задачи',
    sampleProgress: 65,
  },
  {
    slug: 'ARDUINO',
    title: 'Arduino',
    description: 'Схемы, светодиоды, датчики и первые умные устройства своими руками.',
    firstLesson: 'Урок 1. Светофор на светодиодах',
    practiceOutcome: 'Собранная схема с резисторами 220 Ом и описанием порядка сигналов',
    lessonsLabel: 'Сборка и скетчи',
    sampleProgress: 50,
  },
  {
    slug: 'JOURNALISM',
    title: 'Журналистика',
    description: 'Интервью, истории о важном и умение задавать точные вопросы.',
    firstLesson: 'Урок 1. Как задавать вопросы для интервью',
    practiceOutcome: 'Пять открытых вопросов для разговора с героем или изобретателем',
    lessonsLabel: 'Истории и репортажи',
    sampleProgress: 35,
  },
] as const;

export const WORKFLOW_STEPS: readonly WorkflowStepItem[] = [
  {
    step: '01',
    title: 'Выбери направление',
    description: 'Открой Экологию, Предпринимательство, Arduino или Журналистику в своём мире.',
    previewLabel: '4 практических курса',
    courseSlug: 'ECOLOGY',
  },
  {
    step: '02',
    title: 'Изучи памятку урока',
    description: 'Короткая схема или инструкция без перегруза терминами подготовит к задаче.',
    previewLabel: 'Резистор 220 Ом · GND',
    courseSlug: 'ARDUINO',
  },
  {
    step: '03',
    title: 'Отправь работу учителю',
    description: 'Загрузи текст или файл и получи живой комментарий со статусом проверки.',
    previewLabel: 'Статус: Принято',
    courseSlug: 'ENTREPRENEURSHIP',
  },
  {
    step: '04',
    title: 'Пройди мини-тест',
    description: 'Закрепи главные выводы в коротком тесте и разбери вопросы с ИИ-другом.',
    previewLabel: '3/3 верных ответа',
    courseSlug: 'JOURNALISM',
  },
] as const;

export const SAMPLE_QUIZ_QUESTION = {
  quizTitle: 'Мини-тест по светофору на Arduino',
  prompt: 'Зачем нужен резистор перед светодиодом?',
  options: [
    'Чтобы ограничить ток и не сжечь светодиод',
    'Чтобы поменять цвет светодиода',
    'Чтобы выключить плату Arduino',
  ],
  correctIndex: 0,
  explanation: 'Резистор (например, 220 Ом) ограничивает ток в цепи светодиода и защищает его.',
} as const;

export const ASSISTANT_DIALOG_PREVIEWS: readonly AssistantDialogPreview[] = [
  {
    id: 'DIANA',
    name: 'Диана',
    specialty: 'Поможет разобраться',
    description:
      'Объясняет сложные явления, помогает структурировать проекты и формулировать вопросы для интервью.',
    topicLabel: 'Экология · Круговорот воды и фильтры',
    studentQuestion: 'Почему в фильтре нужно класть песок и уголь слоями, а не перемешивать?',
    assistantReply:
      'Отличный вопрос! Когда слои лежат по очереди, сначала крупные частицы задерживает песок, а затем уголь убирает мелкие примеси.',
    guidingStep: 'Попробуй подумать: что случится, если мелкая пыль сразу попадёт в уголь?',
  },
  {
    id: 'IKSIK',
    name: 'Иксик',
    specialty: 'Подскажет, как начать',
    description:
      'Помогает проверять схемы на Arduino, разбирать ошибки подключения и выстраивать логику алгоритмов.',
    topicLabel: 'Arduino · Светофор на светодиодах',
    studentQuestion: 'Я перепутала ножки светодиода, он не горит. Что проверить первым делом?',
    assistantReply:
      'Давай проверим по шагам: длинная ножка (+) должна идти через резистор к цифровому пину, а короткая (-) — к земле GND.',
    guidingStep: 'Посмотри на светодиод в своей схеме: какая ножка длиннее?',
  },
] as const;

export const LAB_PATHWAYS = [
  {
    id: 'lab-1',
    badge: '7–9 лет',
    title: 'Лаборатория 1',
    subtitle: 'Первые наблюдения, безопасные опыты и пошаговые схемы с подсказками.',
    featured: false,
    items: [
      'Простые инструкции к каждому уроку',
      'Обратная связь учителя по каждой работе',
      'Мини-тесты на закрепление после сдачи',
      'Поддержка Дианы и Иксика простым языком',
    ],
  },
  {
    id: 'lab-2',
    badge: '10–12 лет',
    title: 'Лаборатория 2',
    subtitle: 'Самостоятельные скетчи Arduino, карточки идей и развёрнутые исследования.',
    featured: true,
    items: [
      'Сложные проектные задания и скетчи датчиков',
      'Версионирование решений и доработка по отзыву',
      'ИИ-помощники для логики, схем и интервью',
      'Рекомендации тем для повторения',
    ],
  },
  {
    id: 'parents-teachers',
    badge: 'Семья и школа',
    title: 'Учитель и родитель',
    subtitle: 'Прозрачный прогресс без лишнего контроля и понятные статусы каждого задания.',
    featured: false,
    items: [
      'Единая лента статусов: Сдано, На доработке, Принято',
      'История версий ответов и вложений',
      'Оценка понимания через результаты мини-тестов',
      'Безопасная среда без готового списывания',
    ],
  },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'age',
    question: 'Для какого возраста подходят программы Global Green Hub?',
    answer:
      'На платформе есть две возрастные группы: Лаборатория 1 для ребят 7–9 лет с короткими пошаговыми заданиями и Лаборатория 2 для школьников 10–12 лет с более глубокими проектами и схемами.',
  },
  {
    id: 'no-cheating',
    question: 'Не будут ли ИИ-помощники просто решать домашнее задание за ребёнка?',
    answer:
      'Нет. Диана и Иксик настроены в педагогическом режиме: они объясняют непонятное простыми аналогиями и задают наводящие вопросы, но никогда не выдают готовый текст работы вместо ученика.',
  },
  {
    id: 'teacher-review',
    question: 'Кто проверяет выполненные задания и файлы?',
    answer:
      'Каждую отправленную работу проверяет преподаватель. Он выставляет статус «Принято» или «На доработке» и оставляет конкретный комментарий, что именно можно улучшить.',
  },
  {
    id: 'quizzes',
    question: 'Как работают мини-тесты после сдачи урока?',
    answer:
      'После отправки домашнего задания по теме формируется короткий тест из нескольких вопросов. Сразу после прохождения ученик видит разбор каждого ответа и рекомендацию по теме.',
  },
  {
    id: 'start',
    question: 'Нужно ли специальное оборудование для старта?',
    answer:
      'Для Экологии, Предпринимательства и Журналистики достаточно подручных материалов дома. Для Arduino в начале хватит теоретических памяток, а схемы можно собирать постепенно.',
  },
] as const;
