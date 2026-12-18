import type { AuthLayoutProps } from '../AuthLayoutProps';
import { AuthWaveShell } from './AuthWaveShell';

type AdaptiveAuthLayoutProps = AuthLayoutProps & {
  isSinglePane: boolean;
  isCompactHeight: boolean;
};

export function AdaptiveAuthLayout({
  title,
  description,
  activeRoute,
  children,
}: AdaptiveAuthLayoutProps) {
  return (
    <AuthWaveShell
      title={title}
      description={description}
      activeRoute={activeRoute}
    >
      {children}
    </AuthWaveShell>
  );
}
