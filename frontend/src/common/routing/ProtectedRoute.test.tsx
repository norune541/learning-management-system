import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { UnauthorizedError } from '@/common/api/authApi';
import { getAccessToken, setAccessToken } from '@/common/api/tokenStorage';

const { useCurrentUserMock } = vi.hoisted(() => ({ useCurrentUserMock: vi.fn() }));

vi.mock('@/features/auth/hooks/auth/useCurrentUser', () => ({
  useCurrentUser: useCurrentUserMock,
}));

import { ProtectedRoute } from './ProtectedRoute';

function renderProtectedRoute() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<p>Защищённая страница</p>} />
          </Route>
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear();
    useCurrentUserMock.mockReset();
  });

  afterEach(() => cleanup());

  it('returns to the home page when the API responds with 401', async () => {
    setAccessToken('expired-token');
    useCurrentUserMock.mockReturnValue({ error: new UnauthorizedError(), isPending: false });

    renderProtectedRoute();

    expect(screen.getByText('Home page')).toBeTruthy();
    await waitFor(() => expect(getAccessToken()).toBeNull());
  });

  it('returns to the home page when there is no access token', () => {
    useCurrentUserMock.mockReturnValue({ data: undefined, error: null, isPending: false });

    renderProtectedRoute();

    expect(screen.getByText('Home page')).toBeTruthy();
    expect(useCurrentUserMock).toHaveBeenCalledWith(false);
  });
});
