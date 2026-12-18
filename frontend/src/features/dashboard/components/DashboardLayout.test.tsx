import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { getAccessToken, setAccessToken } from '@/common/api/tokenStorage';

vi.mock('@/features/auth/hooks/auth/useCurrentUser', () => ({
  useCurrentUser: () => ({
    data: { userId: 'user-1', login: 'alisa.student', email: 'user@example.com', role: 'STUDENT' },
  }),
}));

import { DashboardLayout } from './DashboardLayout';

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
}

function renderLayout(path = '/dashboard') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<p>Защищённая область</p>} />
          </Route>
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DashboardLayout', () => {
  afterEach(() => {
    localStorage.clear();
    cleanup();
  });

  it('renders the student sidebar items, header, and outlet content', () => {
    renderLayout();

    expect(screen.getByText('Global Green Hub')).toBeTruthy();
    expect(screen.getByText('Мой мир')).toBeTruthy();
    expect(screen.getByText('Мои уроки')).toBeTruthy();
    expect(screen.getByText('Мои задания')).toBeTruthy();
    expect(screen.getByText('Мои тесты')).toBeTruthy();
    expect(screen.getByText('ИИ-помощники')).toBeTruthy();
    expect(screen.getByText('Защищённая область')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Профиль user@example.com' })).toBeTruthy();
  });

  it('signs out and clears access token after confirmation', async () => {
    setAccessToken('active-token');
    renderLayout();

    fireEvent.click(screen.getByRole('button', { name: 'Профиль user@example.com' }));
    fireEvent.click(screen.getByRole('button', { name: 'Выйти из аккаунта' }));
    fireEvent.click(screen.getByRole('button', { name: 'Выйти' }));

    await waitFor(() => expect(screen.getByTestId('current-path').textContent).toBe('/'));
    expect(getAccessToken()).toBeNull();
  });
});
