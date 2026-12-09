import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

const {
  listCoursesMock,
  listAssignmentsMock,
  listAssistantsMock,
  listChatsMock,
  submitHomeworkMock,
} = vi.hoisted(() => ({
  listCoursesMock: vi.fn(),
  listAssignmentsMock: vi.fn(),
  listAssistantsMock: vi.fn(),
  listChatsMock: vi.fn(),
  submitHomeworkMock: vi.fn(),
}));

vi.mock('../api/studentApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/studentApi')>();
  return {
    ...actual,
    listCourses: listCoursesMock,
    listAssignments: listAssignmentsMock,
    listAssistants: listAssistantsMock,
    listAssistantChats: listChatsMock,
    submitHomework: submitHomeworkMock,
  };
});

import { HomeworkSubmissionForm } from '../components/HomeworkSubmissionForm';
import { AssignmentsPage } from '../pages/AssignmentsPage';
import { AssistantsPage } from '../pages/AssistantsPage';
import { StudentHomePage } from '../pages/StudentHomePage';

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Student Dashboard', () => {
  beforeEach(() => {
    listCoursesMock.mockResolvedValue([
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        slug: 'ECOLOGY',
        title: 'Экология',
        description: 'Спасай планету шаг за шагом',
        accentColor: '#D8F4DF',
        iconName: 'leaf',
        lessonsCount: 3,
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        slug: 'ARDUINO',
        title: 'Arduino',
        description: 'Собирай и программируй',
        accentColor: '#E3E8FF',
        iconName: 'cpu',
        lessonsCount: 2,
      },
    ]);

    listAssignmentsMock.mockResolvedValue([
      {
        id: '550e8400-e29b-41d4-a716-446655440010',
        lessonId: '550e8400-e29b-41d4-a716-446655440020',
        lessonTitle: 'Урок 1. Вода',
        courseId: '550e8400-e29b-41d4-a716-446655440001',
        courseSlug: 'ECOLOGY',
        courseTitle: 'Экология',
        groupId: '550e8400-e29b-41d4-a716-446655440030',
        groupName: 'Лаборатория 1',
        title: 'Мой опыт с водой.pdf',
        description: 'Опиши эксперимент с водой.',
        dueAt: null,
        publishedAt: '2026-12-01T10:00:00.000Z',
        currentStatus: 'APPROVED',
        latestVersion: 1,
      },
    ]);

    listAssistantsMock.mockResolvedValue([
      {
        id: 'DIANA',
        name: 'Диана',
        specialty: 'Поможет разобраться',
        description: 'Объясняет темы и идеи проектов.',
        aiNotice: 'Это ИИ-помощник.',
      },
      {
        id: 'IKSIK',
        name: 'Иксик',
        specialty: 'Подскажет, как начать',
        description: 'Помогает с Arduino и алгоритмами.',
        aiNotice: 'Это ИИ-помощник.',
      },
    ]);

    listChatsMock.mockResolvedValue([]);
    submitHomeworkMock.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders hero banner, courses with progress, assignments, and AI friends on StudentHomePage', async () => {
    renderWithProviders(<StudentHomePage />);

    expect(screen.getByText('Маленькие идеи — большие открытия!')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('Экология')).toBeTruthy();
      expect(screen.getByText('Arduino')).toBeTruthy();
      expect(screen.getByText('100% пройдено')).toBeTruthy();
      expect(screen.getByText('Мой опыт с водой.pdf')).toBeTruthy();
      expect(screen.getByText('Принято')).toBeTruthy();
      expect(screen.getByText('Диана')).toBeTruthy();
      expect(screen.getByText('Иксик')).toBeTruthy();
    });
  });

  it('validates homework submission with shared Zod schema before calling API', async () => {
    const { container } = renderWithProviders(
      <HomeworkSubmissionForm
        assignmentId="550e8400-e29b-41d4-a716-446655440010"
        canSubmit
      />,
    );

    fireEvent.submit(container.querySelector('form')!);

    await waitFor(() => {
      expect(submitHomeworkMock).not.toHaveBeenCalled();
    });

    const textarea = screen.getByLabelText('Твой ответ');
    fireEvent.change(textarea, { target: { value: 'Собрал схему светофора' } });
    submitHomeworkMock.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440099',
      assignmentId: '550e8400-e29b-41d4-a716-446655440010',
      studentId: '550e8400-e29b-41d4-a716-446655440088',
      studentLogin: 'alisa.student',
      studentFirstName: 'Алиса',
      studentLastName: 'Иванова',
      version: 1,
      status: 'SUBMITTED',
      answerText: 'Собрал схему светофора',
      fileId: null,
      file: null,
      submittedAt: '2026-12-09T12:00:00.000Z',
      review: null,
    });

    fireEvent.submit(container.querySelector('form')!);

    await waitFor(() => {
      expect(submitHomeworkMock).toHaveBeenCalledWith(
        '550e8400-e29b-41d4-a716-446655440010',
        { answerText: 'Собрал схему светофора', fileId: undefined },
      );
      expect(screen.getByText('Работа отправлена!')).toBeTruthy();
    });
  });

  it('renders assistants and notices on AssistantsPage', async () => {
    renderWithProviders(<AssistantsPage />);

    await waitFor(() => {
      expect(screen.getByText('Диана')).toBeTruthy();
      expect(screen.getByText('Иксик')).toBeTruthy();
      expect(screen.getAllByText('Это ИИ-помощник.').length).toBe(2);
    });
  });

  it('renders human-readable filter labels instead of raw codes on AssignmentsPage', async () => {
    renderWithProviders(<AssignmentsPage />);

    await waitFor(() => {
      expect(screen.getByText('Мой опыт с водой.pdf')).toBeTruthy();
    });

    expect(screen.getByRole('combobox', { name: 'Фильтр по курсу' }).textContent).toContain(
      'Все направления',
    );
    expect(screen.getByRole('combobox', { name: 'Фильтр по статусу' }).textContent).toContain(
      'Все статусы',
    );
    expect(screen.queryByText('ALL')).toBeNull();
  });
});
