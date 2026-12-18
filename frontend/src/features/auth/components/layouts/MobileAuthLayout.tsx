import type { AuthLayoutProps } from '../AuthLayoutProps';
import { AuthWaveShell } from './AuthWaveShell';

export function MobileAuthLayout(props: AuthLayoutProps) {
  return <AuthWaveShell {...props} isMobile />;
}
