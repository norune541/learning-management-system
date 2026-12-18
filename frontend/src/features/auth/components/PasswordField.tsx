import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type PasswordFieldProps = {
  id: string;
  errorId: string;
  label?: string;
  errorMessage?: string;
  description?: string;
} & Omit<ComponentProps<typeof Input>, 'id' | 'type'>;

export function PasswordField({
  id,
  errorId,
  label = 'Пароль',
  errorMessage,
  description,
  className,
  ...inputProps
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Field data-invalid={Boolean(errorMessage)}>
      <FieldLabel className="text-xs font-semibold text-foreground" htmlFor={id}>
        {label}
      </FieldLabel>
      <div className="relative">
        <Lock
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          {...inputProps}
          className={
            className ??
            'h-11 rounded-xl bg-background/50 pl-10 pr-12 text-base sm:text-sm'
          }
          id={id}
          type={showPassword ? 'text' : 'password'}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : undefined}
        />
        <button
          className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          type="button"
          aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
          aria-pressed={showPassword}
          onClick={() => setShowPassword((visible) => !visible)}
        >
          {showPassword ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {description ? (
        <FieldDescription className="text-xs text-muted-foreground">
          {description}
        </FieldDescription>
      ) : null}
      <FieldError id={errorId}>{errorMessage}</FieldError>
    </Field>
  );
}
