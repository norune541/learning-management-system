import logoImg from '../../../global/LOGO.png';
import { cn } from 'cn';

type LogoMarkProps = {
  className?: string;
  alt?: string;
};

export function LogoMark({ className, alt = '' }: LogoMarkProps) {
  return (
    <img
      src={logoImg}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      className={cn(
        'shrink-0 rounded-xl bg-white object-contain p-0.5 ring-1 ring-border/70 shadow-2xs',
        className,
      )}
    />
  );
}
