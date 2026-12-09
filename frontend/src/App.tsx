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
                  <DashboardPage />
                </Suspense>
              }
            />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
