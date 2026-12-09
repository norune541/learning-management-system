import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import {
  CourseSlug,
  PrismaClient,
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

async function main() {
  const demoPasswordHash = await bcrypt.hash('demo-pass-123', 12);

  for (const course of DEFAULT_COURSES) {
    await prisma.course.upsert({
      where: { slug: course.slug },
      update: {
        title: course.title,
        description: course.description,
        accentColor: course.accentColor,
        iconName: course.iconName,
      },
      create: course,
    });
  }

  const student = await prisma.user.upsert({
    where: { login: 'alisa.student' },
    update: {},
    create: {
      login: 'alisa.student',
      email: 'alisa@kidsintech.local',
      passwordHash: demoPasswordHash,
      role: UserRole.STUDENT,
      firstName: 'Алиса',
      lastName: 'Иванова',
    },
  });

  const teacher = await prisma.user.upsert({
    where: { login: 'elena.teacher' },
    update: {},
    create: {
      login: 'elena.teacher',
      email: 'elena@kidsintech.local',
      passwordHash: demoPasswordHash,
      role: UserRole.TEACHER,
      firstName: 'Елена',
      lastName: 'Смирнова',
    },
  });

  const parent = await prisma.user.upsert({
    where: { login: 'oleg.parent' },
    update: {},
    create: {
      login: 'oleg.parent',
      email: 'oleg@kidsintech.local',
      passwordHash: demoPasswordHash,
      role: UserRole.PARENT,
      firstName: 'Олег',
      lastName: 'Иванов',
    },
  });

  await prisma.parentStudent.upsert({
    where: {
      parentId_studentId: {
        parentId: parent.id,
        studentId: student.id,
      },
    },
    update: {},
    create: {
      parentId: parent.id,
      studentId: student.id,
    },
  });

  const group = await prisma.group.upsert({
    where: { name: 'Лаборатория 1 (7–9 лет)' },
    update: {},
    create: { name: 'Лаборатория 1 (7–9 лет)' },
  });

  await prisma.enrollment.upsert({
    where: {
      studentId_groupId: {
        studentId: student.id,
        groupId: group.id,
      },
    },
    update: {},
    create: {
      studentId: student.id,
      groupId: group.id,
    },
  });

  const arduinoCourse = await prisma.course.findUniqueOrThrow({
    where: { slug: CourseSlug.ARDUINO },
  });

  await prisma.teacherAssignment.upsert({
    where: {
      teacherId_courseId_groupId: {
        teacherId: teacher.id,
        courseId: arduinoCourse.id,
        groupId: group.id,
      },
    },
    update: {},
    create: {
      teacherId: teacher.id,
      courseId: arduinoCourse.id,
      groupId: group.id,
    },
  });

  const existingLesson = await prisma.lesson.findFirst({
    where: {
      courseId: arduinoCourse.id,
      title: 'Урок 1. Светофор на светодиодах',
    },
  });

  if (!existingLesson) {
    const now = new Date();
    const lesson = await prisma.lesson.create({
      data: {
        courseId: arduinoCourse.id,
        title: 'Урок 1. Светофор на светодиодах',
        summary: 'Собираем схему с тремя светодиодами и учимся управлять пинами.',
        orderIndex: 1,
        publishedAt: now,
      },
    });

    await prisma.material.create({
      data: {
        lessonId: lesson.id,
        ownerId: teacher.id,
        title: 'Памятка по подключению резистора',
        content:
          'Подключай длинную ножку светодиода к цифровому пину через резистор 220 Ом, а короткую — к GND.',
        publishedAt: now,
      },
    });

    await prisma.assignment.create({
      data: {
        lessonId: lesson.id,
        groupId: group.id,
        authorId: teacher.id,
        title: 'Опиши порядок мигания светофора',
        description:
          'Напиши шаги программы: сколько секунд горит зелёный, жёлтый и красный светодиод.',
        publishedAt: now,
      },
    });
  }

  console.log('Kids in Tech starter seed completed.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
