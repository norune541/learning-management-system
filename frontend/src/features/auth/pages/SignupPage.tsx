import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Mail } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { registerSchema, type RegisterDto } from '@ktech/shared';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordField } from '../components/PasswordField';
import { useRegister } from '../hooks/auth/useRegister';

export function SignupPage() {
  const navigate = useNavigate();
  const register = useRegister();

  useEffect(() => {
    if (register.isSuccess) navigate('/dashboard', { replace: true });
  }, [register.isSuccess, navigate]);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterDto>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '' },
  });

  function handleRegister(values: RegisterDto) {
    const { firstName, lastName, ...credentials } = values;
    register.mutate({
      ...credentials,
      ...(firstName && { firstName }),
      ...(lastName && { lastName }),
    });
  }

  return (
    <AuthLayout
      title="Создать аккаунт"
      description="Открой 4 направления практики и ИИ-друзей"
      activeRoute="signup"
    >
      <form
        className="w-full"
        noValidate
        onSubmit={handleSubmit(handleRegister)}
      >
        <FieldGroup className="gap-3.5">
          {register.error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{register.error.message}</AlertDescription>
            </Alert>
          )}
          <div className="grid min-w-0 grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.firstName)}>
              <FieldLabel className="text-xs font-semibold text-foreground" htmlFor="first-name">
                Имя{' '}
                <span className="font-normal text-muted-foreground">(необяз.)</span>
              </FieldLabel>
              <Input
                {...registerField('firstName')}
                placeholder="Имя"
                className="h-11 rounded-xl bg-background/50 px-3.5 text-base sm:text-sm"
                id="first-name"
                autoComplete="given-name"
                aria-invalid={Boolean(errors.firstName)}
                aria-describedby={
                  errors.firstName ? 'signup-first-name-error' : undefined
                }
              />
              <FieldError id="signup-first-name-error">
                {errors.firstName?.message}
              </FieldError>
            </Field>
            <Field data-invalid={Boolean(errors.lastName)}>
              <FieldLabel className="text-xs font-semibold text-foreground" htmlFor="last-name">
                Фамилия{' '}
                <span className="font-normal text-muted-foreground">(необяз.)</span>
              </FieldLabel>
              <Input
                {...registerField('lastName')}
                placeholder="Фамилия"
                className="h-11 rounded-xl bg-background/50 px-3.5 text-base sm:text-sm"
                id="last-name"
                autoComplete="family-name"
                aria-invalid={Boolean(errors.lastName)}
                aria-describedby={
                  errors.lastName ? 'signup-last-name-error' : undefined
                }
              />
              <FieldError id="signup-last-name-error">
                {errors.lastName?.message}
              </FieldError>
            </Field>
          </div>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel className="text-xs font-semibold text-foreground" htmlFor="email">
              Электронная почта
            </FieldLabel>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                {...registerField('email')}
                className="h-11 rounded-xl bg-background/50 pl-10 pr-4 text-base sm:text-sm"
                id="email"
                type="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="email"
                placeholder="name@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'signup-email-error' : undefined
                }
              />
            </div>
            <FieldError id="signup-email-error">
              {errors.email?.message}
            </FieldError>
          </Field>

          <PasswordField
            {...registerField('password')}
            id="password"
            errorId="signup-password-error"
            autoComplete="new-password"
            placeholder="Придумайте пароль"
            description="От 8 до 72 символов."
            errorMessage={errors.password?.message}
          />

          <Button
            className="mt-1 h-11 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/25"
            type="submit"
            disabled={register.isPending}
          >
            {register.isPending && (
              <LoaderCircle className="animate-spin" data-icon="inline-start" />
            )}
            {register.isPending ? 'Создаём аккаунт…' : 'Создать аккаунт'}
          </Button>
          {register.isSuccess && (
            <p className="text-center text-sm text-primary" role="status">
              Аккаунт создан для {register.data.user.email}.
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
