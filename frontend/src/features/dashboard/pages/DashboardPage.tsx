import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useCurrentUser } from '@/features/auth/hooks/auth/useCurrentUser';
import { StudentHomePage } from '@/features/student/pages/StudentHomePage';

export function DashboardPage() {
  const currentUser = useCurrentUser();
  const role = currentUser.data?.role;

  if (role && role !== 'STUDENT') {
    const roleName = role === 'TEACHER' ? 'Учитель' : 'Родитель';
    return (
      <Alert className="rounded-2xl border-border bg-card">
        <AlertTitle>Кабинет роли «{roleName}»</AlertTitle>
        <AlertDescription>
          Вы вошли как {currentUser.data?.email || currentUser.data?.login}. Сейчас активен
          интерфейс дашборда ученика — войдите под аккаунтом ученика, чтобы открыть уроки, задания,
          тесты и ИИ-помощников.
        </AlertDescription>
      </Alert>
    );
  }

  return <StudentHomePage />;
}
