import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { ProtectedRoute } from './common/routing/ProtectedRoute';
import { LoginPage } from './features/auth/pages/LoginPage';
import { SignupPage } from './features/auth/pages/SignupPage';
import { DashboardLayout } from './features/dashboard/components/DashboardLayout';
import { HomePage } from './features/home/pages/HomePage';

const DashboardPage = lazy(() =>
  import('./features/dashboard/pages/DashboardPage').then(({ DashboardPage: page }) => ({
    default: page,
  })),
);

const LessonsPage = lazy(() =>
  import('./features/student/pages/LessonsPage').then(({ LessonsPage: page }) => ({
    default: page,
  })),
);

const LessonDetailsPage = lazy(() =>
  import('./features/student/pages/LessonDetailsPage').then(({ LessonDetailsPage: page }) => ({
    default: page,
  })),
);

const AssignmentsPage = lazy(() =>
  import('./features/student/pages/AssignmentsPage').then(({ AssignmentsPage: page }) => ({
    default: page,
  })),
);

const AssignmentDetailsPage = lazy(() =>
  import('./features/student/pages/AssignmentDetailsPage').then(
    ({ AssignmentDetailsPage: page }) => ({
      default: page,
    }),
  ),
);

const QuizzesPage = lazy(() =>
  import('./features/student/pages/QuizzesPage').then(({ QuizzesPage: page }) => ({
    default: page,
  })),
);

const QuizDetailsPage = lazy(() =>
  import('./features/student/pages/QuizDetailsPage').then(({ QuizDetailsPage: page }) => ({
    default: page,
  })),
);

const AssistantsPage = lazy(() =>
  import('./features/student/pages/AssistantsPage').then(({ AssistantsPage: page }) => ({
    default: page,
  })),
);

function RouteSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          className="flex items-center gap-2 py-12 text-sm text-muted-foreground"
          role="status"
        >
          <LoaderCircle className="size-4 animate-spin text-primary" />
          Загружаем пространство…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route
              path="/dashboard"
              element={
                <RouteSuspense>
                  <DashboardPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/lessons"
              element={
                <RouteSuspense>
                  <LessonsPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/courses/:courseId"
              element={
                <RouteSuspense>
                  <LessonsPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/lessons/:lessonId"
              element={
                <RouteSuspense>
                  <LessonDetailsPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/assignments"
              element={
                <RouteSuspense>
                  <AssignmentsPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/assignments/:assignmentId"
              element={
                <RouteSuspense>
                  <AssignmentDetailsPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/quizzes"
              element={
                <RouteSuspense>
                  <QuizzesPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/quizzes/:quizId"
              element={
                <RouteSuspense>
                  <QuizDetailsPage />
                </RouteSuspense>
              }
            />
            <Route
              path="/dashboard/assistants"
              element={
                <RouteSuspense>
                  <AssistantsPage />
                </RouteSuspense>
              }
            />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
