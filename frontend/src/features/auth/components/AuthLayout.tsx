import { useEffect } from 'react';
import { useDesktop } from '@/common/hooks/responsive/useDesktop';
import { useMobile } from '@/common/hooks/responsive/useMobile';
import { AdaptiveAuthLayout } from './layouts/AdaptiveAuthLayout';
import { MobileAuthLayout } from './layouts/MobileAuthLayout';
import type { AuthLayoutProps } from './AuthLayoutProps';

export function AuthLayout(props: AuthLayoutProps) {
  const isMobile = useMobile();
  const desktop = useDesktop();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [props.activeRoute]);

  if (isMobile) {
    return <MobileAuthLayout {...props} />;
  }

  const isCompactHeight = desktop.short;
  const isSinglePane = desktop.medium || isCompactHeight;

  return (
    <AdaptiveAuthLayout
      {...props}
      isSinglePane={isSinglePane}
      isCompactHeight={isCompactHeight}
    />
  );
}
