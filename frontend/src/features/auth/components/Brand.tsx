import { Link } from 'react-router-dom';
import { LogoMark } from '@/common/components/LogoMark';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      className="flex min-h-11 w-fit items-center gap-2.5 font-semibold tracking-[-0.03em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      to="/"
      aria-label="Global Green Hub — на главную"
    >
      <LogoMark className={compact ? 'size-8' : 'size-9'} />
      <span className={compact ? 'text-lg' : 'text-xl'}>Global Green Hub</span>
    </Link>
  );
}
