import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

const { loginMutate, registerMutate } = vi.hoisted(() => ({
  loginMutate: vi.fn(),
  registerMutate: vi.fn(),
}));

vi.mock('../hooks/auth/useLogin', () => ({
  useLogin: () => ({
    mutate: loginMutate,
    error: null,
    isPending: false,
    isSuccess: false,
  }),
}));

vi.mock('../hooks/auth/useRegister', () => ({
  useRegister: () => ({
    mutate: registerMutate,
    error: null,
    isPending: false,
    isSuccess: false,
  }),
}));

import { LoginPage } from './LoginPage';
import { SignupPage } from './SignupPage';

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height });
  window.matchMedia = (query: string): MediaQueryList => {
    const matches = query.includes('max-width: 599px')
      ? width <= 599
      : query.includes('max-width: 839px')
        ? width >= 600 && width <= 839
        : query.includes('max-height: 479px')
          ? width >= 840 && height <= 479
          : query.includes('min-width: 1920px') && query.includes('min-height: 1080px')
            ? width >= 1920 && height >= 1080
            : false;

    return {
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    };
  };
}

function renderPage(Page: typeof LoginPage | typeof SignupPage) {
  return render(
    <MemoryRouter>
      <Page />
    </MemoryRouter>,
  );
}

describe('auth pages', () => {
  beforeEach(() => {
    loginMutate.mockReset();
    registerMutate.mockReset();
  });

  afterEach(() => cleanup());

  it.each([
    { name: 'login', Page: LoginPage, mobileLabel: 'Вход в Global Green Hub' },
    { name: 'signup', Page: SignupPage, mobileLabel: 'Создание аккаунта Global Green Hub' },
  ])('$name adapts to mobile and 1920×1080 desktop', ({ Page, mobileLabel }) => {
    setViewport(390, 844);
    const { unmount } = renderPage(Page);
    expect(screen.getByRole('region', { name: mobileLabel })).toBeTruthy();
    unmount();

    setViewport(1920, 1080);
    renderPage(Page);
    expect(screen.getByRole('complementary', { name: 'Информация о платформе' })).toBeTruthy();
  });

  it('shows login field validation errors on submit', async () => {
    setViewport(1920, 1080);
    const { container } = renderPage(LoginPage);
    fireEvent.submit(container.querySelector('form')!);

    await waitFor(() => {
      expect(screen.getByLabelText('Логин или электронная почта').getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByLabelText('Пароль').getAttribute('aria-invalid')).toBe('true');
    });
    expect(loginMutate).not.toHaveBeenCalled();
  });

  it('shows signup field validation errors on submit', async () => {
    setViewport(1920, 1080);
    const { container } = renderPage(SignupPage);
    fireEvent.submit(container.querySelector('form')!);

    await waitFor(() => {
      expect(screen.getByLabelText('Электронная почта').getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByLabelText('Пароль').getAttribute('aria-invalid')).toBe('true');
    });
    expect(screen.getByLabelText(/Имя/).getAttribute('aria-invalid')).toBe('false');
    expect(registerMutate).not.toHaveBeenCalled();
  });
});
