import { Bot, Cpu, Leaf, Lightbulb, Mic, Sparkles, type LucideIcon } from 'lucide-react';
import type { AssistantTypeDto, CourseSlugDto, QuizStatusDto } from '@ktech/shared';
import type { AssignmentListItem } from '../api/studentApi';

export type CourseVisualMeta = {
  surfaceClass: string;
  buttonClass: string;
  progressClass: string;
  subtitle: string;
  icon: LucideIcon;
};

export const COURSE_VISUAL_META: Record<CourseSlugDto, CourseVisualMeta> = {
  ECOLOGY: {
    surfaceClass: 'bg-course-ecology',
    buttonClass: 'bg-course-ecology text-foreground hover:bg-course-ecology/85',
    progressClass: 'bg-status-approved-foreground',
    subtitle: 'Спасай планету шаг за шагом',
    icon: Leaf,
  },
  ENTREPRENEURSHIP: {
    surfaceClass: 'bg-course-entrepreneurship',
    buttonClass: 'bg-course-entrepreneurship text-foreground hover:bg-course-entrepreneurship/85',
    progressClass: 'bg-status-submitted-foreground',
    subtitle: 'Превращай идеи в проекты',
    icon: Lightbulb,
  },
  ARDUINO: {
    surfaceClass: 'bg-course-arduino',
    buttonClass: 'bg-course-arduino text-foreground hover:bg-course-arduino/85',
    progressClass: 'bg-primary',
    subtitle: 'Собирай и программируй',
    icon: Cpu,
  },
  JOURNALISM: {
    surfaceClass: 'bg-course-journalism',
    buttonClass: 'bg-course-journalism text-foreground hover:bg-course-journalism/85',
    progressClass: 'bg-status-revision-foreground',
    subtitle: 'Рассказывай важные истории',
    icon: Mic,
  },
};

export type AssignmentStatusMeta = {
  label: string;
  badgeClass: string;
};

export const ASSIGNMENT_STATUS_META: Record<
  AssignmentListItem['currentStatus'],
  AssignmentStatusMeta
> = {
  NOT_SUBMITTED: {
    label: 'Не сдано',
    badgeClass: 'bg-muted text-muted-foreground',
  },
  SUBMITTED: {
    label: 'Сдано',
    badgeClass: 'bg-status-submitted text-status-submitted-foreground',
  },
  APPROVED: {
    label: 'Принято',
    badgeClass: 'bg-status-approved text-status-approved-foreground',
  },
  REVISION_REQUIRED: {
    label: 'На доработке',
    badgeClass: 'bg-status-revision text-status-revision-foreground',
  },
};

export const QUIZ_STATUS_META: Record<QuizStatusDto, AssignmentStatusMeta> = {
  GENERATING: {
    label: 'Готовится',
    badgeClass: 'bg-status-submitted text-status-submitted-foreground',
  },
  READY: {
    label: 'Готов',
    badgeClass: 'bg-status-approved text-status-approved-foreground',
  },
  FAILED: {
    label: 'Не удалось создать',
    badgeClass: 'bg-status-revision text-status-revision-foreground',
  },
};

export const ASSISTANT_VISUAL_META: Record<
  AssistantTypeDto,
  {
    shortHint: string;
    badgeClass: string;
    icon: LucideIcon;
  }
> = {
  DIANA: {
    shortHint: 'Поможет разобраться',
    badgeClass: 'bg-secondary text-primary',
    icon: Sparkles,
  },
  IKSIK: {
    shortHint: 'Подскажет, как начать',
    badgeClass: 'bg-course-arduino text-primary',
    icon: Bot,
  },
};

export function formatRuDate(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatRuDateTime(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}
