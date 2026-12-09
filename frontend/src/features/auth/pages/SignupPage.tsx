import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { registerSchema, type RegisterDto } from '@ktech/shared';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AuthLayout } from '../components/AuthLayout';
import { useRegister } from '../hooks/auth/useRegister';

export function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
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
      description="Зарегистрируйтесь для доступа к приложению."
      activeRoute="signup"
    >
      <form
        className="w-full"
        noValidate
        onSubmit={handleSubmit(handleRegister)}
      >
        <FieldGroup className="gap-4">
          {register.error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{register.error.message}</AlertDescription>
            </Alert>
          )}
          <div className="grid min-w-0 grid-cols-1 gap-4 min-[1120px]:grid-cols-2">
            <Field data-invalid={Boolean(errors.firstName)}>
              <FieldLabel className="text-sm font-medium" htmlFor="first-name">
                Имя{' '}
                <span className="text-muted-foreground">(необязательно)</span>
              </FieldLabel>
              <Input
                {...registerField('firstName')}
                placeholder="Имя"
                className="h-12 rounded-xl bg-card px-4 text-base min-[840px]:text-sm"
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
              <FieldLabel className="text-sm font-medium" htmlFor="last-name">
                Фамилия{' '}
                <span className="text-muted-foreground">(необязательно)</span>
              </FieldLabel>
              <Input
                {...registerField('lastName')}
                placeholder="Фамилия"
                className="h-12 rounded-xl bg-card px-4 text-base min-[840px]:text-sm"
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
            <FieldLabel className="text-sm font-medium" htmlFor="email">
              Электронная почта
            </FieldLabel>
            <Input
              {...registerField('email')}
              className="h-12 rounded-xl bg-card px-4 text-base min-[840px]:text-sm"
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
            <FieldError id="signup-email-error">
              {errors.email?.message}
            </FieldError>
          </Field>
          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel className="text-sm font-medium" htmlFor="password">
              Пароль
            </FieldLabel>
            <div className="relative">
              <Input
                {...registerField('password')}
                className="h-12 rounded-xl bg-card px-4 pr-14 text-base min-[840px]:text-sm"
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Придумайте пароль"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'signup-password-error' : undefined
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
            <FieldDescription className="text-xs text-muted-foreground">
              От 8 до 72 символов.
            </FieldDescription>
            <FieldError id="signup-password-error">
              {errors.password?.message}
            </FieldError>
          </Field>
          <Button
            className="h-12 w-full rounded-xl text-base min-[840px]:text-sm"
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
        </FieldGroup>
      </form>
    </AuthLayout>
  );
}
