import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { loginSchema, type LoginDto } from '@ktech/shared';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AuthLayout } from '../components/AuthLayout';
import { useLogin } from '../hooks/auth/useLogin';

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const login = useLogin();

  useEffect(() => {
    if (login.isSuccess) navigate('/dashboard', { replace: true });
  }, [login.isSuccess, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginDto>({
    resolver: zodResolver(loginSchema),
    defaultValues: { login: '', password: '' },
  });

  return (
    <AuthLayout
      title="Вход"
      description="Войдите в свой аккаунт, чтобы продолжить работу."
      activeRoute="login"
    >
      <form
        className="w-full"
        noValidate
        onSubmit={handleSubmit((values) => login.mutate(values))}
      >
        <FieldGroup className="gap-5">
          {login.error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{login.error.message}</AlertDescription>
            </Alert>
          )}
          <Field data-invalid={Boolean(errors.login)}>
            <FieldLabel className="text-sm font-medium" htmlFor="login">
              Логин или электронная почта
            </FieldLabel>
            <Input
              {...register('login')}
              className="h-12 rounded-xl bg-card px-4 text-base min-[840px]:text-sm"
              id="login"
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="username"
              placeholder="login или name@example.com"
              aria-invalid={Boolean(errors.login)}
              aria-describedby={errors.login ? 'login-identifier-error' : undefined}
            />
            <FieldError id="login-identifier-error">{errors.login?.message}</FieldError>
          </Field>
          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel className="text-sm font-medium" htmlFor="password">
              Пароль
            </FieldLabel>
            <div className="relative">
              <Input
                {...register('password')}
                className="h-12 rounded-xl bg-card px-4 pr-14 text-base min-[840px]:text-sm"
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Введите пароль"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'login-password-error' : undefined
                }
              />
              <button
                className="absolute right-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                type="button"
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" />
                ) : (
                  <Eye aria-hidden="true" />
                )}
              </button>
            </div>
            <FieldError id="login-password-error">
              {errors.password?.message}
            </FieldError>
          </Field>
          <Button
            className="h-12 w-full rounded-xl text-base min-[840px]:text-sm"
            type="submit"
            disabled={login.isPending}
          >
            {login.isPending && (
              <LoaderCircle className="animate-spin" data-icon="inline-start" />
            )}
            {login.isPending ? 'Входим…' : 'Войти'}
          </Button>
          {login.isSuccess && (
            <p className="text-center text-sm text-primary" role="status">
              Вы вошли как {login.data.user.login}.
            </p>
          )}
        </FieldGroup>
      </form>
    </AuthLayout>
  );
}
