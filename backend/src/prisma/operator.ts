import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import {
  CourseSlug,
  Prisma,
  PrismaClient,
  UserRole,
} from '../generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});

function reqArg(args: string[], idx: number, label: string): string {
  const val = args[idx]?.trim();
  if (!val) throw new Error(`Missing argument: ${label}`);
  return val;
}

async function audit(
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Prisma.InputJsonValue,
) {
  await prisma.auditEvent.create({
    data: { action, entityType, entityId, outcome: 'SUCCESS', metadata },
  });
}

async function requireUser(login: string, expectedRole?: UserRole) {
  const user = await prisma.user.findUnique({
    where: { login: login.toLowerCase() },
  });
  if (!user) throw new Error(`User not found: ${login}`);
  if (expectedRole && user.role !== expectedRole) {
    throw new Error(`User ${login} must have role ${expectedRole}`);
  }
  return user;
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);

  switch (cmd) {
    case 'create-user': {
      const login = reqArg(args, 0, 'login').toLowerCase();
      const password = reqArg(args, 1, 'password');
      const roleRaw = reqArg(args, 2, 'role').toUpperCase();
      if (!(roleRaw in UserRole)) throw new Error(`Invalid role: ${roleRaw}`);
      const role = UserRole[roleRaw as keyof typeof UserRole];
      const email = args[3]?.trim().toLowerCase() || null;
      const firstName = args[4]?.trim() || null;
      const lastName = args[5]?.trim() || null;

      const user = await prisma.user.create({
        data: {
          login,
          email,
          passwordHash: await bcrypt.hash(password, 12),
          role,
          firstName,
          lastName,
        },
      });
      await audit('OPERATOR_CREATE_USER', 'User', user.id, { login, role });
      console.log(`Created ${role} ${login} (${user.id})`);
      break;
    }

    case 'set-active': {
      const user = await requireUser(reqArg(args, 0, 'login'));
      const activeRaw = reqArg(args, 1, 'true|false');
      if (activeRaw !== 'true' && activeRaw !== 'false') {
        throw new Error('active must be true or false');
      }
      const active = activeRaw === 'true';
      await prisma.user.update({ where: { id: user.id }, data: { active } });
      await audit('OPERATOR_SET_ACTIVE', 'User', user.id, { active });
      console.log(`User ${user.login} active=${String(active)}`);
      break;
    }

    case 'create-group': {
      const name = reqArg(args, 0, 'groupName');
      const group = await prisma.group.upsert({
        where: { name },
        update: {},
        create: { name },
      });
      await audit('OPERATOR_CREATE_GROUP', 'Group', group.id, { name });
      console.log(`Group ${group.name} (${group.id})`);
      break;
    }

    case 'link-parent': {
      const parent = await requireUser(
        reqArg(args, 0, 'parentLogin'),
        UserRole.PARENT,
      );
      const student = await requireUser(
        reqArg(args, 1, 'studentLogin'),
        UserRole.STUDENT,
      );
      const link = await prisma.parentStudent.upsert({
        where: {
          parentId_studentId: { parentId: parent.id, studentId: student.id },
        },
        update: {},
        create: { parentId: parent.id, studentId: student.id },
      });
      await audit('OPERATOR_LINK_PARENT', 'ParentStudent', link.id, {
        parentId: parent.id,
        studentId: student.id,
      });
      console.log(`Linked parent ${parent.login} -> student ${student.login}`);
      break;
    }

    case 'enroll': {
      const student = await requireUser(
        reqArg(args, 0, 'studentLogin'),
        UserRole.STUDENT,
      );
      const groupName = reqArg(args, 1, 'groupName');
      const group = await prisma.group.findUnique({ where: { name: groupName } });
      if (!group) throw new Error(`Group not found: ${groupName}`);
      const enrollment = await prisma.enrollment.upsert({
        where: {
          studentId_groupId: { studentId: student.id, groupId: group.id },
        },
        update: {},
        create: { studentId: student.id, groupId: group.id },
      });
      await audit('OPERATOR_ENROLL_STUDENT', 'Enrollment', enrollment.id, {
        studentId: student.id,
        groupId: group.id,
      });
      console.log(`Enrolled ${student.login} -> ${group.name}`);
      break;
    }

    case 'assign-teacher': {
      const teacher = await requireUser(
        reqArg(args, 0, 'teacherLogin'),
        UserRole.TEACHER,
      );
      const slugRaw = reqArg(args, 1, 'courseSlug').toUpperCase();
      if (!(slugRaw in CourseSlug)) {
        throw new Error(`Invalid course slug: ${slugRaw}`);
      }
      const course = await prisma.course.findUnique({
        where: { slug: CourseSlug[slugRaw as keyof typeof CourseSlug] },
      });
      if (!course) throw new Error(`Course not found: ${slugRaw}`);
      const groupName = reqArg(args, 2, 'groupName');
      const group = await prisma.group.findUnique({ where: { name: groupName } });
      if (!group) throw new Error(`Group not found: ${groupName}`);

      const assignment = await prisma.teacherAssignment.upsert({
        where: {
          teacherId_courseId_groupId: {
            teacherId: teacher.id,
            courseId: course.id,
            groupId: group.id,
          },
        },
        update: {},
        create: {
          teacherId: teacher.id,
          courseId: course.id,
          groupId: group.id,
        },
      });
      await audit('OPERATOR_ASSIGN_TEACHER', 'TeacherAssignment', assignment.id, {
        teacherId: teacher.id,
        courseId: course.id,
        groupId: group.id,
      });
      console.log(
        `Assigned ${teacher.login} -> ${course.slug} / ${group.name}`,
      );
      break;
    }

    default:
      console.log(
        [
          'Usage: bun run operator <command> ...',
          '  create-user <login> <password> <STUDENT|TEACHER|PARENT> [email] [firstName] [lastName]',
          '  set-active <login> <true|false>',
          '  create-group <groupName>',
          '  link-parent <parentLogin> <studentLogin>',
          '  enroll <studentLogin> <groupName>',
          '  assign-teacher <teacherLogin> <ECOLOGY|ENTREPRENEURSHIP|ARDUINO|JOURNALISM> <groupName>',
        ].join('\n'),
      );
      process.exitCode = cmd ? 1 : 0;
  }
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
