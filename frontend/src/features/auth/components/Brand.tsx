import { Link } from 'react-router-dom';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      className="flex min-h-11 w-fit items-center gap-2.5 font-semibold tracking-[-0.03em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      to="/"
      aria-label="Global Green Hub — на главную"
    >
      <span
        className={`grid place-items-center rounded-xl font-medium ${
          compact
            ? 'size-8 bg-primary-foreground text-base text-primary'
            : 'size-9 bg-primary text-lg text-primary-foreground'
        }`}
      >
        G
      </span>
      <span className={compact ? 'text-lg' : 'text-xl'}>Global Green Hub</span>
    </Link>
  );
}
