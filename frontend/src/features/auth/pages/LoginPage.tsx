import { LoaderCircle, Mail } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { loginSchema, type LoginDto } from '@ktech/shared';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordField } from '../components/PasswordField';
import { useLogin } from '../hooks/auth/useLogin';

export function LoginPage() {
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
      title="С возвращением!"
      description="Войди в кабинет Global Green Hub"
      activeRoute="login"
    >
      <form
        className="w-full"
        noValidate
        onSubmit={handleSubmit((values) => login.mutate(values))}
      >
        <FieldGroup className="gap-4">
          {login.error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{login.error.message}</AlertDescription>
            </Alert>
          )}
          <Field data-invalid={Boolean(errors.login)}>
            <FieldLabel className="text-xs font-semibold text-foreground" htmlFor="login">
              Логин или электронная почта
            </FieldLabel>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                {...register('login')}
                className="h-11 rounded-xl bg-background/50 pl-10 pr-4 text-base sm:text-sm"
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
            </div>
            <FieldError id="login-identifier-error">{errors.login?.message}</FieldError>
          </Field>

          <PasswordField
            {...register('password')}
            id="password"
            errorId="login-password-error"
            autoComplete="current-password"
            placeholder="Введите пароль"
            errorMessage={errors.password?.message}
          />

          <Button
            className="mt-1 h-11 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/25"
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

          <div className="pt-1 text-center">
            <Link
              to="/"
              className="inline-flex min-h-9 items-center text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Вернуться на главную
            </Link>
          </div>
        </FieldGroup>
      </form>
    </AuthLayout>
  );
}
